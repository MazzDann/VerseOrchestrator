import {
  CONTROL_PAGE_ID,
  currentOutputs,
  onOutputRefused,
  outputs,
  waitForNewOutput,
  type OutputInfo,
  type OutputKind,
} from './lib/outputs';
import {
  featuresFor,
  listScreens,
  pickOutputScreen,
  screenBox,
  type ScreenInfo,
} from './lib/screens';
import { delegateFullscreen } from './lib/fullscreen';
import { inDesktop, settingsAheadOk, settingsWindowOn, showKeptSettings } from './lib/desktop';
import { watchOpenedAsTab } from './lib/tabNotice';
import { useSettings } from './settingsStore';
import { SETTINGS_WINDOW_KEY, settingsWindowBox } from './lib/panelBox';

/**
 * Opening output windows (`/presenter`, `/stage`) and the settings window. With the
 * Window Management API (Chrome/Edge, one-time permission) a window goes to a chosen
 * screen — by default the first secondary one; otherwise a plain pop-up the user drags
 * over. The «Вікна виводу» panel moves and closes output windows by COMMANDS they carry
 * out on themselves (0.5.11, lib/outputs.ts) — any control window, whichever opened them;
 * the references of windows opened here serve focusing and going fullscreen.
 */

const PATH: Record<OutputKind, string> = { presenter: '/presenter', stage: '/stage' };
const FALLBACK: Record<OutputKind, string> = {
  presenter: 'width=1280,height=720',
  stage: 'width=1100,height=700',
};

const refs = new Map<string, Window>();

/** The window we opened under this name, if it's still open. */
export function windowRef(name: string): Window | null {
  const w = refs.get(name);
  return w && !w.closed ? w : null;
}

/** Names that could not be re-acquired just now (no window of that name any more). */
const missing = new Map<string, number>();
const RETRY_MS = 10_000;

/**
 * The window of this name even if this page didn't open it — after a reload of the
 * control window, or when another control window took over (Mac test, 0.5.5): the
 * references were in the old page. `window.open('', name)` hands back an existing
 * same-origin window of that name without navigating it. Call it only for a window
 * that is known to be open (it announces itself — lib/outputs.ts): for a name nobody
 * holds any more the browser would open a blank pop-up, which is closed at once.
 */
export function adoptOutput(name: string): Window | null {
  const held = windowRef(name);
  if (held) return held;
  if (!name.startsWith('vo-')) return null;
  const tried = missing.get(name);
  if (tried && Date.now() - tried < RETRY_MS) return null;
  missing.set(name, Date.now());
  // Ours and just closed: the list still shows it for a moment — don't open a blank one
  // (another window may take the name later; the next try, after RETRY_MS, adopts it).
  if (refs.has(name)) {
    refs.delete(name);
    return null;
  }
  try {
    const w = window.open('', name);
    if (!w) return null;
    // A window that did not exist comes back as a fresh about:blank (its origin reads
    // "null"): close it before anyone sees it.
    if (w.location.href === 'about:blank') {
      w.close();
      return null;
    }
    if (w.location.origin !== location.origin) return null;
    refs.set(name, w);
    missing.delete(name);
    return w;
  } catch {
    return null; // a cross-origin document under that name: not ours
  }
}

function place(w: Window, s: ScreenInfo): void {
  try {
    w.moveTo(s.x, s.y);
    w.resizeTo(s.w, s.h);
  } catch {
    /* the browser may refuse — the window stays where it is */
  }
}

/**
 * Windows opened with «Відкривати на весь екран», waiting for a click to lend them: the
 * click that opened a window is used up by `window.open`, so the operator's next click
 * anywhere in this window (picking a verse, say) sends them fullscreen — one window per
 * click, since delegating uses the click up. A window stays pending until it is
 * fullscreen or closed (1 min at most).
 */
const pending = new Map<string, number>();
const PENDING_MS = 60_000;
let clickHook = false;

