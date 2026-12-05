import type { IncomingMessage, Server, ServerResponse } from 'node:http';
import { WebSocketServer, WebSocket } from 'ws';
import { isLocalRequest } from './access.js';
import { N_ } from '@vo/shared';
import {
  findByToken,
  getPairing,
  isRemoteAction,
  sanitizePassage,
  sanitizeCountdown,
  sanitizeTimer,
  sanitizeSong,
  sanitizeDoc,
  touchPairing,
  type RemoteAction,
} from './remote.js';
import type { ControlBrowser } from './shortcut.js';
import { handovers } from './handover.js';

/**
 * Live hub: the in-memory "what's on screen now" state plus a WebSocket channel at
 * `/api/ws`. The control window still publishes slides over HTTP (`POST /api/live`,
 * local-only); every publish is pushed to connected sockets at once (GET /api/live is
 * the polling fallback).
 *
 * Every socket starts as a read-only VIEWER. It can upgrade with a hello:
 *   { type: 'hello', role: 'control' }        — only from this machine + same origin
 *     (+ `handover: token` from a control window «Відкрити в … зараз» opened: it takes charge,
 *     hears { type: 'handover', browser }, the others { type: 'hub', active: false, movedTo })
 *   { type: 'hello', role: 'remote', token }  — a paired speaker remote (remote.ts)
 *     (+ `desk: true` from a control window on another computer, `/desk`, 1.9.0-beta.10: it
 *     also hears { type: 'slides', live, next } — whole slides for its monitors, which the
 *     control window in charge sends without images; phones keep the `screen` summaries)
 * A remote may then send { type: 'command', cmd, id } for the commands its pairing allows;
 * the hub forwards them to the control socket(s) as { type: 'command', cmd, id, from } and
 * acks the remote with the control window's { type: 'result' } (see onCommand).
 * The control socket publishes the audience slide with { type: 'publish', slide } (or
 * { type: 'publish', paused: true } when follow-along is switched off) and reports
 * { type: 'screen', screen, next } (compact summaries) whenever
 * the output changes; the hub relays it to remotes only (never to audience viewers), and
 * sends control sockets { type: 'viewers', count } whenever the audience count changes.
 *
 * Any socket may ask the hub's time (1.7.3): { type: 'clock', t } with its own clock — the hub
 * answers { type: 'clock', t, now } (once a second at most), so phones count «Відлік» by the
 * computer's clock, not their own.
 *
 * Server → client frames: app · slide · welcome · denied · ack · revoked · remotes (control
 * only: "the remote list/online state changed, refetch"). `app` comes first on every socket:
 * { type: 'app', version, build? } — a page of another version (the app was updated under it), or
 *   built from other code (a copy of the repository restarted with new code, 1.6.0), reloads.
 */

/**
 * `key` (1.14.0-beta.3): the broadcast output «Трансляція» (`/key`) — OBS / vMix's browser source
 * on this computer: it hears the whole slides the desks hear, follow-along or not, and is no
 * audience viewer (not counted, no `slide` frames).
 */
type Role = 'viewer' | 'control' | 'remote' | 'key';
interface Meta {
  role: Role;
  alive: boolean;
  pairingId?: string;
  /** A control socket's browser, from its User-Agent: the launcher brings that one forward. */
  browser?: ControlBrowser;
  /** Command timestamps in the last second, for rate limiting. */
  recent: number[];
  /** When this socket last asked the hub's time (1.7.3). */
  lastClock?: number;
  /** A remote that is a control window on another computer (`/desk`): it gets `slides`. */
  desk?: boolean;
}

/**
 * Which browser a User-Agent comes from, as far as bringing its window forward on a Mac goes.
 * Chrome, Brave, Arc and Chromium send one and the same; Edge adds «Edg/»; Safari is «Safari/»
 * without «Chrome/» (every Chromium says «Safari/» too); Firefox says «Firefox/».
 */