function lendNextClick(name: string): void {
  pending.set(name, Date.now());
  if (clickHook) return;
  clickHook = true;
  // A window the browser refused (1.2.1) gets no more clicks: the operator was told to
  // press F in it, and every click would only bring the same notice back.
  onOutputRefused((id) => {
    const o = currentOutputs().find((w) => w.id === id);
    if (o) pending.delete(o.name);
  });
  window.addEventListener(
    'click',
    () => {
      // Lent once the click's own handlers ran: one that opens a file chooser (a FileButton
      // clicks its hidden input inside this click) needs the gesture for that — lent first, the
      // chooser was left without one and didn't open (review, 2026-10-10). Then the next click is.
      let chooser = false;
      const mark = (e: Event) => {
        if (e.target instanceof HTMLInputElement && e.target.type === 'file') chooser = true;
      };
      document.addEventListener('click', mark, true);
      setTimeout(() => {
        document.removeEventListener('click', mark, true);
        if (chooser) return;
        for (const [n, since] of pending) {
          const w = windowRef(n);
          if (!w || isFullscreen(w) || Date.now() - since > PENDING_MS) {
            pending.delete(n);
            continue;
          }
          // The window may still be loading, or this click is already lent: next click.
          if (delegateFullscreen(w, true)) break;
        }
      }, 0);
    },
    true,
  );
}

/** Is `w` fullscreen right now? (same origin — readable; anything else counts as no) */
function isFullscreen(w: Window): boolean {
  try {
    return !!w.document.fullscreenElement;
  } catch {
    return false;
  }
}

type Target = Pick<OutputInfo, 'id' | 'name' | 'opener'>;

/**
 * Our reference to an output window — only for one this control page opened (it reports
 * its opener): another group's window can't be reached by name, and asking would open
 * a blank pop-up instead.
 */
export function outputRef(o: Target): Window | null {
  return o.opener === CONTROL_PAGE_ID ? adoptOutput(o.name) : null;
}

/**
 * Fullscreen on / off for an output window. On: from a click handler in this window,
 * whose gesture is lent to it (lib/fullscreen.ts) — needs our reference; false when
 * there is none or the browser can't delegate (the window still takes F / a click).
 * The window comes forward first: on a Mac, Chrome refused a presenter hidden behind
 * other windows (1.2.1); a refusal still reaches the operator (lib/fullscreenNotices.ts).
 * Off needs no gesture: the window is told to leave.
 */
export function fullscreenOutput(o: Target, on: boolean): boolean {
  if (!on) {
    outputs?.command(o.id, { do: 'exitFullscreen' });
    return true;
  }
  const w = outputRef(o);
  if (!w) return false;
  w.focus();
  return delegateFullscreen(w, true);
}

/**
 * An output window that left full screen behind the operator's back — a file chooser opened here
 * (lib/chooserWatch.ts): the next click in this window sends it back, as with «Відкривати на
 * весь екран». False when this page holds no reference to it (another control window's, or
 * «Окремий процес»): then only F or a click in it does.
 */
export function fullscreenOnNextClick(o: Target): boolean {
  if (!outputRef(o)) return false;
  lendNextClick(o.name);
  return true;
}

/** How long a window opened with `noopener` may take to announce itself (dev build: ~1–3 s). */
const ANNOUNCE_MS = 10_000;

/**
 * Open an output window; resolves to whether it opened (false: the browser blocked it).
 * `screen` — where (default: a screen no output is on, «Показ» first — lib/screens.ts
 * pickOutputScreen — if the browser tells us about screens; asking may show its permission
 * prompt, so call this from a user action).
 * `another` — a new window even if one of this kind is open; otherwise the open one is
 * brought forward (and moved, when a screen is given). `fullscreen` (default: the
 * «Відкривати на весь екран» setting) — an open window is asked at once; a new one gets
 * the operator's next click (Chrome/Edge, lib/fullscreen.ts). With «Окремий процес»
 * (0.5.13) the window opens with `noopener` — see openSeparate.
 */
export async function openOutput(
  kind: OutputKind,
  opts: { screen?: ScreenInfo; another?: boolean; fullscreen?: boolean } = {},
): Promise<boolean> {
  const name = opts.another ? `vo-${kind}-${Date.now().toString(36)}` : `vo-${kind}`;
  const settings = useSettings.getState().outputs;
  if (settings.separate) return openSeparate(kind, name, opts);
  const fullscreen = opts.fullscreen ?? settings.fullscreen;
  const open = windowRef(name);
  if (open) {
    if (opts.screen) place(open, opts.screen);
    open.focus();
    // the desktop app: a minimized one comes back by itself, full-screen (F1107-03)
    if (inDesktop())
      for (const o of currentOutputs())
        if (o.name === name) outputs?.command(o.id, { do: 'focus' });
    if (fullscreen && !isFullscreen(open)) delegateFullscreen(open, true);
    return true;
  }
  const { screen, several } = opts.screen
    ? { screen: opts.screen, several: true }
    : await defaultScreen(kind);
  const w = window.open(
    `${location.origin}${PATH[kind]}`,
    name,
    screen ? featuresFor(screen) : `popup,${FALLBACK[kind]}`,
  );
  if (w) {
    refs.set(name, w);
    if (screen) place(w, screen); // some browsers ignore left/top in the features
    // no screen of its own among several: it opened next to the control window — lent the next
    // click it would go full screen over it (review, 2026-10-10); with one screen, as before
    // (the desktop shell puts it fullscreen itself, with no click)
    if (fullscreen && (screen || !several) && !inDesktop()) lendNextClick(name);
  }
  // LibreWolf may have made it a tab of this window (lib/tabNotice.ts)
  if (w && !inDesktop()) watchOpenedAsTab(kind, name);
  return !!w;
}

/**
 * Screens just given to a window that hasn't announced itself yet: a second window opened at once
 * must not take the same one (review, 2026-10-10). Kept until it should have announced itself.
 */
const claimed: { kind: OutputKind; bounds: ScreenBounds; until: number }[] = [];
type ScreenBounds = { x: number; y: number; w: number; h: number };

/** Where a new output window goes (lib/screens.ts pickOutputScreen); `several` screens known. */
async function defaultScreen(
  kind: OutputKind | 'other',
): Promise<{ screen: ScreenInfo | undefined; several: boolean }> {
  const { screens } = await listScreens(true);
  const now = Date.now();
  for (let i = claimed.length - 1; i >= 0; i--) if (claimed[i].until <= now) claimed.splice(i, 1);
  const own = { x: window.screenX, y: window.screenY, w: window.outerWidth, h: window.outerHeight };
  const screen = pickOutputScreen(kind, screens, [...currentOutputs(), ...claimed], own);
  if (screen && kind !== 'other')
    claimed.push({
      kind,
      bounds: { x: screen.x, y: screen.y, w: screen.w, h: screen.h },
      until: now + ANNOUNCE_MS,
    });
  return { screen, several: screens.length > 1 };
}

/**
 * «Окремий процес для кожного вікна» (0.5.13): `noopener` puts the window in a browsing
 * context group of its own — its own renderer in Chrome/Edge, so a crash there leaves the
 * control window and the other outputs running (Windows test). The price: no reference
 * back (window.open returns null), so it counts as opened once it announces itself, it
 * is placed / brought forward by bus commands, and it goes fullscreen by F / a click in
 * it. An open window of this kind is brought forward instead of opening a second one.
 */
async function openSeparate(
  kind: OutputKind,
  name: string,
  opts: { screen?: ScreenInfo; another?: boolean },
): Promise<boolean> {
  const open = opts.another ? null : currentOutputs().find((o) => o.kind === kind);
  if (open) {
    if (opts.screen) moveOutput(open, opts.screen);
    focusOutput(open);
    return true;
  }
  const screen = opts.screen ?? (await defaultScreen(kind)).screen;
  const before = new Set(currentOutputs().map((o) => o.id));
  window.open(
    `${location.origin}${PATH[kind]}`,
    name,
    `${screen ? featuresFor(screen) : `popup,${FALLBACK[kind]}`},noopener`,
  );
  watchOpenedAsTab(kind, name);
  const o = await waitForNewOutput(kind, before, ANNOUNCE_MS);
  // some browsers ignore left/top in the features: put it there by command
  if (o && screen && (o.bounds.x !== screen.x || o.bounds.y !== screen.y)) moveOutput(o, screen);
  return !!o;
}

/** Move an output window to a screen — it leaves fullscreen and moves itself. */
export function moveOutput(o: Target, s: ScreenInfo): void {
  outputs?.command(o.id, { do: 'move', to: { x: s.x, y: s.y, w: s.w, h: s.h } });
}

/**
 * Bring an output window forward. With our reference the browser does it; otherwise the
 * window is asked to focus itself, which browsers may ignore — false then (the panel
 * shows the window's number on it instead).
 */
export function focusOutput(o: Target): boolean {
  const w = outputRef(o);
  if (w) {
    w.focus();
    return true;
  }
  outputs?.command(o.id, { do: 'focus' });
  return false;
}

/** Close an output window — it closes itself (a script-opened window may). */
export function closeOutput(o: Target): void {
  outputs?.command(o.id, { do: 'close' });
}