export function browserOf(userAgent: string | undefined): ControlBrowser {
  const ua = userAgent ?? '';
  if (/\b(Firefox|FxiOS)\//.test(ua)) return 'firefox';
  if (/\b(Edg|EdgA|EdgiOS)\//.test(ua)) return 'edge';
  if (/\b(Chrome|Chromium|CriOS)\//.test(ua)) return 'chromium';
  if (/\bSafari\//.test(ua)) return 'safari';
  return 'other';
}

let liveState: unknown = null;
let liveVersion = 0;
/**
 * Audience follow-along is OFF (or not started yet): viewers show a «paused» notice
 * instead of freezing on whatever was last published. Starts paused — nothing is
 * broadcast until the operator switches follow-along on.
 */
let livePaused = true;
/**
 * What the output window shows now and what «Далі» would show — compact summaries sent
 * by the control socket for REMOTES only. Separate from liveState on purpose: the
 * audience follow-along is opt-in (the operator may keep it off), but a speaker's
 * remote always needs to see what's on screen.
 */
let screenState: { screen: unknown; next: unknown; preview: unknown } = {
  screen: null,
  next: null,
  preview: null,
};
/**
 * The same two as whole slides (1.9.0-beta.10), for the desks' monitors only — a phone has no
 * use for them, and they are larger. The control window strips them first (no images).
 */
let slidesState: { live: unknown; next: unknown } = { live: null, next: null };
let wss: WebSocketServer | null = null;
const meta = new WeakMap<WebSocket, Meta>();

/**
 * ONE control socket in charge (0.6.8). Within a browser, Web Locks already leave a single
 * control window with a socket (lib/leader.ts) — but control windows in two browsers each
 * held one, and every remote command went to both (a double «Далі»), both sent the remotes
 * their screen and both published to the phones. The first control socket leads; the
 * others are told `{ type: 'hub', active: false }` and can `take-control`; when the
 * leading one closes, the oldest remaining one takes over.
 */
let activeControl: WebSocket | null = null;

/**
 * `moved`: a control window opened by «Відкрити в {browser} зараз» took charge (handover.ts) —
 * the others say where control went; `movedId` 'desktop' (1.18.1): the desktop app took it, and
 * a browser's window closes itself.
 */
function setActiveControl(ws: WebSocket | null, moved?: { id: string; name: string }): void {
  activeControl = ws;
  for (const c of sockets('control'))
    send(
      c,
      c === ws || !moved
        ? { type: 'hub', active: c === ws }
        : { type: 'hub', active: false, movedTo: moved.name, movedId: moved.id },
    );
}
const isActiveControl = (ws: WebSocket) => ws === activeControl;

export const WS_PATH = '/api/ws';
const MAX_COMMANDS_PER_SEC = 8;
/** Frames from clients: a whole long passage in several translations can exceed tens of
 * KB — an oversized frame makes ws close the socket, so leave generous headroom. */
const MAX_FRAME_BYTES = 256 * 1024;

export function getLive() {
  return { version: liveVersion, slide: liveState, paused: livePaused };
}

const slideFrame = () => JSON.stringify({ type: 'slide', ...getLive() });
const send = (ws: WebSocket, frame: object) => {
  if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify(frame));
};
const sockets = (role?: Role) =>
  wss ? [...wss.clients].filter((c) => !role || meta.get(c)?.role === role) : [];

/** Store a new live slide and push it to every open socket (this also un-pauses). */
export function publishLive(slide: unknown): number {
  liveState = slide ?? null;
  livePaused = false;
  return pushLive();
}

/** Follow-along switched off: clear the slide so phones stop showing stale text. */
export function pauseLive(): number {
  liveState = null;
  livePaused = true;
  return pushLive();
}

function pushLive(): number {
  liveVersion += 1;
  const frame = slideFrame();
  for (const c of sockets()) if (c.readyState === WebSocket.OPEN) c.send(frame);
  return liveVersion;
}

/**
 * The app is being switched off on purpose («Вимкнути повністю», 0.7.1): every page — control
 * windows, remotes, phones — says so, instead of «no connection, reconnecting».
 */
export function announceShutdown(): void {
  for (const c of sockets()) send(c, { type: 'shutdown' });
}

/** Control windows connected right now (1.1.0: the launcher opens no second one). */
function controlCount(): number {
  return sockets('control').length;
}

/**
 * GET /api/control-windows: how many control windows are connected, and the browser of the one
 * in charge — on a Mac the launcher asks only that browser for it (Firefox: brings Firefox
 * forward), so no other browser's permission prompt comes up.
 */
export function controlWindows(): { open: number; active: { browser: ControlBrowser } | null } {
  const inCharge = activeControl?.readyState === WebSocket.OPEN ? activeControl : null;
  const browser = inCharge ? meta.get(inCharge)?.browser : undefined;
  return { open: controlCount(), active: browser ? { browser } : null };
}

/** GET /api/control-windows (index.ts, local requests only): controlWindows() as JSON. */
export function controlWindowsRoute(_req: IncomingMessage, res: ServerResponse): void {
  res.setHeader('content-type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(controlWindows()));
}

/** Audience sockets (not the control window, not remotes). */
export function viewerCount(): number {
  return sockets('viewer').length;
}

/** Tell control windows how many audience phones are connected right now. */
function notifyViewers(): void {
  const frame = { type: 'viewers', count: viewerCount() };
  for (const c of sockets('control')) send(c, frame);
}

export function isRemoteOnline(pairingId: string): boolean {
  return sockets('remote').some((c) => meta.get(c)?.pairingId === pairingId);
}

/**
 * A backup was restored or undone (1.5.0): every control window takes data/'s UI state now,
 * dropping what it had not sent yet (web/src/lib/uiState.ts takeServerUiState). `cleared`
 * (1.12.0-beta.2): an undo took data/'s UI state away (the copy had none before an import) —
 * every window drops its own and reloads, or one would send the carried look back.
 */
export function notifyUiStateRestored(cleared = false): void {
  for (const c of sockets('control'))
    send(c, { type: 'ui-state', ...(cleared ? { cleared } : {}) });
}

/** The library or the song bundles were replaced by hand (1.27.0-beta.1, dataWatch.ts): every window reads anew. */
export function notifyLibraryChanged(): void {
  for (const c of sockets('control')) send(c, { type: 'library' });
}

/** «Пересканувати модулі» moved on (1.12.4, rebuildJob.ts): every control window shows how far. */
export function notifyRebuild(job: object): void {
  for (const c of sockets('control')) send(c, { type: 'rebuild', job });
}

/** The documents changed (1.17.0-beta.1, documents.ts): control windows read the list again. */
export function notifyDocuments(): void {
  for (const c of sockets('control')) send(c, { type: 'documents' });
}

/** «Пошук за змістом» (1.15.0-beta.2): a model or the vectors moved on — control windows look again. */
export function notifySemantic(state: object): void {
  for (const c of sockets('control')) send(c, { type: 'semantic', state });
}

/** Tell control windows to refetch the remote list (pairing added/removed/connected). */
export function notifyRemotesChanged(): void {
  for (const c of sockets('control')) send(c, { type: 'remotes' });
}

/**
 * Disconnect every socket of a pairing: `revoked` (pairing deleted, close 4001) or
 * `reissued` (a new code was issued — the phone must scan the new QR, close 4002).
 */
export function dropRemote(pairingId: string, why: 'revoked' | 'reissued' = 'revoked'): void {
  for (const c of sockets('remote')) {
    if (meta.get(c)?.pairingId === pairingId) {
      if (why === 'revoked') send(c, { type: 'revoked' });
      else
        send(c, {
          type: 'denied',
          reason: N_('Код цього пульта перевипущено. Відскануйте новий QR у вікні керування.'),
        });
      c.close(why === 'revoked' ? 4001 : 4002, why);
    }
  }
  notifyRemotesChanged();
}

/** A pairing's permissions changed: its open remote pages update their buttons at once. */
export function notifyAllowed(pairingId: string, allowed: readonly string[]): void {
  for (const c of sockets('remote')) {
    if (meta.get(c)?.pairingId !== pairingId) continue;
    send(c, { type: 'allowed', allowed });
    send(c, playlistFrame(allowed.includes('playlist')));
  }
  notifyRemotesChanged();
}

/**
 * The shared running order (0.6.9): the control window in charge sends a summary of its
 * «Послідовність показу» (ids, kinds, labels, what a remote needs to walk an item, the
 * current one); remotes allowed «Послідовність» get it — others get nothing.
 */
let playlistState: unknown = null;
const playlistFrame = (allowed: boolean) => ({
  type: 'playlist',
  playlist: allowed ? playlistState : null,
});
const deskSockets = () => sockets('remote').filter((c) => meta.get(c)?.desk === true);
const slidesFrame = () => ({ type: 'slides', ...slidesState });

function relayPlaylist(): void {
  for (const c of sockets('remote')) {
    const p = getPairing(meta.get(c)?.pairingId ?? '');
    if (p?.allowed.includes('playlist')) send(c, playlistFrame(true));
  }
}

/** Origin must match Host: blocks other sites (open in the operator's browser) from
 * opening a control socket — browsers don't apply CORS to WebSockets. */
function sameOrigin(req: IncomingMessage): boolean {
  const origin = req.headers.origin;
  if (!origin) return false;
  try {
    return new URL(origin).host === req.headers.host;
  } catch {
    return false;
  }
}

function onHello(ws: WebSocket, m: Meta, req: IncomingMessage, msg: Record<string, unknown>) {
  // a socket says what it is once: a control window doesn't turn into a broadcast page (review)
  if (m.role !== 'viewer') return;
  if (msg.role === 'control') {
    if (!isLocalRequest(req) || !sameOrigin(req)) {
      send(ws, { type: 'denied', reason: N_('Керування доступне лише з цього комп’ютера') });
      return;
    }
    m.role = 'control';
    m.browser = browserOf(req.headers['user-agent']);
    send(ws, { type: 'welcome', role: 'control' });
    // opened with a handover token (one use): this window is in charge at once
    const moved = msg.handover === undefined ? null : handovers.consume(msg.handover);
    if (moved) {
      send(ws, { type: 'handover', browser: moved.id });
      setActiveControl(ws, moved);
    } else if (!activeControl || activeControl.readyState !== WebSocket.OPEN) setActiveControl(ws);
    else send(ws, { type: 'hub', active: false });
    notifyViewers(); // this socket stopped counting as a viewer; also primes the new control
    return;
  }
  if (msg.role === 'key') {
    // the screen as the operator shows it, follow-along or not: this computer only
    if (!isLocalRequest(req)) {
      send(ws, { type: 'denied', reason: N_('Трансляція доступна лише з цього комп’ютера') });
      ws.close(4003, 'not local');
      return;
    }
    m.role = 'key';
    send(ws, { type: 'welcome', role: 'key' });
    send(ws, slidesFrame());
    notifyViewers(); // it stopped counting as a viewer
    return;
  }
  if (msg.role === 'remote') {
    const p = findByToken(msg.token);
    if (!p) {
      send(ws, { type: 'denied', reason: N_('Пульт не знайдено або його відкликано') });
      ws.close(4003, 'bad token');
      return;
    }
    m.role = 'remote';
    m.pairingId = p.id;
    // whole slides only for a pairing made for a computer: a phone's link keeps its summaries
    m.desk = msg.desk === true && p.kind === 'desk';
    touchPairing(p);
    send(ws, { type: 'welcome', role: 'remote', name: p.name, kind: p.kind, allowed: p.allowed });
    send(ws, { type: 'screen', ...screenState });
    if (m.desk) send(ws, slidesFrame());
    if (p.allowed.includes('playlist')) send(ws, playlistFrame(true));
    notifyRemotesChanged();
    notifyViewers();
  }
}

/**
 * Remote commands (0.4.3): the remote is acked with the REAL outcome — the control window
 * applies the command and answers `{ type: 'result', id, ok, reason }` — or told it didn't
 * answer in time. Every command has an id (made up here for older remote pages); a retry
 * with the same id (the phone resending after a reconnect) is not forwarded again, it just
 * gets the ack of the first one — so a flaky connection can't advance the show twice.
 */
interface Pending {
  remote: WebSocket;
  cmd: RemoteAction;
  timer: ReturnType<typeof setTimeout>;
}
const pending = new Map<string, Pending>();
/** Outcomes of recent commands, by id, to answer retries (30 s). */
const answered = new Map<string, { at: number; ack: object }>();
const ANSWERED_MS = 30_000;
let resultTimeoutMs = 2500;
/** Tests shorten the wait for a control window's answer. */
export function setCommandTimeout(ms: number): void {
  resultTimeoutMs = ms;
}

const commandId = (raw: unknown, pairingId: string) =>
  typeof raw === 'string' && /^[\w.-]{1,64}$/.test(raw)
    ? `${pairingId}:${raw}` // scoped per pairing: one remote can't touch another's ids
    : `${pairingId}:srv-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

function finish(id: string, ack: Record<string, unknown>): void {
  const p = pending.get(id);
  if (!p) return;
  pending.delete(id);
  clearTimeout(p.timer);
  const frame = { type: 'ack', cmd: p.cmd, ...ack };
  answered.set(id, { at: Date.now(), ack: frame });
  send(p.remote, frame);
}

function onCommand(ws: WebSocket, m: Meta, msg: Record<string, unknown>) {
  const cmd = msg.cmd;
  const clientId = typeof msg.id === 'string' ? msg.id : undefined;
  const p = m.role === 'remote' && m.pairingId ? getPairing(m.pairingId) : undefined;
  const reject = (reason: string) =>
    send(ws, { type: 'ack', id: clientId, cmd, ok: false, reason });
  if (!p) return reject(N_('Немає доступу'));
  // Buttons need their own permission; `pick` / `queue` are checked by what they carry
  // (verses → «Вибір віршів», a stanza → «Презентації», a running-order item → «Послідовність»).
  // `songs` / `playlist` are permissions only, never commands.
  if (!isRemoteAction(cmd) || (cmd !== 'pick' && cmd !== 'queue' && !p.allowed.includes(cmd)))
    return reject(N_('Ця дія пульту не дозволена'));
  // A passage (0.6.1), a song stanza (0.6.3) or a running-order item (0.6.9) chosen on
  // the phone — one of them; `pick` and `queue` need one.
  const passage = msg.passage === undefined ? null : sanitizePassage(msg.passage);
  if (msg.passage !== undefined && !passage) return reject(N_('Неправильний уривок'));
  const song = msg.song === undefined || passage ? null : sanitizeSong(msg.song);
  if (msg.song !== undefined && !passage && !song) return reject(N_('Неправильний слайд'));
  // a document's paragraph (1.18.0-beta.7)
  const doc = msg.doc === undefined || passage || song ? null : sanitizeDoc(msg.doc);
  if (msg.doc !== undefined && !passage && !song && !doc) return reject(N_('Неправильний абзац'));
  const rawItem = passage || song || doc ? undefined : msg.item;
  const item = typeof rawItem === 'string' && /^[\w-]{1,80}$/.test(rawItem) ? rawItem : null;
  if (rawItem !== undefined && !item) return reject(N_('Неправильний елемент'));
  if (cmd === 'pick' && !passage && !song && !doc && !item) return reject(N_('Не вибрано вірш'));
  if (cmd === 'queue' && !passage && !song) return reject(N_('Нічого додати'));
  // «Відлік» says what to do with it (1.9.0-beta.10)
  const countdown = cmd === 'countdown' ? sanitizeCountdown(msg.countdown) : null;
  if (cmd === 'countdown' && !countdown) return reject(N_('Неправильний відлік'));
  // the speaker's timer (1.11.0-beta.2) says what to do with it
  const timer = cmd === 'timer' ? sanitizeTimer(msg.timer) : null;
  if (cmd === 'timer' && !timer) return reject(N_('Неправильний таймер'));
  // «Далі» / «Назад» from a key held down on a desk (1.10.6): never into another item
  const held = msg.held === true && (cmd === 'next' || cmd === 'prev');
  // each ability on its own, per remote
  if (passage && !p.allowed.includes('pick')) return reject(N_('Вибір віршів пульту не дозволено'));
  if (song && !p.allowed.includes('songs')) return reject(N_('Презентації пульту не дозволено'));
  if (doc && !p.allowed.includes('documents')) return reject(N_('Документи пульту не дозволено'));
  if ((item || cmd === 'queue') && !p.allowed.includes('playlist')) {
    return reject(N_('Послідовність пульту не дозволено'));
  }

  const id = commandId(clientId, p.id);
  const now = Date.now();
  for (const [k, v] of answered) if (now - v.at > ANSWERED_MS) answered.delete(k);
  const done = answered.get(id);
  if (done) return send(ws, done.ack); // a retry of something already applied
  if (pending.has(id)) {
    pending.get(id)!.remote = ws; // a retry while waiting: answer on the new socket
    return;
  }

  m.recent = m.recent.filter((t) => now - t < 1000);
  if (m.recent.length >= MAX_COMMANDS_PER_SEC) return reject(N_('Забагато натискань'));
  m.recent.push(now);
  touchPairing(p);
  // only the control window in charge applies it (0.6.8)
  const controls = activeControl?.readyState === WebSocket.OPEN ? [activeControl] : [];
  if (controls.length === 0) return reject(N_('Вікно керування не відкрите'));
  pending.set(id, {
    remote: ws,
    cmd: cmd as RemoteAction,
    timer: setTimeout(
      () => finish(id, { id: clientId, ok: false, reason: N_('Вікно керування не відповіло') }),
      resultTimeoutMs,
    ),
  });
  for (const c of controls) {
    send(c, {
      type: 'command',
      cmd: cmd as RemoteAction,
      id,
      from: p.name,
      ...(passage ? { passage } : {}),
      ...(song ? { song } : {}),
      ...(doc ? { doc } : {}),
      ...(item ? { item } : {}),
      ...(countdown ? { countdown } : {}),
      ...(timer ? { timer } : {}),
      ...(held ? { held: true } : {}),
    });
  }
}

/**
 * The operator suggests something to a remote (0.6.4): a passage or a song stanza the
 * speaker may take into their preview or put on screen — or ignore. Nothing changes until
 * the speaker acts, so there is nothing to resolve between the two. Only to a remote
 * allowed to choose that kind; the control window hears how many of its pages got it.
 */
function onSuggest(ws: WebSocket, msg: Record<string, unknown>) {
  const to = typeof msg.to === 'string' ? msg.to : '';
  const p = getPairing(to);
  const passage = msg.passage === undefined ? null : sanitizePassage(msg.passage);
  const song = passage || msg.song === undefined ? null : sanitizeSong(msg.song);
  const answer = (delivered: number, reason?: string) =>
    send(ws, { type: 'suggested', to, delivered, reason });
  if (!p) return answer(0, N_('Пульт не знайдено'));
  if (!passage && !song) return answer(0, N_('Нічого не вибрано'));
  if (passage && !p.allowed.includes('pick'))
    return answer(0, N_('Цьому пульту не дозволено вірші'));
  if (song && !p.allowed.includes('songs'))
    return answer(0, N_('Цьому пульту не дозволено презентації'));
  const frame = {
    type: 'suggest',
    ...(passage ? { passage } : { song }),
    reference: String(msg.reference ?? '').slice(0, 200),
    text: String(msg.text ?? '').slice(0, 400),
  };
  let delivered = 0;
  for (const c of sockets('remote')) {
    if (meta.get(c)?.pairingId === p.id) {
      send(c, frame);
      delivered++;
    }
  }
  answer(delivered, delivered ? undefined : N_('Пульт не на зв’язку'));
}

/** A control window's answer to a forwarded command (the first one wins). */
function onResult(msg: Record<string, unknown>) {
  const id = typeof msg.id === 'string' ? msg.id : '';
  const clientId = id.slice(id.indexOf(':') + 1);
  finish(id, {
    id: clientId.startsWith('srv-') ? undefined : clientId,
    ok: msg.ok === true,
    reason: typeof msg.reason === 'string' ? msg.reason.slice(0, 200) : undefined,
  });
}

/** Attach the WebSocket endpoint to the HTTP server (upgrade on WS_PATH only). */
/**
 * «Статистика показу» (1.18.0-beta.4, stats.ts): what the control window in charge has on screen —
 * its screen summary as it comes for the remotes, null when no control window is left.
 */
let screenListener: ((screen: unknown) => void) | null = null;
export function onScreen(fn: ((screen: unknown) => void) | null): void {
  screenListener = fn;
}
const tellScreen = (screen: unknown) => {
  try {
    screenListener?.(screen);
  } catch {
    /* the statistics never stop the hub */
  }
};

export function attachLiveHub(server: Server, appVersion?: string, appBuild?: string): void {
  wss = new WebSocketServer({ noServer: true, maxPayload: MAX_FRAME_BYTES });

  server.on('upgrade', (req, socket, head) => {
    const path = (req.url ?? '').split('?')[0];
    if (path !== WS_PATH) {
      socket.destroy();
      return;
    }
    wss!.handleUpgrade(req, socket, head, (ws) => wss!.emit('connection', ws, req));
  });

  wss.on('connection', (ws, req: IncomingMessage) => {
    const m: Meta = { role: 'viewer', alive: true, recent: [] };
    meta.set(ws, m);
    if (appVersion)
      send(ws, { type: 'app', version: appVersion, ...(appBuild ? { build: appBuild } : {}) });
    ws.on('pong', () => (m.alive = true));
    ws.on('message', (data) => {
      let msg: Record<string, unknown>;
      try {
        msg = JSON.parse(String(data));
      } catch {
        return;
      }
      if (msg?.type === 'hello') onHello(ws, m, req, msg);
      else if (msg?.type === 'clock' && typeof msg.t === 'number') {
        // the computer's time, for a phone's countdown (1.7.3) — once a second at most
        const now = Date.now();
        if (m.lastClock === undefined || now - m.lastClock >= 1000) {
          m.lastClock = now;
          send(ws, { type: 'clock', t: msg.t, now });
        }
      } else if (msg?.type === 'command') onCommand(ws, m, msg);
      else if (msg?.type === 'result' && m.role === 'control') onResult(msg);
      else if (msg?.type === 'take-control' && m.role === 'control') setActiveControl(ws);
      // what drives remotes and phones comes from the control window in charge only
      else if (msg?.type === 'suggest' && m.role === 'control' && isActiveControl(ws)) {
        onSuggest(ws, msg);
      } else if (msg?.type === 'publish' && m.role === 'control' && isActiveControl(ws)) {
        // Audience follow-along over the control socket (HTTP POST /api/live is the fallback).
        if (msg.paused === true) pauseLive();
        else publishLive(msg.slide ?? null);
      } else if (msg?.type === 'echo' && m.role === 'control') {
        // Sync benchmark (/bench): a tiny reply, so a round trip = payload in + ack out.
        send(ws, { type: 'echo', id: msg.id });
      } else if (msg?.type === 'playlist' && m.role === 'control' && isActiveControl(ws)) {
        playlistState = msg.playlist ?? null;
        relayPlaylist();
      } else if (msg?.type === 'screen' && m.role === 'control' && isActiveControl(ws)) {
        screenState = {
          screen: msg.screen ?? null,
          next: msg.next ?? null,
          // what «На екран» (`show`) would put there — the control window's preview
          preview: msg.preview ?? null,
        };
        for (const c of sockets('remote')) send(c, { type: 'screen', ...screenState });
        tellScreen(screenState.screen);
      } else if (msg?.type === 'slides' && m.role === 'control' && isActiveControl(ws)) {
        slidesState = { live: msg.live ?? null, next: msg.next ?? null };
        const frame = slidesFrame();
        for (const c of [...deskSockets(), ...sockets('key')]) send(c, frame);
      }
    });
    ws.on('close', () => {
      if (m.role === 'remote') notifyRemotesChanged();
      if (m.role === 'viewer') notifyViewers();
      if (m.role === 'control' && isActiveControl(ws)) {
        // failover: the oldest control window still here takes charge
        const next = sockets('control').find((c) => c !== ws && c.readyState === WebSocket.OPEN);
        setActiveControl(next ?? null);
        if (!next) tellScreen(null);
      }
    });
    // Everyone gets the current slide immediately (viewers read it, remotes show it).
    ws.send(slideFrame());
    notifyViewers();
  });

  // Heartbeat: drop sockets that stopped answering (phone slept, Wi-Fi changed) so the
  // client's reconnect logic kicks in and we don't push into dead connections.
  const beat = setInterval(() => {
    for (const c of wss!.clients) {
      const m = meta.get(c);
      if (m && !m.alive) {
        c.terminate();
        continue;
      }
      if (m) m.alive = false;
      c.ping();
    }
  }, 25_000);
  wss.on('close', () => clearInterval(beat));
}