/** Open the presenter (audience) output window — on a secondary screen if possible. */
export function openPresenterWindow(another = false): Promise<boolean> {
  return openOutput('presenter', { another });
}

/** Open the stage-display (operator/speaker confidence) window. */
export function openStageWindow(another = false): Promise<boolean> {
  return openOutput('stage', { another });
}

let settingsWin: Window | null = null;

/** «Show this» sent into the settings window (1.24.1): its search's words (pages/Settings.tsx) */
export const SETTINGS_FIND_EVENT = 'vo:settings-find';

/**
 * Open the settings in a standalone window. From the settings panel (1.1.0, the operator's
 * ask): where the panel was and its size — the panel closes. Opened by itself (1.24.1, the author:
 * by default in the desktop app): wide enough for the two panes, centred over the control window
 * (settingsWindowBox). Already open: brought forward (this window opened it, so it may) and shown
 * `at` the section, with `anchor` in sight and `find` in its search.
 */
export async function openSettingsWindow(
  from?: DOMRect,
  at?: string,
  more: { anchor?: string; find?: string } = {},
): Promise<Window | null> {
  const box = from ? screenBox(from) : ownSettingsBox();
  if (settingsWin && !settingsWin.closed) {
    const w = settingsWin;
    const keep = showKeptSettings();
    // the same origin: its page takes the events as the panel does (SettingsPanel, Settings.tsx)
    try {
      if (at) w.dispatchEvent(new CustomEvent('vo:open-settings-section', { detail: at }));
      if (more.find !== undefined)
        w.dispatchEvent(new CustomEvent(SETTINGS_FIND_EVENT, { detail: more.find }));
      const anchor = more.anchor;
      if (anchor)
        window.setTimeout(() => {
          try {
            w.document.getElementById(anchor)?.scrollIntoView({ block: 'center' });
          } catch {
            /* closed meanwhile */
          }
        }, 20);
    } catch {
      /* the window went away meanwhile */
    }
    // the desktop app: hidden at its close, shown again drawn (1.26.0-beta.1)
    const { left: x, top: y, width, height } = box;
    if (keep) {
      if (await keep({ x, y, width, height }).catch(() => false)) return w;
    } else {
      if (from) w.moveTo(x, y);
      w.focus();
      return w;
    }
  }
  const query = new URLSearchParams();
  // the window's size goes back to the panel's (Settings.tsx)
  if (from) query.set('from', 'panel');
  // `at`: the section to show first — the one the panel was showing, or the one asked for
  if (at) query.set('at', at);
  if (more.anchor) query.set('anchor', more.anchor);
  if (more.find) query.set('find', more.find);
  const q = query.toString();
  settingsWin = window.open(
    `${location.origin}/settings${q ? `?${q}` : ''}`,
    'vo-settings',
    `popup,${showKeptSettings() ? 'vokeep=1,' : ''}width=${box.width},height=${box.height},left=${box.left},top=${box.top}`,
  );
  return settingsWin;
}

/**
 * 1.27.1 (F1221-06: the settings window «дьоргається, бо складається в реальному часі»): in the desktop app the
 * control window makes it ahead, hidden — the first opening only shows it, drawn. Only where the running shell
 * keeps such a window hidden (`vohidden=1`, settingsAheadOk): an older shell would show it at the start.
 */
export function prepareSettingsWindow(): void {
  if (!settingsAheadOk() || !settingsWindowOn(useSettings.getState().settingsWindow)) return;
  if (settingsWin && !settingsWin.closed) return;
  const box = ownSettingsBox();
  settingsWin = window.open(
    `${location.origin}/settings`,
    'vo-settings',
    `popup,vokeep=1,vohidden=1,width=${box.width},height=${box.height},left=${box.left},top=${box.top}`,
  );
}

/** Where the settings window opens by itself: the size kept, centred over this window (lib/panelBox.ts). */
function ownSettingsBox() {
  let stored: unknown = null;
  try {
    stored = JSON.parse(localStorage.getItem(SETTINGS_WINDOW_KEY) ?? 'null');
  } catch {
    /* none kept */
  }
  const s = window.screen as Screen & { availLeft?: number; availTop?: number };
  return settingsWindowBox(stored, {
    screenX: window.screenX,
    screenY: window.screenY,
    outerWidth: window.outerWidth,
    outerHeight: window.outerHeight,
    avail: {
      left: s.availLeft ?? 0,
      top: s.availTop ?? 0,
      width: s.availWidth,
      height: s.availHeight,
    },
  });
}
