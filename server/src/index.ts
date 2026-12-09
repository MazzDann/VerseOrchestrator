import { spawn } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import type { AddressInfo } from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import {
  ApiError,
  closeDb,
  library,
  libraryInfo,
  libraryPath,
  setLibraryOptions,
  vectorsAttached,
} from './db.js';
import { isLocalRequest, isOwnAddress, lanIps } from './access.js';
import {
  isLocalControl,
  requireLocal,
  requireLocalControl,
  requireLocalOrRemote,
} from './guards.js';
import { readJson, UnreadableFile } from './jsonFile.js';
import {
  announceShutdown,
  attachLiveHub,
  dropRemote,
  getLive,
  pauseLive,
  isRemoteOnline,
  notifyAllowed,
  notifySemantic,
  notifyRemotesChanged,
  notifyDocuments,
  notifyRebuild,
  notifyLibraryChanged,
  notifyUiStateRestored,
  publishLive,
  viewerCount,
  controlWindowsRoute,
  onScreen,
} from './live.js';
import { createStats, localDay, shownOf, statsCsv, statsPath } from './stats.js';
import {
  createPairing,
  initRemoteStore,
  listPairings,
  reissuePairing,
  revokePairing,
  adoptPairings,
  dropPairings,
  setPairingAllowed,
  setRemotePersistence,
} from './remote.js';
import {
  getServerSettings,
  initServerSettings,
  sanitizeThreads,
  setLibrarySelection,
  updateServerSettings,
  validStandbyPort,
} from './serverSettings.js';
import {
  currentEntry,
  isAutostartOn,
  liveNode,
  refreshAutostart,
  setAutostart,
} from './autostart.js';
import { getUiState, initUiState, isUiKey, operatorArchive, saveUiEntry } from './uiState.js';
import { skipAsked } from './archive.js';
import { parseSongImport, syncSongsAtStart } from './songs.js';
import { watchData } from './dataWatch.js';
import { converterFor, convertBytes, converters, type Converter } from './convert.js';
import { createDocuments, openFolder } from './documents.js';
import { readPdfs } from './pdfReader.js';
import { dbFiles, diskParts, oldBackups, removeAll, sizeOf } from './diskSpace.js';
import { createRebuildJob, type BuilderProcess } from './rebuildJob.js';
import {
  OPEN_FRESH_MS,
  compareVersions,
  createUpdateChecker,
  isQuiet,
  pinForSwap,
  type LatestRelease,
  type Pin,
} from './updates.js';
import { readLayout } from './layout.js';
import { youtubeTitle } from './youtube.js';
import { createVideoDownloads } from './videoDownload.js';
import { fetchImage } from './imageFetch.js';
import { searchImages } from './imageSearch.js';
import { searchQuotes } from './quotes.js';
import { isDevCopy, versionLabel } from './versionLabel.js';
import { createCodeWatch, headCommit } from './codeChange.js';
import { createGitSync } from './gitSync.js';
import { STAMP_FILE } from './uiStamp.js';
import { createShellInstaller, openShell, shellPresent } from './desktopShell.js';
import { createInstaller, hasRollback, updatesBack } from './installer.js';
import { precompressed } from './precompressed.js';
import {
  bundleTopics,
  bundlesDir,
  importSongs,
  listBundles,
  pairBundles,
  refreshLibrarySongs,
  renameBundle,
  restoreBundle,
  saveSongTopics,
  saveTopicList,
  snapshotBundle,
  trashBundle,
  undoImport,
  type ImportUndo,
} from '@vo/shared/songs-node';
import {
  addDocumentFile,
  DOC_FILE_MAX,
  restoreDocument,
  trashDocument,
  documentPath,
  isConvertedDocument,
} from '@vo/shared/documents-node';
import {
  documentKind,
  FILE_DENIED,
  FOLDER_DENIED,
  EMBED_MODEL_IDS,
  EMBED_MODELS,
  isEmbedModelId,
  type EmbedModelId,
  keyedError,
  modelBytes,
  MODULE_KINDS,
  N_,
  parseDocument,
  sameBundleName,
  topicName,
  type ModuleKind,
  type ParsedDocument,
  TEXT_MODULE_EXT,
} from '@vo/shared';
import { createShortcut, renewShortcut } from './shortcut.js';
import { bringTopFiles } from './topProgram.js';
import { browserListing, detectBrowsers } from './browsers.js';
import { handoverRoutes, handovers, spawnBrowser } from './handover.js';
import { createPeekGuard } from './peekGuard.js';
import { CONTROL_HEADER, nodeFirstOnPath, portFree, waiterAt } from './standby.js';
import {
  addImage,
  CONTENT_TYPE,
  imageEntry,
  imagesDir,
  isImageFile,
  listImages,
  renameImage,
  restoreImage,
  trashImage,
  type ImageExt,
} from './images.js';
import { givenName } from './mediaName.js';
import { locateFile, locateFolder, seenFiles, usualRoots } from './locate.js';
import {
  addAlbum,
  albumEntry,
  browse,
  dropSmalls,
  listPhotos,
  photoFile,
  putSmall,
  putView,
  readAlbums,
  removeAlbum,
  renameAlbum,
  smallCopies,
  smallFile,
  viewFile,
} from './albums.js';
import {
  addVideo,
  addYouTube,
  listVideoFiles,
  posterFile,
  putPoster,
  readVideos,
  removeVideo,
  renameVideo,
  setYouTubeLength,
  videoEntry,
  videoFile,
  youtubeIdOf,
} from './videos.js';
import {
  BackupError,
  backupBusy,
  backupEntries,
  backupName,
  backupsDir,
  compressed,
  MAX_BACKUP_BYTES,
  keepPending,
  lastRestore,
  oneAtATime,
  readBackup,
  restorePending,
  startChange,
  undoRestore,
  type Undone,
  type RestoreParts,
} from './backup.js';
import { zipToFile } from './zip.js';
import { createModuleFiles, listModuleFiles } from './moduleFiles.js';
import { createModelStore, modelInstalled } from './models.js';
import { createCoresTest, sampleVerses } from './coresTest.js';
import { coreLimit, cpuInfo, createQueryEmbedder, openChildEmbedder } from './embedding.js';
import { createVectorJob, listTranslations, readVectorSets, vectorsPath } from './vectorJob.js';
import { createSongVectorJob, songVectorCounts } from './songVectors.js';
import { sortBundleTopics } from './songTopics.js';
import { mergeVectors, isTextDrop, placeModule, receiveFile } from './dropImport.js';
import { checkTextModule } from './textModuleCheck.js';
import { describeCopy, findCopies, importCopy, resolveCopy, sameFolder } from './otherCopy.js';
import { dailyDue, listAutoBackups, makeAutoBackup, readAutoBackup } from './autoBackup.js';
import { diagnosticsName, diagnosticsZip } from './diagnostics.js';

const app = express();
const json = express.json({ limit: '1mb' });
// the UI state (0.7.4) and a song import (0.10.1) are big: their own, larger limits
const ownParser = new Set([
  '/api/ui-state',
  '/api/song-bundles/import',
  '/api/images',
  '/api/backup/check',
]);
app.use((req, res, next) => (ownParser.has(req.path) ? next() : json(req, res, next)));

const PORT = Number(process.env.PORT ?? 8787);
/**
 * Loopback only: phones reach the app through the Vite dev server (bound to the LAN
 * for follow-along), which proxies `/api` here — nothing needs this port directly.
 */
const HOST = process.env.HOST ?? '127.0.0.1';
const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
/**
 * Server-side state files (git-ignored): `settings.json` = options, `secrets.json` =
 * remote tokens (hashed) and any future credentials. Kept apart so options can be shared
 * or edited freely while secrets stay private.
 */
const dataDir = process.env.VO_DATA_DIR ?? path.join(repoRoot, 'data');
const settings = initServerSettings(path.join(dataDir, 'settings.json'));
initUiState(path.join(dataDir, 'ui-state.json'));
initRemoteStore({ file: path.join(dataDir, 'secrets.json'), persist: settings.remotes.persist });
try {
  syncSongsAtStart({ dataDir, repoRoot, libraryPath, log: (m) => console.log(`[server] ${m}`) });
} catch (err) {
  console.warn(`[server] songs: ${(err as Error).message}`);
}

/**
 * «Пересканувати модулі» — the builder process as the server's job (1.12.4, rebuildJob.ts): one at
 * a time, its state for every window, «Зупинити», a watchdog. Declared here, before the routes
 * that refuse to run under it; started by POST /api/rebuild.
 */
const rebuild = createRebuildJob({
  start: startBuilder,
  onSettled: () => {
    closeDb(); // the next read opens the new library
    dataWatch.rebase();
    songVectorsSoon(2000); // its songs by meaning (1.25.0-beta.1)
    // a file put into the documents folder while the builder ran
    setTimeout(() => {
      documents.refresh().catch((err: Error) => console.warn(`[server] documents: ${err.message}`));
    }, 0).unref();
  },
  onChange: (s) => {
    notifyRebuild(s);
    // a rebuild rewrites library.db under the vector job: it stops (the books in stay)
    if (s.phase === 'running') stopVectors();
    if (s.phase === 'running' && s.step === 0) console.log(`[server] rebuild ${s.id}: started`);
    else if (s.phase !== 'running')
      console.log(
        `[server] rebuild ${s.id}: ${s.phase} in ${(s.endedAt ?? 0) - (s.startedAt ?? 0)} ms` +
          (s.error ? ` — ${'text' in s.error ? s.error.text.split('\n').pop() : s.error.key}` : ''),
      );
  },
});
const rebuilding = () => rebuild.running();

/**
 * The builder (`npm run build:library`) as rebuildJob.ts wants it: lines out, a kill that stops
 * the whole tree — npm → tsx → node. On Windows `shell: true` resolves `npm` to npm.cmd and
 * taskkill /T stops the tree. Elsewhere npm runs without a shell, in the server's own process
 * group as before — a Ctrl+C in the terminal still reaches it (review: a group of its own cut it
 * off) — and SIGTERM goes down the chain: npm and tsx pass it on to the builder.
 */
function startBuilder(): BuilderProcess {
  const posix = process.platform !== 'win32';
  const child = spawn('npm', ['run', 'build:library'], {
    cwd: repoRoot,
    shell: !posix,
    windowsHide: true,
  });
  const lines = (
    stream: NodeJS.ReadableStream | null,
    err: boolean,
    cb: (l: string, e: boolean) => void,
  ) => {
    let carry = '';
    // whole characters: a module named «Танах» may fall across two chunks
    stream?.setEncoding('utf8');
    stream?.on('data', (d: string) => {
      // the server's own log keeps what the builder says, as before (standby.log)
      (err ? process.stderr : process.stdout).write(d);
      const parts = (carry + d).split(/\r?\n/);
      carry = parts.pop() ?? '';
      for (const l of parts) if (l) cb(l, err);
    });
    stream?.on('end', () => {
      if (carry) cb(carry, err);
      carry = '';
    });
  };
  return {
    onOutput: (cb) => {
      lines(child.stdout, false, cb);
      lines(child.stderr, true, cb);
    },
    onError: (cb) => child.on('error', cb),
    onExit: (cb) => child.on('close', (code) => cb(code)),
    kill: () => {
      try {
        if (child.pid && !posix)
          spawn('taskkill', ['/PID', String(child.pid), '/T', '/F'], {
            windowsHide: true,
            stdio: 'ignore',
          });
        else if (child.pid) {
          child.kill('SIGTERM');
          // npm that didn't pass it on in five seconds: at least npm goes
          setTimeout(() => {
            if (child.exitCode === null && child.signalCode === null) child.kill('SIGKILL');
          }, 5000).unref();
        }
      } catch {
        /* gone already */
      }
    },
  };
}

function asInt(value: unknown, name: string): number {
  const n = Number(value);
  if (!Number.isInteger(n)) throw new ApiError(400, `Invalid ${name}`);
  return n;
}

/**
 * Route adapter: runs a (sync or async) handler and maps errors to JSON — an ApiError
 * (the library's LibraryError) keeps its status, anything else is a 500.
 */
const wrap =
  (handler: (req: express.Request, res: express.Response) => unknown) =>
  (req: express.Request, res: express.Response) => {
    Promise.resolve()
      .then(() => handler(req, res))
      .catch((err) => {
        if (err instanceof ApiError) {
          // the key and its values apart too: the page shows it in its own language (0.11.6)
          res.status(err.status).json(keyedError(err.key, err.vars));
        } else if (err instanceof UnreadableFile) {
          // a list file locked or unreadable a moment ago: not written over (jsonFile.ts, 1.9.3)
          res
            .status(503)
            .json(
              keyedError(
                N_('Не вдалося прочитати {file}, тому його не перезаписано. Спробуйте ще раз.'),
                { file: err.file },
              ),
            );
        } else {
          console.error(err);
          res.status(500).json({ error: (err as Error).message });
        }
      });
  };

const appVersion = (
  JSON.parse(fs.readFileSync(path.join(repoRoot, 'package.json'), 'utf8')) as { version: string }
).version;
// what the pages show: «dev 1.4.2.try7 (mac-test · 20dd850)» in a git checkout, the version in a
// release (versionLabel.ts); what they and the swap compare stays `version`
const appLabel = versionLabel(repoRoot, appVersion);
// the version too: after an update the swap asks the new app who it is (swap.ts)
// a new one at each start: a page waiting for a restart knows the new server (1.6.0)
const boot = randomUUID().slice(0, 8);
app.get('/api/health', (_req, res) =>
  res.json({ ok: true, version: appVersion, label: appLabel, boot }),
);

/**
 * Audience "follow-along": the control window POSTs the current slide here; it's pushed
 * to phones over the WebSocket hub (live.ts), and `GET /api/live` stays as the polling
 * fallback. In memory only — it's live state, not data.
 */
app.post(
  '/api/live',
  requireLocalControl,
  wrap((req, res) => {
    const version = publishLive(req.body ?? null);
    res.json({ ok: true, version, viewers: viewerCount() });
  }),
);

app.post(
  '/api/live/pause',
  requireLocalControl,
  wrap((_req, res) => res.json({ ok: true, version: pauseLive() })),
);

app.get(
  '/api/live',
  // `now`: the hub's clock, for a phone that polls (1.7.3)
  wrap((_req, res) => res.json({ ...getLive(), now: Date.now() })),
);

/** «Ярлик на робочому столі» (0.7.5, Налаштування вигляду → Застосунок): shortcut.ts. */
app.post(
  '/api/shortcut',
  requireLocalControl,
  wrap((_req, res) => res.json({ files: createShortcut(repoRoot) })),
);

/** The operator's UI state kept in data/ (uiState.ts, 0.7.4) — this machine only. */
app.get('/api/ui-state', requireLocal, (_req, res) => res.json(getUiState()));

app.put(
  '/api/ui-state',
  requireLocalControl,
  express.json({ limit: '16mb' }),
  wrap((req, res) => {
    const { key, value, at } = (req.body ?? {}) as { key?: unknown; value?: unknown; at?: unknown };
    if (!isUiKey(key) || typeof value !== 'string' || typeof at !== 'number')
      throw new ApiError(400, N_('Очікую { key, value, at }'));
    res.json(saveUiEntry(key, value, at));
  }),
);

// Speaker remotes (remote.ts): the operator pairs a phone, which gets a scoped token via QR and
// then drives the show over the live WebSocket. All management is local-only (guards.ts); the
// token is returned once, at creation, and never listed again.
app.post(
  '/api/remote',
  requireLocalControl,
  wrap((req, res) => {
    const p = createPairing(String(req.body?.name ?? ''), req.body?.allowed, req.body?.kind);
    notifyRemotesChanged();
    res.json({ id: p.id, name: p.name, kind: p.kind, allowed: p.allowed, token: p.token });
  }),
);

app.get(
  '/api/remote',
  requireLocal,
  wrap((_req, res) => res.json(listPairings(isRemoteOnline))),
);

app.put(
  '/api/remote/:id',
  requireLocalControl,
  wrap((req, res) => {
    const p = setPairingAllowed(String(req.params.id), req.body?.allowed);
    if (!p) throw new ApiError(404, N_('Пульт не знайдено'));
    notifyAllowed(p.id, p.allowed);
    res.json({ id: p.id, name: p.name, allowed: p.allowed });
  }),
);

app.post(
  '/api/remote/:id/reissue',
  requireLocalControl,
  wrap((req, res) => {
    const p = reissuePairing(String(req.params.id));
    if (!p) throw new ApiError(404, N_('Пульт не знайдено'));
    dropRemote(p.id, 'reissued'); // the phone holding the old code loses control now
    res.json({ id: p.id, name: p.name, kind: p.kind, allowed: p.allowed, token: p.token });
  }),
);

/**
 * Library segments (npm run build:segments): per-translation / per-dictionary gzip'd
 * SQLite files a browser engine downloads selectively. The manifest lists sizes and
 * SHA-256; files are served as opaque gzip bytes (the client inflates them, exactly as
 * it does for a dropped file) with an ETag so a cached copy is revalidated, not refetched.
 */
const segmentsDir = path.join(dataDir, 'segments');
app.get(
  '/api/segments',
  wrap((_req, res) => {
    const file = path.join(segmentsDir, 'manifest.json');
    if (!fs.existsSync(file)) {
      throw new ApiError(404, N_('Сегменти ще не зібрано. Запустіть: npm run build:segments'));
    }
    res.set('Cache-Control', 'no-cache').type('json').send(fs.readFileSync(file));
  }),
);
app.use(
  '/api/segments',
  express.static(segmentsDir, {
    index: false,
    dotfiles: 'deny',
    etag: true,
    setHeaders: (res, filePath) => {
      res.setHeader('Cache-Control', 'no-cache'); // revalidate by ETag
      if (filePath.endsWith('.gz')) res.setHeader('Content-Type', 'application/gzip');
    },
  }),
);

/** Server options (settings.json) — never secrets. */
app.get(
  '/api/server-settings',
  requireLocal,
  wrap((_req, res) => res.json(getServerSettings())),
);

app.put(
  '/api/server-settings',
  requireLocalControl,
  wrap((req, res) => {
    const next = updateServerSettings(req.body);
    setRemotePersistence(next.remotes.persist); // off → secrets.json no longer lists remotes
    res.json(next);
  }),
);

// «Відкривати вікно керування в…» (2026-10-01): the browsers on this computer — read from its
// folders, nothing started (browsers.ts); the choice itself goes through /api/server-settings
app.get(
  '/api/browsers',
  requireLocal,
  wrap((_req, res) => res.json({ browsers: browserListing(detectBrowsers()) })),
);

// «Відкрити в {browser} зараз» (2026-10-01): the control window opened in the chosen browser now,
// with a one-time token that puts it in charge (handover.ts, live.ts)
app.use(
  handoverRoutes({
    platform: process.platform,
    launch: () => getServerSettings().launch,
    find: (id) => detectBrowsers().find((b) => b.id === id),
    own: (host) => host === 'localhost' || isOwnAddress(host),
    run: spawnBrowser,
  }),
);

// --- Updates (1.0.0): is there a newer release? The control window asks; nothing is installed.

const updates = createUpdateChecker({
  current: appVersion,
  install: readLayout(repoRoot) ? 'release' : 'source',
  isEnabled: () => getServerSettings().updates.check,
  channel: () => getServerSettings().updates.channel,
});

// Is a control window open on this machine? The start file and the shortcut then open no
// second one (1.1.0, launcher.ts) — on a Mac they bring forward the browser it is in.
app.get('/api/control-windows', requireLocal, controlWindowsRoute);

// F1005-05: an output window opened, moved or went full screen — keep the output windows out of
// Windows «Peek», which otherwise hides them, the projector's too (peekGuard.ts; Windows only)
const peekGuard = createPeekGuard({ log: (m) => console.log(`[peek] ${m}`) });
app.post('/api/windows/peek-guard', requireLocalControl, (_req, res) => {
  res.status(202).json({ state: peekGuard.request() });
});

// Installing (1.0.0): only a copy in the release layout, whose app/ can be replaced
const release = readLayout(repoRoot);
const releaseTop = release ? path.dirname(repoRoot) : null;
const installer = releaseTop
  ? createInstaller({ top: releaseTop, dataDir, current: appVersion })
  : null;

// a swap — an update or a rollback — leaves the helper's copy of Node, its plan and the
// release's top files behind: they go at the next start once the helper has finished (the app
// the swap starts runs before the helper writes its result, so what it holds stays till then)
installer?.tidy();

// «Встановити застосунок» (1.18.0-beta.1, desktopShell.ts): the desktop app next to app/ — fetched from this
// version's archive when the copy has none (one updated from a browser version), opened on request
const shellInstaller =
  releaseTop && installer
    ? createShellInstaller({
        top: releaseTop,
        updatesDir: installer.updatesDir,
        current: appVersion,
      })
    : null;
const desktopState = () => ({
  // a release has its folder; a clone runs it from desktop/ (`npm start` there)
  release: !!releaseTop,
  present: releaseTop ? shellPresent(releaseTop) : false,
  install: shellInstaller?.state() ?? null,
});
app.get('/api/desktop', requireLocal, (_req, res) => {
  res.json(desktopState());
});
// a desktop shortcut made to the start file starts the desktop app itself since 1.25.1 (once: a
// PowerShell of a second, when the start's own work is done)
if (release) {
  // the program beside app/ (1.25.3): an update in parts brings it inside app/
  for (const f of bringTopFiles(repoRoot)) console.log(`[server] ${f} put beside app/`);
  setTimeout(() => {
    if (renewShortcut(repoRoot)) console.log('[server] the desktop shortcut now opens the app');
  }, 20_000).unref();
}

/**
 * «Діагностика для відгуку» (1.22.0-beta.5, users' F1107-05): a .zip to attach to a report — the
 * control window posts its own part (its notices, output windows, browser), the server adds what
 * the app is and its log's end (diagnostics.ts). Loopback only; it reads, never writes.
 */
app.post(
  '/api/diagnostics',
  requireLocal,
  wrap(async (req, res) => {
    const buf = await diagnosticsZip({
      dataDir,
      version: appVersion,
      label: appLabel,
      release: !!releaseTop,
      settings: getServerSettings(),
      client: req.body ?? null,
    });
    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Content-Disposition', `attachment; filename="${diagnosticsName(appVersion)}"`);
    res.send(buf);
  }),
);
app.post(
  '/api/desktop/install',
  requireLocalControl,
  wrap((_req, res) => {
    if (!shellInstaller)
      throw new ApiError(409, N_('Застосунок встановлюється лише в копію-реліз'));
    const busy = installer?.state().phase;
    if (swapPending || (busy && busy !== 'idle' && busy !== 'error' && busy !== 'ready'))
      throw new ApiError(409, N_('Зачекайте, доки закінчиться оновлення'));
    shellInstaller.start();
    res.json(desktopState());
  }),
);
app.post(
  '/api/desktop/open',
  requireLocalControl,
  wrap((_req, res) => {
    if (!releaseTop || !shellPresent(releaseTop))
      throw new ApiError(409, N_('Спершу встановіть застосунок'));
    // the app's control window takes charge with a one-time token (1.18.1): the browser's window
    // that asked hears «moved to the app» and closes itself
    const token = handovers.issue({ id: 'desktop', name: 'VerseOrchestrator' });
    openShell(
      releaseTop,
      Number(process.env.VO_STANDBY_PORT) || getServerSettings().standby.port,
      token,
    );
    res.json(desktopState());
  }),
);

/**
 * The pin a swap to this version decided (1.6.3) takes effect once that swap went well — this
 * version answers — so a swap that fails keeps the pin the version before had.
 */
function adoptPin(last: { ok: boolean; to: string; pin?: Pin | null } | null) {
  if (!last?.ok || last.to !== appVersion || last.pin === undefined) return;
  const now = getServerSettings().updates.pin ?? null;
  if (JSON.stringify(now) !== JSON.stringify(last.pin))
    updateServerSettings({ updates: { pin: last.pin } });
}

/**
 * What came with the versions after `from` up to this one (1.27.0-beta.4, F1205-04: «після оновлення… виводило довідку які баги
 * виправлено і які функції додано»), newest first: the releases' own words, kept in data/whats-new.json when the
 * download began (no network after the restart needed).
 */
const WHATS_NEW = path.join(dataDir, 'whats-new.json');
type WhatsNew = { version: string; uk: string[]; en: string[] }[];
function notesBetween(releases: LatestRelease[], from: string, to: string): WhatsNew {
  // a stable release gathers its betas: its own points, not theirs again
  const stable = !to.includes('-');
  const line = (v: string) => v.split('-')[0];
  return releases
    .filter((r) => compareVersions(r.version, from) > 0 && compareVersions(r.version, to) <= 0)
    .filter((r) => !(stable && r.version !== to && line(r.version) === to))
    .filter((r) => (r.notes?.uk.length ?? 0) + (r.notes?.en.length ?? 0) > 0)
    .slice(0, 6)
    .map((r) => ({ version: r.version, uk: r.notes!.uk, en: r.notes!.en }));
}
function keepWhatsNew(releases: LatestRelease[], to: string): void {
  try {
    fs.writeFileSync(WHATS_NEW, JSON.stringify(notesBetween(releases, appVersion, to)));
  } catch {
    /* the release page's link is there anyway */
  }
}
function whatsNew(
  last: { ok: boolean; from: string; to: string; kind?: string } | null,
  releases: LatestRelease[],
) {
  if (!last?.ok || last.kind === 'rollback' || last.to !== appVersion) return null;
  const kept = readJson<WhatsNew>(WHATS_NEW, []).filter(
    (n) => compareVersions(n.version, last.from) > 0 && compareVersions(n.version, last.to) <= 0,
  );
  // kept for another download (one picked in the dropdown after): the release list again
  const found = kept.some((n) => n.version === last.to)
    ? kept
    : notesBetween(releases, last.from, last.to);
  return found.length ? found : null;
}

async function updateAnswer(force: boolean, maxAge?: number) {
  const s = await updates.check(force, maxAge);
  const lastUpdate = installer?.lastSwap(appVersion) ?? null;
  adoptPin(lastUpdate);
  let install = installer?.state() ?? null;
  // downloaded by an earlier run and not installed yet — the newest, or another one this version
  // downloaded (1.6.2): ready all the same
  const ready = installer?.waiting(s.latest?.version ?? null) ?? null;
  if (install?.phase === 'idle' && ready && ready !== appVersion)
    install = { ...install, phase: 'ready', version: ready };
  const previous = installer?.previousVersion() ?? null;
  const { releases, ...rest } = s;
  // the notes go out once, as whatsNew: not with the newest release too
  if (rest.latest?.notes) rest.latest = { ...rest.latest, notes: undefined };
  return {
    ...rest,
    // the dropdown (1.6.2): what each release would be here — its size, whether it can be
    // installed on this system, whether it can come back by itself (1.4.0 or later)
    versions: installer
      ? releases.map((r) => ({
          version: r.version,
          url: r.url,
          publishedAt: r.publishedAt,
          size: r.asset?.size ?? 0,
          installable: !!r.asset && !!r.sums,
          selfReturn: hasRollback(r.version),
          // a version that couldn't update back on this system (Windows before 1.8.8) isn't offered
          updatesBack: updatesBack(r.version),
          // a beta (1.8.11): said so in the dropdown
          prerelease: r.prerelease,
        }))
      : [],
    installer: install,
    // a version chosen over the newest release (1.6.3): no reminders about what it skipped
    pinned:
      !!installer &&
      isQuiet(getServerSettings().updates.pin, appVersion, s.latest?.version ?? null),
    lastUpdate,
    // what came with it (1.27.0-beta.4)
    whatsNew: whatsNew(lastUpdate, releases),
    // what the last update left behind, to go back to (1.4.0)
    previous,
    // …and whether it can come back here by itself (1.4.0 or later) or only by an update (1.4.1)
    previousHasRollback: previous ? hasRollback(previous) : null,
    // «Повернути версію» to one that couldn't update back by itself here: said before it goes
    previousUpdatesBack: previous ? updatesBack(previous) : null,
  };
}

/**
 * Not while an update unpacks or the app restarts (1.4.1): installer.notNow(). Nor while the
 * library rebuilds (1.8.8): its npm child runs from app/ and outlives this process — the swap would
 * fail with app/ in use, and the rebuild would stop halfway.
 */
/**
 * A version change is under way: its automatic backup is being made (1.12.0-beta.3). Set before
 * that wait, so a second «Оновити» from another window, or a download, is refused meanwhile — the
 * installer itself marks the swap only once the helper starts (review of 1.12.0-beta.3).
 */
let swapPending = false;

function refuseIfNotNow(inst: NonNullable<typeof installer>) {
  if (rebuilding())
    throw new ApiError(409, N_('Бібліотека саме перебудовується — спробуйте за хвилину'));
  if (swapPending) throw new ApiError(409, N_('Застосунок саме готується до зміни версії'));
  if (shellInstaller?.busy())
    throw new ApiError(409, N_('Зачекайте, доки встановиться застосунок'));
  const why = inst.notNow();
  if (why) throw new ApiError(409, why);
}

app.get(
  '/api/update',
  requireLocal,
  // `?fresh=1`: «Оновлення» is open — an answer older than ten minutes is asked again (1.12.3)
  wrap(async (req, res) =>
    res.json(await updateAnswer(false, req.query.fresh === '1' ? OPEN_FRESH_MS : undefined)),
  ),
);

// what a version's download would take here (the parts that changed, or the whole archive)
app.get(
  '/api/update/size',
  requireLocal,
  wrap(async (req, res) => {
    const release = updates.state().releases.find((r) => r.version === req.query.version);
    res.json({ size: installer && release ? await installer.downloadSize(release) : null });
  }),
);

app.post(
  '/api/update/check',
  requireLocalControl,
  wrap(async (_req, res) => {
    // a copy of the repository looks at its upstream too (1.6.1) — waited for 15 s at most: a slow
    // network keeps the fetch going, the page asks for the code state again anyway
    const fetching = gitSync?.fetch();
    const answer = await updateAnswer(true);
    const git = fetching
      ? await Promise.race([fetching, new Promise<null>((r) => setTimeout(() => r(null), 15_000))])
      : null;
    res.json(git ? { ...answer, git } : answer);
  }),
);

app.post(
  '/api/update/download',
  requireLocalControl,
  wrap(async (req, res) => {
    const s = updates.state();
    if (!installer)
      throw new ApiError(409, N_('Оновлювати сам уміє лише застосунок з архіву релізу'));
    // a version change waiting for its backup: a download now would empty data/updates under it
    if (swapPending) throw new ApiError(409, N_('Застосунок саме готується до зміни версії'));
    // the desktop app coming (1.18.0-beta.1): it unpacks in data/updates too
    if (shellInstaller?.busy())
      throw new ApiError(409, N_('Зачекайте, доки встановиться застосунок'));
    // the version picked in the dropdown (1.6.2), newer or older; none: the newest
    const wanted = typeof req.body?.version === 'string' ? req.body.version : null;
    if (!wanted && (!s.available || !s.latest)) throw new ApiError(409, N_('Новішої версії немає'));
    const release = wanted ? s.releases.find((r) => r.version === wanted) : s.latest;
    if (!release)
      throw new ApiError(
        409,
        N_('Такої версії немає серед релізів — натисніть «Перевірити зараз»'),
      );
    if (release.version === appVersion) throw new ApiError(409, N_('Ця версія вже встановлена'));
    // a step down that would leave this copy unable to update back (Windows before 1.8.8)
    if (!updatesBack(release.version))
      throw new ApiError(
        409,
        N_('З версій, старіших за 1.8.8, на Windows не вдається оновитися назад'),
      );
    // the newest now: what a pick of another version is chosen over (1.6.3)
    // kept once the download is under way: a refused one leaves the last one's notes
    if (installer.start(release, s.latest?.version ?? null))
      keepWhatsNew(s.releases, release.version);
    res.status(202).json(await updateAnswer(false));
  }),
);

/**
 * Hand over to the swap helper (swap.ts): `app.next/` becomes `app/` — a new version, or the one
 * before it («Повернути попередню версію», 1.4.0) — then this app and its waiter stop.
 */
function startSwap(
  inst: NonNullable<typeof installer>,
  version: string,
  kind: 'update' | 'rollback',
  res: express.Response,
) {
  const waiterPid = process.env.VO_STANDBY === '1' ? process.ppid : null;
  const port = Number(process.env.VO_STANDBY_PORT) || getServerSettings().standby.port;
  // an older version chosen on purpose (1.6.3) keeps quiet about what it was chosen over: for a
  // download, the newest when it began; for «Повернути версію», the newest known now
  const pin = pinForSwap({
    kind,
    from: appVersion,
    to: version,
    known: kind === 'update' ? inst.chosenOver(version) : (updates.state().latest?.version ?? null),
  });
  // the helper runs outside app/, with a copy of this Node: nothing in app/ may stay in use
  const helper = inst.prepareSwap({
    execPath: process.execPath,
    script: path.join(repoRoot, 'server', 'src', 'swap.ts'),
    kind,
    from: appVersion,
    to: version,
    pids: waiterPid ? [process.pid, waiterPid] : [process.pid],
    port,
    pin,
  });
  spawn(helper.node, ['--disable-warning=ExperimentalWarning', helper.script, helper.plan], {
    cwd: inst.updatesDir,
    detached: true,
    stdio: 'ignore',
    windowsHide: true,
  }).unref();
  inst.markRestarting();
  res.json({ ok: true, from: appVersion, to: version });
  // after the answer: our waiter stops us and itself; the helper waits for both
  setTimeout(() => {
    if (waiterPid) void tellWaiter(port, 'update');
    setTimeout(() => process.exit(0), waiterPid ? 3000 : 300);
  }, 300);
}

/**
 * Before a version change (1.12.0-beta.3): an automatic backup, when the operator keeps them on.
 * It never blocks the change — one that fails is logged, and the swap goes on.
 */
async function backupBeforeSwap(to: string): Promise<void> {
  if (!getServerSettings().backups.auto) return;
  const started = Date.now();
  swapPending = true;
  try {
    const b = await oneAtATime(() => makeAutoBackup(dataDir, appVersion, 'update', { to }));
    console.log(
      `[server] backup: before ${appVersion} → ${to}: ${b.name} (${Math.round(b.size / 1024)} KB, ${Date.now() - started} ms)`,
    );
  } catch (e) {
    console.warn(`[server] backup: none before the version change: ${(e as Error).message}`);
  } finally {
    // cleared right before the swap's own checks: nothing awaits between them and startSwap
    swapPending = false;
  }
}

app.post(
  '/api/update/restart',
  requireLocalControl,
  wrap(async (_req, res) => {
    if (installer) refuseIfNotNow(installer);
    // the version downloaded — the newest, or one picked in the dropdown, older too (1.6.2)
    const version = installer?.waiting(updates.state().latest?.version ?? null);
    if (!installer || !version || version === appVersion)
      throw new ApiError(409, N_('Оновлення ще не завантажено'));
    await backupBeforeSwap(version);
    refuseIfNotNow(installer); // something may have started meanwhile
    // the version waiting now: the same one, or this answer says why not
    if (installer.waiting(updates.state().latest?.version ?? null) !== version)
      throw new ApiError(409, N_('Оновлення ще не завантажено'));
    startSwap(installer, version, 'update', res);
  }),
);

// «Повернути попередню версію» (1.4.0): back to what the last update replaced — not while an
// update unpacks; a download under way gives way (1.4.1)
app.post(
  '/api/update/rollback',
  requireLocalControl,
  wrap(async (_req, res) => {
    if (!installer)
      throw new ApiError(409, N_('Оновлювати сам уміє лише застосунок з архіву релізу'));
    refuseIfNotNow(installer);
    const version = installer.previousVersion();
    if (!version) throw new ApiError(409, N_('Попередньої версії немає'));
    await backupBeforeSwap(version);
    refuseIfNotNow(installer); // something may have started meanwhile
    if (installer.previousVersion() !== version)
      throw new ApiError(409, N_('Попередньої версії немає'));
    startSwap(installer, version, 'rollback', res);
  }),
);

// --- upd2 (1.6.0): a copy of the repository notices that its code changed under it (codeChange.ts)

// started by the launcher or the waiter (VO_STANDBY): the waiter is our parent process
const underWaiter = process.env.VO_STANDBY === '1';
// only where a restart can apply new code: a copy of the repository the waiter started (not
// `npm run dev`, which runs the working tree already), where git told the commit
const startCommit = underWaiter && isDevCopy(repoRoot) ? headCommit(repoRoot) : null;
const codeWatch = startCommit
  ? createCodeWatch({ root: repoRoot, label: appLabel, commit: startCommit })
  : null;
let relaunching = false;
// …and gets its updates from its upstream: «Отримати оновлення» (1.6.1, gitSync.ts)
const gitSync = codeWatch ? createGitSync({ root: repoRoot }) : null;

const codeAnswer = (fresh = false) =>
  codeWatch && gitSync
    ? { ...codeWatch.state(fresh), restarting: relaunching, git: gitSync.state(fresh) }
    : null;

// null: a release copy (it updates through «Завантажити оновлення»), or no watch (above)
app.get('/api/update/code', requireLocal, (_req, res) => {
  res.json(codeAnswer());
});

/**
 * «Отримати оновлення» (1.6.1): fetch the branch's upstream and fast-forward to it — only when
 * git needs no answer (a clean tree, nothing diverged); then «Перезапустити» applies it.
 */
app.post(
  '/api/update/pull',
  requireLocalControl,
  wrap(async (_req, res) => {
    if (!gitSync)
      throw new ApiError(
        409,
        N_(
          'Отримувати оновлення сам уміє лише застосунок з копії репозиторію, запущений файлом запуску',
        ),
      );
    if (relaunching) throw new ApiError(409, N_('Застосунок уже перезапускається'));
    let pulled: number;
    try {
      ({ pulled } = await gitSync.pull());
    } catch (e) {
      const { message, vars } = e as Error & { vars?: Record<string, string> };
      throw new ApiError(409, message, vars);
    }
    console.log(`[server] update: ${pulled} new commit(s) from the upstream`);
    res.json({ pulled, code: codeAnswer(true) });
  }),
);

/**
 * Starts the launcher once our waiter has ended (1.6.0). Run from this code's memory (`node -e`),
 * not from a file: after a checkout the files on disk may be another branch's, which may know
 * nothing of this — so the launcher gets only what every launcher since 0.7.0 takes
 * (`--no-browser --port N`), and its output goes to data/standby.log: one that fails says why.
 * Arguments: the waiter's pid, the launcher, the port, the log, the folder.
 */
const RELAUNCH_HELPER = `
const fs = require('node:fs');
const { spawn } = require('node:child_process');
const [pid, launcher, port, log, cwd] = process.argv.slice(1);
const alive = (p) => { try { process.kill(p, 0); return true; } catch (e) { return e.code === 'EPERM'; } };
const say = (m) => { try { fs.appendFileSync(log, new Date().toISOString() + ' [restart] ' + m + '\\n'); } catch {} };
const end = Date.now() + 30000;
const go = () => {
  if (alive(Number(pid))) {
    if (Date.now() < end) return void setTimeout(go, 200);
    return say('the old waiter did not stop in 30 s: not restarted');
  }
  say('starting the launcher with the new code');
  const out = fs.openSync(log, 'a');
  spawn(process.execPath, ['--disable-warning=ExperimentalWarning', launcher, '--no-browser', '--port', port], {
    cwd, detached: true, stdio: ['ignore', out, out], windowsHide: true,
  }).unref();
};
go();
`;

/**
 * «Перезапустити»: the launcher starts again in the background — once our waiter has ended it
 * does what the start file does (npm ci if the packages changed, the UI build, the library) and
 * serves the same port; the page reloads itself once a new server answers (`boot`). A second
 * click, from another window, waits for the same restart.
 */
app.post(
  '/api/update/relaunch',
  requireLocalControl,
  wrap(async (_req, res) => {
    if (!codeWatch)
      throw new ApiError(
        409,
        N_('Перезапускати сам уміє лише застосунок з копії репозиторію, запущений файлом запуску'),
      );
    if (relaunching) {
      res.json({ ok: true, from: appLabel, boot });
      return;
    }
    relaunching = true;
    const waiterPid = process.ppid;
    const port = Number(process.env.VO_STANDBY_PORT) || getServerSettings().standby.port;
    // the launcher's own environment: not this app's port, host and waiter marks — and this
    // Node's folder first on the PATH: a waiter started by launchd (a Mac's autostart) has a
    // PATH without npm, which the launcher needs for npm ci and the UI build
    const env = nodeFirstOnPath(process.env);
    for (const k of ['PORT', 'HOST', 'VO_STANDBY', 'VO_STANDBY_PORT', 'VO_STANDBY_LISTEN'])
      delete env[k];
    spawn(
      liveNode(), // the waiter's Node may be gone after `brew upgrade` (Mac check of 1.10.1)
      [
        '-e',
        RELAUNCH_HELPER,
        String(waiterPid),
        path.join(repoRoot, 'server', 'src', 'launcher.ts'),
        String(port),
        path.join(dataDir, 'standby.log'),
        repoRoot,
      ],
      { cwd: repoRoot, env, detached: true, stdio: 'ignore', windowsHide: true },
    ).unref();
    console.log(`[server] restart with new code: ${appLabel} → ${codeWatch.state().to}`);
    res.json({ ok: true, from: appLabel, boot });
    // after the answer: our waiter stops us and itself; the helper waits for it
    setTimeout(() => {
      void tellWaiter(port, 'restart');
      setTimeout(() => process.exit(0), 3000);
    }, 300);
  }),
);

// the first look a little after the start, then every hour (check() skips a fresh answer — twice
// a day before 1.12.3); never from the tests
if (!process.env.VITEST) {
  // …and a copy of the repository fetches its upstream as often, with the switch on (1.6.1)
  const look = () => {
    void updates.check();
    if (gitSync && getServerSettings().updates.check) void gitSync.fetch(true);
  };
  setTimeout(look, 15_000).unref();
  setInterval(look, 60 * 60 * 1000).unref();
}

// --- Standby waiter (0.5.2): «Запускати застосунок за адресою» in the control window.

const standbyScript = path.join(repoRoot, 'server', 'src', 'standby.ts');
// the entry's file (on / off); the switch renders it anew with the Node of the moment
const autostart = currentEntry(repoRoot);
// an older version's entry may name a Node gone or in Homebrew's Cellar (Mac check of 1.10.1)
refreshAutostart(autostart, { log: (m) => console.log(`[server] ${m}`) });

function tellWaiter(
  port: number,
  action: 'retire' | 'resume' | 'relaunch' | 'shutdown' | 'update' | 'restart',
): Promise<unknown> {
  return fetch(`http://127.0.0.1:${port}/__standby/${action}`, {
    method: 'POST',
    headers: { [CONTROL_HEADER]: '1' },
    signal: AbortSignal.timeout(1500),
  }).catch(() => undefined);
}

function startWaiter(): void {
  spawn(liveNode(), ['--disable-warning=ExperimentalWarning', standbyScript], {
    cwd: repoRoot,
    detached: true,
    stdio: 'ignore',
    windowsHide: true,
  }).unref();
}

async function standbyState() {
  const { port, idleMinutes } = getServerSettings().standby;
  // started with `--port`: the addresses that answer now; `port` is the setting, for the next start
  const runsOn = (process.env.VO_STANDBY === '1' && Number(process.env.VO_STANDBY_PORT)) || port;
  const lan = lanIps().map((ip) => `http://${ip}:${runsOn}`);
  return {
    runsOn,
    enabled: isAutostartOn(autostart),
    supported: !!autostart,
    port,
    idleMinutes,
    waiter: await waiterAt(port),
    /** this app was started by the waiter (so a relaunch reloads this very page elsewhere) */
    underWaiter: process.env.VO_STANDBY === '1',
    urls: { local: `http://localhost:${runsOn}`, lan },
  };
}

app.get(
  '/api/standby',
  requireLocal,
  wrap(async (_req, res) => res.json(await standbyState())),
);

app.put(
  '/api/standby',
  requireLocalControl,
  wrap(async (req, res) => {
    const body = (req.body ?? {}) as { enabled?: unknown; port?: unknown };
    const before = getServerSettings().standby;
    const running = await waiterAt(before.port);
    let relaunch = false;
    if (body.port !== undefined && body.port !== before.port) {
      if (!validStandbyPort(body.port)) {
        throw new ApiError(400, N_('Порт — ціле число від 1024 до 65535, крім 5173 і 8787'));
      }
      if (!(await portFree(body.port))) {
        throw new ApiError(409, N_('Порт {port} уже зайнятий іншою програмою — виберіть інший'), {
          port: body.port,
        });
      }
      updateServerSettings({ standby: { port: body.port } });
      relaunch = !!running; // a waiter on the old port moves over
    }
    const port = getServerSettings().standby.port;
    // rendered now: an app that outlived `brew upgrade` names the new Node (Mac check of 1.10.1)
    const entry = currentEntry(repoRoot);
    if (body.enabled === true) {
      if (!running && !relaunch && !(await portFree(port))) {
        throw new ApiError(409, N_('Порт {port} зайнятий іншою програмою — змініть порт'), {
          port,
        });
      }
      setAutostart(entry, true);
      if (!running) startWaiter();
      else if (running.retiring) await tellWaiter(before.port, 'resume');
    } else if (body.enabled === false) {
      setAutostart(entry, false);
      if (running) await tellWaiter(before.port, 'retire'); // exits once the app is idle
      relaunch = false;
    }
    const state = await standbyState();
    // a waiter moving over: its new addresses
    const at = (u: string) => u.replace(/:\d+$/, `:${port}`);
    const urls = relaunch
      ? { local: at(state.urls.local), lan: state.urls.lan.map(at) }
      : state.urls;
    res.json({ ...state, urls, relaunching: relaunch });
    // Relaunch AFTER answering: when this very app runs under the waiter, it is stopped.
    if (relaunch) setTimeout(() => void tellWaiter(before.port, 'relaunch'), 300);
  }),
);

/**
 * «Вимкнути повністю» (0.7.1, Налаштування вигляду → Застосунок): nothing of the app keeps
 * running or starts again with the computer. The autostart entry goes; every page is told (so
 * phones and remotes say «вимкнено», not «no connection»); then the waiter that started this
 * app shuts down — stopping it — or, run directly, this process exits. A waiter of «Запуск за
 * адресою» on its own port (not this app's parent) is shut down as well.
 */
app.post(
  '/api/shutdown',
  requireLocalControl,
  wrap(async (_req, res) => {
    // the builder would go on writing the library with nothing to stop it (1.12.4)
    if (rebuilding())
      throw new ApiError(
        409,
        N_('Бібліотека саме перебудовується — дочекайтеся кінця або зупиніть перебудову'),
      );
    const autostartRemoved = isAutostartOn(autostart);
    if (autostartRemoved) setAutostart(autostart, false);
    const ours =
      process.env.VO_STANDBY === '1' ? Number(process.env.VO_STANDBY_PORT) || null : null;
    const configured = getServerSettings().standby.port;
    const other = configured !== ours && (await waiterAt(configured)) ? configured : null;
    announceShutdown();
    res.json({ ok: true, autostartRemoved });
    // after the answer and the frames have left
    setTimeout(() => {
      if (other) void tellWaiter(other, 'shutdown');
      // our waiter stops this process; should it not answer, go anyway
      if (ours) void tellWaiter(ours, 'shutdown');
      setTimeout(() => process.exit(0), ours ? 3000 : 300);
    }, 300);
  }),
);

app.delete(
  '/api/remote/:id',
  requireLocalControl,
  wrap((req, res) => {
    const id = String(req.params.id);
    if (!revokePairing(id)) throw new ApiError(404, N_('Пульт не знайдено'));
    dropRemote(id);
    res.json({ ok: true });
  }),
);

/**
 * LAN IPv4 addresses so the control UI can build a phone-scannable follow URL (best first), and
 * whether the asker is this computer (1.9.0-beta.10): the control page opened from another
 * computer says how to get a desk link instead of failing at every local-only route.
 */
app.get(
  '/api/host',
  wrap((req, res) => res.json({ ips: lanIps(), local: isLocalRequest(req) })),
);

app.get(
  '/api/translations',
  wrap(async (_req, res) => {
    // archived by the operator (1.26.0-beta.2): the phones and the desk fold them too
    const archived = new Set(operatorArchive().translations);
    const all = await library().getTranslations();
    res.json(all.map((t) => (archived.has(t.abbr) ? { ...t, archived: true } : t)));
  }),
);

app.get(
  '/api/library/info',
  wrap(async (_req, res) => res.json(libraryInfo())),
);

/**
 * «Статистика бібліотеки» (1.18.0-beta.5): counting the words of every verse takes a second or two
 * on a big library (1.8 s for 537 000 verses) — counted once per library file, kept until it changes
 * (a rebuild, a document read into it).
 */
let libraryCounted: { key: string; stats: Promise<unknown> } | null = null;
app.get(
  '/api/library/stats',
  wrap(async (_req, res) => {
    const st = fs.statSync(libraryPath, { throwIfNoEntry: false });
    // no library yet: its own answer says so («Бібліотеки ще немає»), nothing to keep
    if (!st) return res.json(await library().libraryStats());
    // a write that stays in the WAL (songs, a document read in) changes the library too (review)
    const wal = fs.statSync(`${libraryPath}-wal`, { throwIfNoEntry: false });
    const key = `${st.size}:${st.mtimeMs}:${wal?.size ?? 0}:${wal?.mtimeMs ?? 0}`;
    if (libraryCounted?.key !== key) {
      const stats = library().libraryStats();
      libraryCounted = { key, stats };
      // a count that failed is tried again next time
      stats.catch(() => {
        if (libraryCounted?.stats === stats) libraryCounted = null;
      });
    }
    res.json(await libraryCounted.stats);
  }),
);

app.get(
  '/api/translations/:id/books',
  wrap(async (req, res) =>
    res.json(await library().getBooks(asInt(req.params.id, 'translation id'))),
  ),
);

app.get(
  '/api/translations/:id/books/:book/chapters',
  wrap(async (req, res) =>
    res.json(
      await library().getChapters(
        asInt(req.params.id, 'translation id'),
        asInt(req.params.book, 'book'),
      ),
    ),
  ),
);

/** Chapter lengths for the versification alignment (1.8.12-beta.5): ?translations=1,2&books=230 */
app.get(
  '/api/profiles',
  wrap(async (req, res) => {
    // Number('') === 0: empty entries go first (as /api/search)
    const ints = (v: unknown) =>
      String(v ?? '')
        .split(',')
        .map((s) => s.trim())
        .filter((s) => s !== '')
        .map(Number)
        .filter((n) => Number.isInteger(n) && n > 0);
    res.json(await library().chapterProfiles(ints(req.query.translations), ints(req.query.books)));
  }),
);

// a chapter's section titles (1.16.0-beta.2)
app.get(
  '/api/translations/:id/books/:book/chapters/:chapter/subheadings',
  wrap(async (req, res) =>
    res.json(
      await library().getSubheadings(
        asInt(req.params.id, 'translation id'),
        asInt(req.params.book, 'book'),
        asInt(req.params.chapter, 'chapter'),
      ),
    ),
  ),
);

// the section-title sets and a chapter's titles from one (1.16.0-beta.3)
app.get(
  '/api/subheading-sets',
  wrap(async (_req, res) => res.json(await library().listSubheadingSets())),
);
app.get(
  '/api/subheading-sets/:id/books/:book/chapters/:chapter',
  wrap(async (req, res) =>
    res.json(
      await library().getSetSubheadings(
        asInt(req.params.id, 'set id'),
        asInt(req.params.book, 'book'),
        asInt(req.params.chapter, 'chapter'),
      ),
    ),
  ),
);

app.get(
  '/api/translations/:id/books/:book/chapters/:chapter/verses',
  wrap(async (req, res) =>
    res.json(
      await library().getVerses(
        asInt(req.params.id, 'translation id'),
        asInt(req.params.book, 'book'),
        asInt(req.params.chapter, 'chapter'),
      ),
    ),
  ),
);

app.get(
  '/api/songs',
  wrap(async (req, res) =>
    res.json(
      await library().searchSongs(
        String(req.query.q ?? ''),
        60,
        req.query.bundle ? String(req.query.bundle) : undefined,
        req.query.topic ? String(req.query.topic) : undefined,
        skipAsked(req.query.skip) ?? operatorArchive().bundles,
      ),
    ),
  ),
);

/**
 * Songs by meaning (1.25.0-beta.1): «~ спасіння» in «Презентації». `pending`: the songs' vectors are
 * being made — what is found is not all yet.
 */
app.get(
  '/api/songs/meaning',
  wrap(async (req, res) => {
    const found = await library().searchSongsByMeaning(
      String(req.query.q ?? ''),
      req.query.bundle ? String(req.query.bundle) : undefined,
      skipAsked(req.query.skip) ?? operatorArchive().bundles,
    );
    // being made, or about to be (waiting for another job, or a change just now): not all yet
    const coming = songVectors.running() || songsWaiting || songsTimer !== null;
    const model = getServerSettings().semantic.model;
    const counts = songVectors.running()
      ? songVectors.state()
      : model && !rebuild.running()
        ? songsWithVectors(model)
        : null;
    res.json(
      coming && counts && counts.done < counts.total && !found.missing
        ? { ...found, pending: { done: counts.done, total: counts.total } }
        : found,
    );
  }),
);

/** The song bundles in the library, by name, with their song counts (0.10.0). */
app.get(
  '/api/song-bundles',
  wrap(async (_req, res) => res.json(await library().listSongBundles())),
);

/** The bundle files themselves, with the ids an import names its target by (0.10.1). */
app.get(
  '/api/song-bundles/files',
  requireLocal,
  wrap(async (_req, res) =>
    res.json(
      listBundles(bundlesDir(dataDir)).map((b) => ({
        id: b.meta.id,
        name: b.meta.name,
        count: b.count,
        // a .pptx folder keeps it up to date (1.4.0: deleting it lasts only as long as the folder)
        ...(b.meta.source ? { source: b.meta.source } : {}),
        // paired by number with (1.25.0-beta.4)
        ...(b.meta.pair ? { pair: b.meta.pair } : {}),
      })),
    ),
  ),
);

/**
 * A change to the song bundles or the pictures waits while a backup is made, checked or
 * restored, and backup work waits for it — the whole request, its body included (backup.ts
 * startChange): a change meanwhile was half-kept in the copy or lost under the restored state
 * (review of #47). Registered before every route that changes them.
 */
app.use(['/api/song-bundles', '/api/images'], (req, res, next) => {
  // only what may change something waits and holds the backups: a request the routes refuse
  // anyway (403) holds nothing — an unanswered one from the hall held them for minutes
  if (req.method === 'GET' || req.method === 'HEAD' || !isLocalControl(req)) return next();
  let end: (() => void) | null = null;
  let closed = false;
  res.on('close', () => {
    closed = true;
    end?.();
  });
  void startChange().then((done) => {
    if (closed) return done(); // the page went away while it waited
    end = done;
    next();
  });
});

/**
 * Import songs the browser read from .pptx files (0.10.1) into a bundle — an existing one
 * (`target.id`) or a new one (`target.name`) — then bring the library's songs up to date.
 */
app.post(
  '/api/song-bundles/import',
  requireLocalControl,
  express.json({ limit: '64mb' }),
  wrap(async (req, res) => {
    if (rebuilding())
      throw new ApiError(409, N_('Бібліотека саме перебудовується — спробуйте за хвилину'));
    const { target, songs } = parseSongImport(req.body);
    const dir = bundlesDir(dataDir);
    const existing = listBundles(dir);
    if ('id' in target && !existing.some((b) => b.meta.id === target.id)) {
      throw new ApiError(404, N_('Набір не знайдено — відкрийте імпорт ще раз'));
    }
    // the library tells bundles apart by name: a second «ПС» would merge into the first
    if ('name' in target && existing.some((b) => sameBundleName(b.meta.name, target.name))) {
      throw new ApiError(409, N_('Набір «{bundle}» уже є — виберіть його в списку'), {
        bundle: target.name,
      });
    }
    const started = Date.now();
    // what «Скасувати» needs (1.4.0): the bundle as it was, or that the import made it
    const before = 'id' in target ? existing.find((b) => b.meta.id === target.id) : undefined;
    const undo = before ? snapshotBundle(dir, before.file) : null;
    const done = importSongs(dir, target, songs);
    lastImport = undo ?? { file: done.bundle.file, created: true };
    const written = Date.now();
    const library = refreshSongs(dir);
    console.log(
      `[server] songs: import → «${done.bundle.meta.name}»: ${done.added} new, ${done.updated} updated` +
        ` (bundle ${written - started} ms, library ${Date.now() - written} ms)`,
    );
    res.json({
      bundle: { id: done.bundle.meta.id, name: done.bundle.meta.name, count: done.bundle.count },
      added: done.added,
      updated: done.updated,
      library,
    });
  }),
);

// ── Pictures on screen (1.5.0, images.ts): kept in data/images/, served by address ────────

/**
 * A picture from the internet (1.19.0-beta.3, the users' F1017-16): the control window's address — a
 * picture dragged from a web page, a pasted address, «З інтернету…» — fetched here, since a page may not
 * read another site's picture (imageFetch.ts). The bytes go back; the page keeps the picture as a
 * dropped file (POST /api/images). The control window on this machine only.
 */
app.get(
  '/api/images/fetch',
  requireLocalControl,
  wrap(async (req, res) => {
    const got = await fetchImage(String(req.query.url ?? ''));
    if ('refused' in got) {
      if (got.refused === 'address')
        throw new ApiError(400, N_('Це не адреса в інтернеті: потрібна http:// чи https://'));
      if (got.refused === 'type') throw new ApiError(415, N_('За цією адресою не зображення'));
      if (got.refused === 'size') throw new ApiError(413, N_('Зображення завелике — до 40 МБ'));
      throw new ApiError(
        502,
        N_('Не вдалося завантажити зображення — перевірте адресу й інтернет'),
      );
    }
    res.setHeader('Content-Type', got.type);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-VO-Name', encodeURIComponent(got.name));
    res.setHeader('Cache-Control', 'no-store');
    res.end(got.bytes);
  }),
);

/**
 * Free pictures by a search (1.19.0-beta.9, imageSearch.ts): Wikimedia Commons or Openverse, with each
 * one's author and licence — the control window adds the chosen one through /api/images/fetch.
 */
app.get(
  '/api/images/search',
  requireLocalControl,
  wrap(async (req, res) => {
    const source = req.query.source === 'openverse' ? 'openverse' : 'commons';
    const got = await searchImages(String(req.query.q ?? ''), source, Number(req.query.page ?? 1));
    if ('refused' in got) {
      if (got.refused === 'query') throw new ApiError(400, N_('Введіть, що шукати'));
      if (got.refused === 'busy')
        throw new ApiError(
          429,
          N_('Забагато пошуків за раз — спробуйте за хвилину чи в іншому джерелі'),
        );
      throw new ApiError(502, N_('Пошук не відповідає — перевірте інтернет'));
    }
    res.json(got);
  }),
);

/** Quotes from Wikiquote (1.19.0-beta.10, quotes.ts): for «Текст на екран», each with its author. */
app.get(
  '/api/quotes/search',
  requireLocalControl,
  wrap(async (req, res) => {
    const lang = req.query.lang === 'en' ? 'en' : 'uk';
    const got = await searchQuotes(String(req.query.q ?? ''), lang);
    if ('refused' in got) {
      if (got.refused === 'query') throw new ApiError(400, N_('Введіть, що шукати'));
      throw new ApiError(502, N_('Пошук не відповідає — перевірте інтернет'));
    }
    res.json(got);
  }),
);

// the list is the operator's (this machine): a phone gets a picture's address with the slide,
// and the files' names are random ids — not a gallery for the hall to browse (review of #46)
app.get('/api/images', requireLocal, (_req, res) => {
  res.json(listImages(imagesDir(dataDir)).map(imageEntry));
});

/**
 * A picture's file. Read by every page — the output windows, the stage display and the phones
 * (through the waiter) — so not local-only; only names images.ts writes, served as the type its
 * first bytes said, never sniffed by the browser into anything else.
 */
app.get('/api/images/file/:file', (req, res) => {
  const file = String(req.params.file);
  const dir = imagesDir(dataDir);
  if (!isImageFile(file) || !fs.existsSync(path.join(dir, file))) {
    res.status(404).end();
    return;
  }
  const ext = file.slice(file.lastIndexOf('.') + 1) as ImageExt;
  res.setHeader('Content-Type', CONTENT_TYPE[ext]);
  res.setHeader('X-Content-Type-Options', 'nosniff');
  // a picture's file never changes, but it can be deleted: the browser asks again each time
  // (a 304 while it is there), so a deleted one leaves the slide black (review of #46)
  res.setHeader('Cache-Control', 'no-cache');
  res.sendFile(path.join(dir, file));
});

app.post(
  '/api/images',
  requireLocalControl,
  express.json({ limit: '64mb' }),
  wrap(async (req, res) => {
    const started = Date.now();
    const done = addImage(imagesDir(dataDir), req.body ?? {});
    if ('refused' in done) {
      if (done.refused === 'type')
        throw new ApiError(400, N_('Це не зображення PNG, JPEG, WebP чи GIF'));
      if (done.refused === 'size') throw new ApiError(413, N_('Зображення завелике — до 40 МБ'));
      throw new ApiError(400, N_('Не вдалося прочитати зображення'));
    }
    console.log(
      `[server] images: «${done.name}» ${done.w}×${done.h}, ${Math.round(done.size / 1024)} KB (${Date.now() - started} ms)`,
    );
    res.status(201).json(imageEntry(done));
  }),
);

app.delete(
  '/api/images/:id',
  requireLocalControl,
  wrap(async (req, res) => {
    const gone = trashImage(imagesDir(dataDir), String(req.params.id));
    if (!gone) throw new ApiError(404, N_('Зображення не знайдено — відкрийте список ще раз'));
    res.json({ trashed: gone.trashed, name: gone.image.name });
  }),
);

// «Перейменувати» (1.14.0-beta.1, the author's Q16): the app's name of a picture, an album, a video
const nameOf = (body: unknown) => {
  const name = givenName((body as { name?: unknown } | null)?.name);
  if (!name) throw new ApiError(400, N_('Введіть назву'));
  return name;
};

app.patch(
  '/api/images/:id',
  requireLocalControl,
  wrap(async (req, res) => {
    const done = renameImage(imagesDir(dataDir), String(req.params.id), nameOf(req.body));
    if (!done) throw new ApiError(404, N_('Зображення не знайдено — відкрийте список ще раз'));
    res.json(imageEntry(done));
  }),
);

app.post(
  '/api/images/restore',
  requireLocalControl,
  wrap(async (req, res) => {
    const trashed = typeof req.body?.trashed === 'string' ? req.body.trashed : '';
    const back = trashed ? restoreImage(imagesDir(dataDir), trashed) : null;
    if (!back) throw new ApiError(409, N_('Зображення вже не повернути'));
    res.json(imageEntry(back));
  }),
);

// ── Albums (1.8.12, albums.ts): folders of photos on this computer, read where they are ─────

// the albums and the folder picker are the operator's (this machine): a phone gets a photo's
// address with the slide, not the folders of the computer
app.get(
  '/api/albums',
  requireLocal,
  wrap(async (_req, res) => {
    const albums = readAlbums(dataDir);
    const listings = await Promise.all(albums.map((a) => listPhotos(a.path)));
    res.json(albums.map((a, i) => albumEntry(a, listings[i])));
  }),
);

/** The folder picker: the starting points, or a folder's subfolders and its photo count. */
app.get(
  '/api/albums/browse',
  requireLocalControl,
  wrap(async (req, res) => {
    const found = await browse(req.query.path);
    if (!found) throw new ApiError(404, N_('Папку не знайдено'));
    // «Додати відео…» (1.8.12-beta.3): the folder's video files too
    if (req.query.files === 'video' && found.path && !found.denied)
      Object.assign(found, await listVideoFiles(found.path));
    res.json(found);
  }),
);

app.get(
  '/api/albums/:id',
  requireLocal,
  wrap(async (req, res) => {
    const album = readAlbums(dataDir).find((a) => a.id === String(req.params.id));
    if (!album) throw new ApiError(404, N_('Альбом не знайдено — відкрийте список ще раз'));
    const started = performance.now();
    const [listing, copies] = await Promise.all([
      listPhotos(album.path, true),
      smallCopies(dataDir, album.id),
    ]);
    const ms = performance.now() - started;
    if (ms > 200)
      console.log(
        `[server] albums: «${album.name}» ${listing?.photos.length ?? 0} photos, ${Math.round(ms)} ms`,
      );
    res.json(albumEntry(album, listing, true, copies));
  }),
);

/**
 * A photo of an album. Read by every page — the output windows and the phones (through the
 * waiter) — so not local-only, like a picture's file; only names the folder's listing holds,
 * typed by their first bytes. `no-cache`: a photo taken out of the folder goes black.
 */
app.get(
  '/api/albums/:id/file/:name',
  wrap(async (req, res) => {
    const album = readAlbums(dataDir).find((a) => a.id === String(req.params.id));
    const name = String(req.params.name);
    let photo = album ? await photoFile(album.path, name) : null;
    // an HEIC: its view copy (1.14.0-beta.2); none yet — a 404, the control window waits for it
    if (photo?.heic) {
      const view = await viewFile(dataDir, album!, photo, name);
      photo = view ? { ...photo, file: view, type: 'image/jpeg' } : null;
    }
    if (!photo) {
      res.status(404).end();
      return;
    }
    res.setHeader('Content-Type', photo.type);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 'no-cache');
    // the folder may sit under a dot folder: the name was checked above. A file gone or locked
    // since: a plain 404 — Express's own error page would show the hall the path (review)
    res.sendFile(photo.file, { dotfiles: 'allow' }, (err) => {
      if (err && !res.headersSent) res.status(404).end();
    });
  }),
);

/**
 * A photo for the phones (1.8.12-beta.2): its small copy when the control window made one, else
 * the photo itself — LAN-readable like the photo; the same checks.
 */
app.get(
  '/api/albums/:id/small/:name',
  wrap(async (req, res) => {
    const album = readAlbums(dataDir).find((a) => a.id === String(req.params.id));
    const photo = album ? await smallFile(dataDir, album, String(req.params.name)) : null;
    if (!photo) {
      res.status(404).end();
      return;
    }
    res.setHeader('Content-Type', photo.type);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 'no-cache');
    res.sendFile(photo.file, { dotfiles: 'allow' }, (err) => {
      if (err && !res.headersSent) res.status(404).end();
    });
  }),
);

/**
 * An HEIC photo as it is (1.14.0-beta.2), for the control window's worker to convert: this
 * computer only — the hall never gets HEIC.
 */
app.get(
  '/api/albums/:id/raw/:name',
  requireLocal,
  wrap(async (req, res) => {
    const album = readAlbums(dataDir).find((a) => a.id === String(req.params.id));
    const photo = album ? await photoFile(album.path, String(req.params.name)) : null;
    if (!photo?.heic) {
      res.status(404).end();
      return;
    }
    res.setHeader('Content-Type', 'application/octet-stream');
    res.setHeader('Cache-Control', 'no-store');
    res.sendFile(photo.file, { dotfiles: 'allow' }, (err) => {
      if (err && !res.headersSent) res.status(404).end();
    });
  }),
);

/** The view copy of an HEIC photo the control window made (a JPEG ≤ 20 MB, the body itself). */
app.put(
  '/api/albums/:id/view/:name',
  requireLocalControl,
  express.raw({ type: () => true, limit: '20mb' }),
  wrap(async (req, res) => {
    const album = readAlbums(dataDir).find((a) => a.id === String(req.params.id));
    if (!album) throw new ApiError(404, N_('Альбом не знайдено — відкрийте список ще раз'));
    const body = Buffer.isBuffer(req.body) ? req.body : Buffer.alloc(0);
    const version = typeof req.query.v === 'string' ? req.query.v : '';
    const done = await putView(dataDir, album, String(req.params.name), version, body);
    if ('refused' in done) {
      if (done.refused === 'photo') throw new ApiError(404, N_('Фото вже немає в папці'));
      if (done.refused === 'changed')
        throw new ApiError(409, N_('Фото в папці змінилося — відкрийте альбом ще раз'));
      throw new ApiError(400, N_('Копія фото HEIC має бути JPEG до 20 МБ'));
    }
    res.json(done);
  }),
);

/** A small copy the control window drew of a photo (a JPEG of at most 4 MB, the body itself). */
app.put(
  '/api/albums/:id/small/:name',
  requireLocalControl,
  express.raw({ type: () => true, limit: '4mb' }),
  wrap(async (req, res) => {
    const album = readAlbums(dataDir).find((a) => a.id === String(req.params.id));
    if (!album) throw new ApiError(404, N_('Альбом не знайдено — відкрийте список ще раз'));
    const body = Buffer.isBuffer(req.body) ? req.body : Buffer.alloc(0);
    const version = typeof req.query.v === 'string' ? req.query.v : '';
    const done = await putSmall(dataDir, album, String(req.params.name), version, body);
    if ('refused' in done) {
      if (done.refused === 'photo') throw new ApiError(404, N_('Фото вже немає в папці'));
      if (done.refused === 'changed')
        throw new ApiError(409, N_('Фото в папці змінилося — відкрийте альбом ще раз'));
      throw new ApiError(400, N_('Мала копія має бути JPEG до 4 МБ'));
    }
    res.json(done);
  }),
);

app.post(
  '/api/albums',
  requireLocalControl,
  wrap(async (req, res) => {
    const done = await addAlbum(dataDir, req.body ?? {});
    if ('refused' in done) {
      if (done.refused === 'missing') throw new ApiError(404, N_('Папку не знайдено'));
      // Mac check of 1.9.0: the page says where to allow it (web/src/lib/denied.ts)
      if (done.refused === 'denied') throw new ApiError(403, FOLDER_DENIED);
      throw new ApiError(400, N_('Виберіть папку на цьому комп’ютері'));
    }
    res.status(201).json(albumEntry(done, await listPhotos(done.path)));
  }),
);

// a folder dropped on the control window (1.14.0-beta.1, the author's Q14): where it is on disk —
// the browser names it and its files, never its path
app.post(
  '/api/albums/locate',
  requireLocalControl,
  wrap(async (req, res) => {
    const name = typeof req.body?.name === 'string' ? req.body.name : '';
    const files = seenFiles(req.body?.files);
    if (!name || /[\\/]/.test(name) || !files || files.length === 0)
      throw new ApiError(400, N_('Не вдалося прочитати перетягнуту папку'));
    const near = readAlbums(dataDir).map((a) => path.dirname(a.path));
    const started = Date.now();
    const done = await locateFolder(name, files, usualRoots(undefined, near));
    const cut = done.complete ? '' : ', the time ran out';
    console.log(
      `[server] albums: «${name}» found ${done.found.length}${cut} (${Date.now() - started} ms)`,
    );
    res.json(done);
  }),
);

app.patch(
  '/api/albums/:id',
  requireLocalControl,
  wrap(async (req, res) => {
    const done = renameAlbum(dataDir, String(req.params.id), nameOf(req.body));
    if (!done) throw new ApiError(404, N_('Альбом не знайдено — відкрийте список ще раз'));
    res.json({ id: done.id, name: done.name });
  }),
);

app.delete(
  '/api/albums/:id',
  requireLocalControl,
  wrap(async (req, res) => {
    const gone = removeAlbum(dataDir, String(req.params.id));
    if (!gone) throw new ApiError(404, N_('Альбом не знайдено — відкрийте список ще раз'));
    await dropSmalls(dataDir, gone.id);
    res.json({ name: gone.name });
  }),
);

// ── Video (1.8.12-beta.3, videos.ts): files on this computer, read where they are ─────────────

app.get(
  '/api/videos',
  requireLocal,
  wrap(async (_req, res) => {
    res.json(await Promise.all(readVideos(dataDir).map((v) => videoEntry(dataDir, v))));
  }),
);

/**
 * A video's file — for this machine only: «Показ», «Сцена» and the control window's sound and
 * previews run here; the hall gets a poster or words (the phones never load the video).
 */
app.get(
  '/api/videos/:id/file',
  requireLocal,
  wrap(async (req, res) => {
    const video = readVideos(dataDir).find((v) => v.id === String(req.params.id));
    const file = video ? await videoFile(video.path) : null;
    if (!file) {
      res.status(404).end();
      return;
    }
    res.setHeader('Content-Type', file.type);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 'no-cache');
    res.sendFile(file.file, { dotfiles: 'allow', acceptRanges: true }, (err) => {
      if (err && !res.headersSent) res.status(404).end();
    });
  }),
);

/** A frame of the video for the phones (LAN-readable), when the control window drew one. */
app.get(
  '/api/videos/:id/poster',
  wrap(async (req, res) => {
    const video = readVideos(dataDir).find((v) => v.id === String(req.params.id));
    const file = video ? await posterFile(dataDir, video) : null;
    if (!file) {
      res.status(404).end();
      return;
    }
    res.setHeader('Content-Type', 'image/jpeg');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 'no-cache');
    res.sendFile(file, { dotfiles: 'allow' }, (err) => {
      if (err && !res.headersSent) res.status(404).end();
    });
  }),
);

app.put(
  '/api/videos/:id/poster',
  requireLocalControl,
  express.raw({ type: () => true, limit: '4mb' }),
  wrap(async (req, res) => {
    const video = readVideos(dataDir).find((v) => v.id === String(req.params.id));
    if (!video) throw new ApiError(404, N_('Відео не знайдено — відкрийте список ще раз'));
    const body = Buffer.isBuffer(req.body) ? req.body : Buffer.alloc(0);
    const version = typeof req.query.v === 'string' ? req.query.v : '';
    const done = await putPoster(dataDir, video, version, body);
    if ('refused' in done) {
      if (done.refused === 'video') throw new ApiError(404, N_('Файлу відео вже немає'));
      if (done.refused === 'changed')
        throw new ApiError(409, N_('Файл відео змінився — відкрийте список ще раз'));
      throw new ApiError(400, N_('Мала копія має бути JPEG до 4 МБ'));
    }
    res.json(done);
  }),
);

app.post(
  '/api/videos',
  requireLocalControl,
  wrap(async (req, res) => {
    const done = await addVideo(dataDir, req.body ?? {});
    if ('refused' in done) {
      if (done.refused === 'missing') throw new ApiError(404, N_('Файл не знайдено'));
      if (done.refused === 'denied') throw new ApiError(403, FILE_DENIED);
      if (done.refused === 'type')
        throw new ApiError(400, N_('Це не відео MP4, MOV, WebM чи MKV, яке відтворює браузер'));
      throw new ApiError(400, N_('Виберіть файл на цьому комп’ютері'));
    }
    res.status(201).json(await videoEntry(dataDir, done));
  }),
);

/**
 * A YouTube video (1.19.0-beta.6, the users' F1017-06): its address — the server checks YouTube lets
 * it be shown in another app and takes its title (youtube.ts, oEmbed); the length comes from the
 * control window, which read it from YouTube's player.
 */
app.post(
  '/api/videos/youtube',
  requireLocalControl,
  wrap(async (req, res) => {
    const body = (req.body ?? {}) as { url?: unknown; duration?: unknown };
    const id = typeof body.url === 'string' ? youtubeIdOf(body.url) : null;
    if (!id) throw new ApiError(400, N_('Це не адреса відео YouTube'));
    const known = readVideos(dataDir).find((v) => v.youtube === id);
    if (known) {
      res.json(await videoEntry(dataDir, known));
      return;
    }
    const got = await youtubeTitle(id);
    if ('refused' in got) {
      if (got.refused === 'embed')
        throw new ApiError(
          403,
          N_('Власник цього відео не дозволяє показувати його в інших застосунках'),
        );
      if (got.refused === 'missing')
        throw new ApiError(404, N_('Такого відео на YouTube немає, або воно приватне'));
      throw new ApiError(502, N_('Не вдалося дістатися YouTube — перевірте інтернет'));
    }
    const video = addYouTube(dataDir, { youtube: id, name: got.title, duration: body.duration });
    res.status(201).json(await videoEntry(dataDir, video));
  }),
);

/**
 * «Відео за посиланням» (1.19.0-beta.8, videoDownload.ts): a direct link to a video file, downloaded
 * once into data/downloads/ — its progress, and «Зупинити»
 */
const videoDownloads = createVideoDownloads(dataDir);
app.post(
  '/api/videos/download',
  requireLocalControl,
  wrap(async (req, res) => {
    const url = (req.body as { url?: unknown } | undefined)?.url;
    const job = videoDownloads.start(typeof url === 'string' ? url : '');
    if ('refused' in job) {
      if (job.refused === 'youtube')
        throw new ApiError(400, N_('Це відео YouTube — додайте його кнопкою «З YouTube…»'));
      if (job.refused === 'telegram')
        throw new ApiError(
          400,
          N_(
            'Відео з Telegram за посиланням не завантажити: збережіть його в Telegram і перетягніть файл у вікно',
          ),
        );
      throw new ApiError(400, N_('Це не адреса в інтернеті: потрібна http:// чи https://'));
    }
    res.status(202).json(job);
  }),
);
app.get('/api/videos/download/:id', requireLocalControl, (req, res) => {
  const job = videoDownloads.get(String(req.params.id));
  if (!job) {
    res.status(404).json({ error: N_('Завантаження не знайдено') });
    return;
  }
  res.json(job);
});
app.delete('/api/videos/download/:id', requireLocalControl, (req, res) => {
  const job = videoDownloads.stop(String(req.params.id));
  if (!job) {
    res.status(404).json({ error: N_('Завантаження не знайдено') });
    return;
  }
  res.json(job);
});

// a YouTube video's length, read by a player that is seen (1.19.0-beta.7)
app.put(
  '/api/videos/:id/duration',
  requireLocalControl,
  wrap(async (req, res) => {
    const done = setYouTubeLength(dataDir, String(req.params.id), req.body?.duration);
    if (!done) throw new ApiError(404, N_('Відео не знайдено'));
    res.json(await videoEntry(dataDir, done));
  }),
);

// a video dropped on the control window (1.14.0-beta.1): where the file is on disk
app.post(
  '/api/videos/locate',
  requireLocalControl,
  wrap(async (req, res) => {
    const file = seenFiles([req.body])?.[0];
    if (!file) throw new ApiError(400, N_('Не вдалося прочитати перетягнутий файл'));
    const near = readVideos(dataDir)
      .filter((v) => !v.youtube)
      .map((v) => path.dirname(v.path));
    const started = Date.now();
    const done = await locateFile(file, usualRoots(undefined, near));
    const cut = done.complete ? '' : ', the time ran out';
    console.log(
      `[server] videos: «${file.name}» found ${done.found.length}${cut} (${Date.now() - started} ms)`,
    );
    res.json(done);
  }),
);

app.patch(
  '/api/videos/:id',
  requireLocalControl,
  wrap(async (req, res) => {
    const done = renameVideo(dataDir, String(req.params.id), nameOf(req.body));
    if (!done) throw new ApiError(404, N_('Відео не знайдено — відкрийте список ще раз'));
    res.json({ id: done.id, name: done.name });
  }),
);

app.delete(
  '/api/videos/:id',
  requireLocalControl,
  wrap(async (req, res) => {
    const gone = await removeVideo(dataDir, String(req.params.id));
    if (!gone) throw new ApiError(404, N_('Відео не знайдено — відкрийте список ще раз'));
    res.json({ name: gone.name });
  }),
);

// ── «Резервна копія» (1.5.0, backup.ts): one .zip of the operator's own things ───────────

/** The downloads being sent (their files go once sent; one a crash left goes at the next). */
const DOWNLOAD = /^download-\d+-\d+\.zip(?:\.\d+\.tmp)?$/;
/** A download file older than this is one nobody sends any more (another save may be packing). */
const DOWNLOAD_STALE_MS = 10 * 60 * 1000;

/**
 * The operator's backup — local control only: it holds their programs, songs, pictures.
 * `?pictures=0` (1.12.0-beta.4): without the pictures — what «Зберегти без зображень» asks for when
 * they'd pass 1 GB. Streamed (1.12.0-beta.4): the .zip is written to data/backups/ one file at a
 * time and sent from there — the in-memory one held the whole backup (1084 MB for 500 MB of
 * pictures, measured for beta.3).
 */
app.get(
  '/api/backup',
  requireLocalControl,
  wrap(async (req, res) => {
    const started = Date.now();
    const now = new Date();
    const pictures = req.query.pictures !== '0';
    // the window may go while the copy is packed (a reload): then the file goes, nothing is sent
    // (review of 1.12.0-beta.4 — a listener added after the packing never heard it)
    let gone = false;
    res.once('close', () => {
      gone = true;
    });
    const dir = backupsDir(dataDir);
    await fsp.mkdir(dir, { recursive: true });
    // what an earlier download left (the app stopped while it was sent) — by age: another save
    // may be packing its own right now
    for (const name of await fsp.readdir(dir).catch(() => [] as string[])) {
      if (!DOWNLOAD.test(name)) continue;
      const file = path.join(dir, name);
      const stale = await fsp.stat(file).then(
        (st) => Date.now() - st.mtimeMs > DOWNLOAD_STALE_MS,
        () => false,
      );
      if (stale) await fsp.rm(file, { force: true }).catch(() => {});
    }
    const file = path.join(dir, `download-${process.pid}-${now.getTime()}.zip`);
    let size: number;
    try {
      // one that could never be restored is not made (review of #47); not while the builder
      // rewrites the songs it holds — a rebuild runs in the background since 1.12.4 (review)
      size = await oneAtATime(async () => {
        notDuringRebuild();
        return zipToFile(
          file,
          await backupEntries(dataDir, appVersion, now, { pictures }),
          now,
          compressed,
        );
      });
    } catch (e) {
      await fsp.rm(file, { force: true }).catch(() => {});
      // a full disk said in words: the copy is packed under data/ before it is sent
      const code = (e as NodeJS.ErrnoException).code;
      if (code === 'ENOSPC' || code === 'EDQUOT')
        throw new ApiError(
          507,
          N_(
            'На диску з застосунком не вистачає місця для копії. Звільніть місце й спробуйте ще раз.',
          ),
        );
      throw backupRefusal(e);
    }
    if (gone) {
      await fsp.rm(file, { force: true }).catch(() => {});
      return;
    }
    console.log(
      `[server] backup: ${Math.round(size / 1024)} KB in ${Date.now() - started} ms${pictures ? '' : ' (without the pictures)'}`,
    );
    res.setHeader('Content-Type', 'application/zip');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${backupName(now).replace(/\.zip$/, pictures ? '.zip' : '-no-pictures.zip')}"`,
    );
    res.setHeader('Content-Length', size);
    // not res.send: it hashes the whole body for an ETag (review of #47); the file goes once
    // sent or abandoned
    const stream = fs.createReadStream(file);
    const drop = () => void fsp.rm(file, { force: true }).catch(() => {});
    res.once('close', () => {
      stream.destroy();
      drop();
    });
    stream.on('error', () => res.destroy());
    stream.pipe(res);
  }),
);

/**
 * A restore or its undo that failed — a file held by another program: what moved went back
 * (backup.ts, all or nothing), said in words (review of #47).
 */
const movesFailed = (e: unknown, key: string) => {
  if (e instanceof BackupError || e instanceof ApiError) return e;
  const { code, path: file, message } = e as NodeJS.ErrnoException;
  // «EBUSY: ПС.vosongs», not two full paths
  return new ApiError(500, key, {
    error: code && file ? `${code}: ${path.basename(file)}` : message,
  });
};

/**
 * A restore or its undo has put its state in place (backup.ts calls it before its cleanup): the
 * import's «Скасувати» no longer reaches across it — it would overwrite or delete a restored
 * bundle; every control window takes the restored settings at once — one still open would else
 * send its old ones back with its next change; and the library's songs follow, in the same
 * turn, so a window that asks for them gets the restored ones (review of #47).
 */
const restored = (cleared = false) => {
  lastImport = null;
  notifyUiStateRestored(cleared);
  refreshSongs(bundlesDir(dataDir));
};

/**
 * One step after an import or its undo, on its own: the pairings' steps run before the songs'
 * refresh, and a failure in one never skips another — the first is kept for the answer (review
 * of 1.12.0-beta.2: a refresh that threw left the carried phones without a pairing).
 */
const step = (failures: unknown[], work: () => void) => {
  try {
    work();
  } catch (e) {
    failures.push(e);
    console.warn(`[server] copies: ${(e as Error).message}`);
  }
};

/** A backup refused in words: too big, or not one of this app / damaged (review of #47). */
const backupRefusal = (e: unknown) =>
  !(e instanceof BackupError)
    ? e
    : e.message === 'too big'
      ? new ApiError(
          413,
          N_('Копія завелика: понад 1 ГБ. Приберіть частину зображень і збережіть ще раз.'),
        )
      : new ApiError(400, N_('Це не резервна копія VerseOrchestrator або файл пошкоджено'));

/** A file to restore: read and kept, and what it holds said back — nothing changes yet. */
app.post(
  '/api/backup/check',
  requireLocalControl,
  // a backup is at most 1 GB of files (backup.ts), its zip a little more
  express.raw({ type: () => true, limit: MAX_BACKUP_BYTES + 16 * 1024 * 1024 }),
  wrap(async (req, res) => {
    const buf = Buffer.isBuffer(req.body) ? req.body : Buffer.alloc(0);
    try {
      const summary = await oneAtATime(async () => {
        const { summary } = await readBackup(buf);
        return { ...summary, id: await keepPending(dataDir, buf) };
      });
      res.json(summary);
    } catch (e) {
      throw backupRefusal(e);
    }
  }),
);

/** Restore the checked file; the state it replaces is kept for «Повернути як було». */
app.post(
  '/api/backup/restore',
  requireLocalControl,
  wrap(async (req, res) => {
    notDuringRebuild();
    const started = Date.now();
    // the file the page's card shows (review of #47)
    const id = typeof req.body?.id === 'string' ? req.body.id : '';
    // the parts chosen (1.12.0-beta.4); none sent: all of them (an older page)
    const raw = req.body?.parts as Partial<Record<keyof RestoreParts, unknown>> | undefined;
    const parts: RestoreParts | undefined = raw
      ? {
          look: raw.look === true,
          programs: raw.programs === true,
          songs: raw.songs === true,
          pictures: raw.pictures === true,
          start: raw.start === true,
        }
      : undefined;
    if (parts && !Object.values(parts).some(Boolean))
      throw new ApiError(400, N_('Позначте, що відновити'));
    const nothing = (e: unknown) =>
      e instanceof BackupError && e.message === 'nothing'
        ? new ApiError(409, N_('Відновлювати нічого: у копії немає того, що позначено.'))
        : e;
    let summary;
    try {
      summary = await oneAtATime(async () => {
        notDuringRebuild(); // one may have started while this waited
        return restorePending(dataDir, appVersion, new Date(), { id, applied: restored, parts });
      });
    } catch (e) {
      throw backupRefusal(
        movesFailed(
          nothing(e),
          N_(
            'Не вдалося відновити: {error}. Закрийте програми, що тримають файли в data/, і спробуйте ще раз.',
          ),
        ),
      );
    }
    if (!summary) throw new ApiError(409, N_('Спершу виберіть файл копії ще раз'));
    console.log(
      `[server] backup: restored the one from ${summary.created} (${Date.now() - started} ms)`,
    );
    res.json(summary);
  }),
);

/** The automatic backups (1.12.0-beta.3), newest first. */
app.get(
  '/api/backup/auto',
  requireLocalControl,
  wrap(async (_req, res) => {
    res.json({ backups: await listAutoBackups(dataDir) });
  }),
);

/** An automatic backup to restore: read and kept as the pending one, what it holds said back. */
app.post(
  '/api/backup/auto/check',
  requireLocalControl,
  wrap(async (req, res) => {
    const buf = await readAutoBackup(dataDir, req.body?.name);
    if (!buf) throw new ApiError(404, N_('Цієї копії вже немає'));
    try {
      const summary = await oneAtATime(async () => {
        const { summary } = await readBackup(buf);
        return { ...summary, id: await keepPending(dataDir, buf) };
      });
      res.json(summary);
    } catch (e) {
      throw backupRefusal(e);
    }
  }),
);

app.get('/api/backup/state', requireLocal, (_req, res) => {
  res.json({ lastRestore: lastRestore(dataDir) });
});

app.post(
  '/api/backup/undo',
  requireLocalControl,
  wrap(async (_req, res) => {
    notDuringRebuild();
    let undone: Undone | null;
    try {
      undone = await oneAtATime(async () => {
        notDuringRebuild();
        return undoRestore(dataDir, new Date(), ({ pairings, uiCleared }) => {
          const failures: unknown[] = [];
          // an import's way back (1.12.0-beta.2): the pairings it added go — their phones lose
          // control now —, a phone paired since stays; the persistence it turned on goes back
          step(failures, () => {
            for (const id of dropPairings(pairings)) dropRemote(id);
          });
          step(failures, () => setRemotePersistence(getServerSettings().remotes.persist));
          step(failures, () => restored(uiCleared));
        });
      });
    } catch (e) {
      throw backupRefusal(
        movesFailed(
          e,
          N_(
            'Не вдалося повернути: {error}. Закрийте програми, що тримають файли в data/, і спробуйте ще раз.',
          ),
        ),
      );
    }
    if (!undone) throw new ApiError(409, N_('Повертати вже нічого'));
    console.log('[server] backup: back to the state before the last restore');
    // the copy had no UI state before: the page drops its own (BackupSection)
    res.json({ ok: true, uiCleared: undone.uiCleared });
  }),
);

// ── «Перенести з іншої копії…» (1.12.0-beta.2, otherCopy.ts) ──────────────────────────────

/** A folder that doesn't answer in this long (a sleeping share) is reported, not waited for. */
const COPY_WAIT_MS = 8000;
const inTime = <T>(work: Promise<T>): Promise<T> =>
  Promise.race([
    work,
    new Promise<T>((_, fail) =>
      setTimeout(
        () =>
          fail(new ApiError(504, N_('Папка не відповідає. Перевірте диск і спробуйте ще раз.'))),
        COPY_WAIT_MS,
      ).unref(),
    ),
  ]);

/** The other copies of this computer: the one that runs on the port, the ones beside this one. */
app.get(
  '/api/copies',
  requireLocalControl,
  wrap(async (_req, res) => {
    const copies = await inTime(
      findCopies({
        root: repoRoot,
        dataDir,
        port: getServerSettings().standby.port,
        app: appVersion,
      }),
    );
    res.json({ copies });
  }),
);

/** A folder the operator named: its copy, or why not. */
const copyAt = async (raw: unknown) => {
  const found = typeof raw === 'string' && raw.trim() ? await resolveCopy(raw.trim()) : null;
  if (!found)
    throw new ApiError(
      404,
      N_('Тут немає даних VerseOrchestrator. Виберіть папку копії — ту, де лежать app і data.'),
    );
  if (sameFolder(found.dataDir, dataDir))
    throw new ApiError(400, N_('Це папка цієї копії. Виберіть іншу.'));
  return found;
};

app.get(
  '/api/copies/describe',
  requireLocalControl,
  wrap(async (req, res) => {
    res.json(await inTime(copyAt(req.query.path).then((c) => describeCopy(c, appVersion))));
  }),
);

app.post(
  '/api/copies/import',
  requireLocalControl,
  wrap(async (req, res) => {
    notDuringRebuild();
    const from = await inTime(copyAt(req.body?.path));
    const parts = {
      things: req.body?.things === true,
      launch: req.body?.launch === true,
      pairings: req.body?.pairings === true,
    };
    if (!parts.things && !parts.launch && !parts.pairings)
      throw new ApiError(400, N_('Позначте, що перенести'));
    const started = Date.now();
    const failures: unknown[] = [];
    let done;
    try {
      done = await oneAtATime(async () => {
        notDuringRebuild();
        return importCopy(dataDir, from, parts, appVersion, new Date(), (pairings) => {
          // carried pairings are kept across restarts (the settings say so by now), then added
          step(failures, () => setRemotePersistence(getServerSettings().remotes.persist));
          step(failures, () => adoptPairings(pairings));
          step(failures, () => restored());
        });
      });
    } catch (e) {
      // the other copy's UI state or pictures' index can't be read: said as that, not as a backup
      if (e instanceof BackupError)
        throw new ApiError(
          400,
          N_(
            'У тій копії пошкоджено файл налаштувань вигляду чи список зображень — їх не перенести.',
          ),
        );
      throw backupRefusal(
        movesFailed(
          e,
          N_(
            'Не вдалося перенести: {error}. Закрийте програми, що тримають файли в data/, і спробуйте ще раз.',
          ),
        ),
      );
    }
    // nothing changed: the last restore's way back stays (review of 1.12.0-beta.2)
    if (done?.nothing)
      throw new ApiError(409, N_('Переносити нічого: те, що позначено, тут уже є.'));
    console.log(
      `[server] copies: carried over from ${from.dataDir} (${Object.entries(parts)
        .filter(([, on]) => on)
        .map(([k]) => k)
        .join(', ')}; ${Date.now() - started} ms)`,
    );
    // the carry-over stands; a step after it that failed (the pairings' file held) is said
    res.json(
      failures.length
        ? { ok: true, warning: (failures[0] as Error).message || String(failures[0]) }
        : { ok: true },
    );
  }),
);

// ── Managing bundles (1.4.0): rename, delete with «Скасувати», undo the last import ─────

/** The last import, for its «Скасувати» (in memory: the undo is for right after it). */
let lastImport: ImportUndo | null = null;

/** The library's songs from the bundles again, after a bundle changed. */
function refreshSongs(dir: string): number | null {
  if (!fs.existsSync(libraryPath)) return null;
  const n = refreshLibrarySongs(libraryPath, dir);
  closeDb(); // the next read sees the new songs
  songVectorsSoon(); // the changed songs by meaning too (1.25.0-beta.1)
  dataWatch.rebase(); // written by the app itself
  return n;
}

/**
 * Data put in by hand while the app runs (1.27.0-beta.1, F1205-09: a data pack copied over the folder): a new
 * library is opened anew, new bundles read into it, and the windows read everything again.
 */
const dataWatch = watchData({
  libraryPath,
  songsDir: bundlesDir(dataDir),
  busy: () => rebuilding(),
  onLibrary: () => {
    console.log('[server] the library file changed: opened anew');
    closeDb();
    songVectorsSoon(2000);
  },
  onSongs: () => {
    syncSongsAtStart({ dataDir, repoRoot, libraryPath, log: (m) => console.log(`[server] ${m}`) });
    closeDb();
    songVectorsSoon(2000);
    notifyLibraryChanged();
  },
});

const notDuringRebuild = () => {
  if (rebuilding())
    throw new ApiError(409, N_('Бібліотека саме перебудовується — спробуйте за хвилину'));
};

app.put(
  '/api/song-bundles/:id',
  requireLocalControl,
  wrap(async (req, res) => {
    notDuringRebuild();
    const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
    if (!name || name.length > 100)
      throw new ApiError(400, N_('Назва набору — від 1 до 100 символів'));
    const dir = bundlesDir(dataDir);
    const id = String(req.params.id);
    if (listBundles(dir).some((b) => b.meta.id !== id && sameBundleName(b.meta.name, name)))
      throw new ApiError(409, N_('Набір «{bundle}» уже є — виберіть іншу назву'), { bundle: name });
    const b = renameBundle(dir, id, name);
    if (!b) throw new ApiError(404, N_('Набір не знайдено — відкрийте список ще раз'));
    lastImport = null; // the undo of an import doesn't reach across a rename
    refreshSongs(dir);
    console.log(`[server] songs: bundle renamed → «${b.meta.name}»`);
    res.json({ id: b.meta.id, name: b.meta.name, count: b.count });
  }),
);

app.delete(
  '/api/song-bundles/:id',
  requireLocalControl,
  wrap(async (req, res) => {
    notDuringRebuild();
    const dir = bundlesDir(dataDir);
    const gone = trashBundle(dir, String(req.params.id));
    if (!gone) throw new ApiError(404, N_('Набір не знайдено — відкрийте список ще раз'));
    lastImport = null; // nor across a delete
    refreshSongs(dir);
    console.log(`[server] songs: bundle «${gone.bundle.meta.name}» deleted (kept for undo)`);
    res.json({
      trashed: gone.trashed,
      name: gone.bundle.meta.name,
      ...(gone.bundle.meta.source ? { source: gone.bundle.meta.source } : {}),
    });
  }),
);

app.post(
  '/api/song-bundles/restore',
  requireLocalControl,
  wrap(async (req, res) => {
    notDuringRebuild();
    const dir = bundlesDir(dataDir);
    const trashed = typeof req.body?.trashed === 'string' ? req.body.trashed : '';
    const b = trashed ? restoreBundle(dir, trashed) : null;
    if (!b) throw new ApiError(409, N_('Набір уже не повернути'));
    lastImport = null;
    refreshSongs(dir);
    res.json({ id: b.meta.id, name: b.meta.name, count: b.count });
  }),
);

app.post(
  '/api/song-bundles/import/undo',
  requireLocalControl,
  wrap(async (_req, res) => {
    notDuringRebuild();
    const dir = bundlesDir(dataDir);
    const u = lastImport;
    lastImport = null;
    if (!u || !undoImport(dir, u)) throw new ApiError(409, N_('Імпорт уже не скасувати'));
    refreshSongs(dir);
    console.log('[server] songs: the last import undone');
    res.json({ ok: true });
  }),
);

/**
 * Pair a bundle with another by number (1.25.0-beta.4: ПС ↔ «Псалмы Сиона»), or unpair it
 * (`with` null): a song then offers its counterpart «Іншою мовою».
 */
app.put(
  '/api/song-bundles/:id/pair',
  requireLocalControl,
  wrap(async (req, res) => {
    notDuringRebuild();
    const other = (req.body as { with?: unknown })?.with;
    if (other !== null && typeof other !== 'string')
      throw new ApiError(400, N_('Виберіть набір для пари'));
    const dir = bundlesDir(dataDir);
    if (!pairBundles(dir, String(req.params.id), other))
      throw new ApiError(404, N_('Набір не знайдено — відкрийте список ще раз'));
    refreshSongs(dir);
    res.json({ ok: true });
  }),
);

// ── Topics (1.25.0-beta.2, songTopics.ts): «Розкласти за темами» ──────────────────────────────

/** A topic list as the control window sends it: names 1–60, words ≤ 300, at most 60 topics, no two alike. */
function parseTopicList(body: unknown): { name: string; about: string; was?: string }[] {
  const list = (body as { list?: unknown })?.list;
  if (!Array.isArray(list) || list.length > 60) throw new ApiError(400, N_('Тем може бути до 60'));
  const seen = new Set<string>();
  return list.map((t) => {
    const name = topicName(String((t as { name?: unknown })?.name ?? ''));
    const about = String((t as { about?: unknown })?.about ?? '').slice(0, 300);
    const was = (t as { was?: unknown })?.was;
    if (!name) throw new ApiError(400, N_('Введіть назву теми'));
    if (seen.has(name.toLocaleLowerCase('uk')))
      throw new ApiError(409, N_('Тема «{topic}» уже є в списку'), { topic: name });
    seen.add(name.toLocaleLowerCase('uk'));
    return { name, about, ...(typeof was === 'string' && was ? { was } : {}) };
  });
}

/** The bundle being sorted now (the «Фонова робота» ring shows it), or null. */
let sortingTopics: string | null = null;

/** A bundle's topics: its list, how many of its songs hold each, and how many songs it has. */
app.get(
  '/api/song-bundles/:id/topics',
  requireLocal,
  wrap(async (req, res) => {
    const bt = bundleTopics(bundlesDir(dataDir), String(req.params.id));
    if (!bt) throw new ApiError(404, N_('Набір не знайдено — відкрийте список ще раз'));
    const keys = new Set(bt.keys);
    const counts: Record<string, number> = {};
    const shown = new Map<string, Set<string>>();
    for (const m of bt.topics.marks) {
      if (!keys.has(m.key)) continue;
      const set = shown.get(m.topic) ?? new Set<string>();
      if (m.by === 'off') set.delete(m.key);
      else set.add(m.key);
      shown.set(m.topic, set);
    }
    for (const t of bt.topics.list) counts[t.name] = shown.get(t.name)?.size ?? 0;
    res.json({
      name: bt.meta.name,
      list: bt.topics.list,
      counts,
      songs: bt.keys.length,
      sorted: new Set(
        bt.topics.marks.filter((m) => m.by !== 'off' && keys.has(m.key)).map((m) => m.key),
      ).size,
    });
  }),
);

/** The operator's list of topics for a bundle (renames keep their songs). */
app.put(
  '/api/song-bundles/:id/topics',
  requireLocalControl,
  wrap(async (req, res) => {
    notDuringRebuild();
    const list = parseTopicList(req.body);
    const dir = bundlesDir(dataDir);
    if (!saveTopicList(dir, String(req.params.id), list))
      throw new ApiError(404, N_('Набір не знайдено — відкрийте список ще раз'));
    refreshSongs(dir);
    res.json({ ok: true });
  }),
);

/** «Розкласти»: the model puts the bundle's songs under its topics (`own`: under topics of its own). */
app.post(
  '/api/song-bundles/:id/topics/sort',
  requireLocalControl,
  wrap(async (req, res) => {
    notDuringRebuild();
    const model = getServerSettings().semantic.model;
    if (!model || !modelInstalled(dataDir, model))
      throw new ApiError(
        409,
        N_(
          'Спершу виберіть і завантажте модель у «Налаштування вигляду → Дані → Пошук за змістом»',
        ),
      );
    if (sortingTopics) throw new ApiError(409, N_('Модель уже розкладає набір — зачекайте'));
    const dir = bundlesDir(dataDir);
    const id = String(req.params.id);
    sortingTopics = bundleTopics(dir, id)?.meta.name ?? id;
    notifySemantic({});
    try {
      const out = await sortBundleTopics({
        dataDir,
        libraryPath,
        dir,
        bundleId: id,
        own: req.body?.own === true,
        model,
        embed: async (text) => {
          const got = await queryEmbedder.embed(text);
          return got?.model === model ? got.vec : null;
        },
      });
      if (!out.ok) {
        if (out.missing === 'bundle')
          throw new ApiError(404, N_('Набір не знайдено — відкрийте список ще раз'));
        if (out.missing === 'model')
          throw new ApiError(409, N_('Модель зараз недоступна — спробуйте за хвилину'));
        songVectorsSoon(500);
        throw new ApiError(
          409,
          N_('Спершу мають обчислитися вектори презентацій: {done} з {total}'),
          { done: String(out.done ?? 0), total: String(out.total ?? 0) },
        );
      }
      refreshSongs(dir);
      console.log(
        `[server] songs: «${sortingTopics}» sorted by ${req.body?.own === true ? 'its own' : 'the list of'} topics: ` +
          `${out.sorted} of ${out.songs} songs under ${out.topics} topics (${out.ms} ms)`,
      );
      res.json(out);
    } finally {
      sortingTopics = null;
      notifySemantic({});
    }
  }),
);

/** The operator's topics of one song (those added are theirs, those taken off stay off for the model). */
app.put(
  '/api/song-bundles/song/:songId/topics',
  requireLocalControl,
  wrap(async (req, res) => {
    notDuringRebuild();
    const raw = (req.body as { topics?: unknown })?.topics;
    if (!Array.isArray(raw) || raw.length > 20) throw new ApiError(400, N_('Тем може бути до 20'));
    const topics = [...new Set(raw.map((t) => topicName(String(t))).filter(Boolean))];
    const dir = bundlesDir(dataDir);
    const done = saveSongTopics(dir, asInt(req.params.songId, 'song id'), topics);
    if (!done) throw new ApiError(404, 'Song not found');
    refreshSongs(dir);
    res.json({ topics });
  }),
);

/** The topics the songs hold (of one bundle, or all), with how many songs each. */
app.get(
  '/api/songs/topics',
  wrap(async (req, res) =>
    res.json(
      await library().listSongTopics(req.query.bundle ? String(req.query.bundle) : undefined),
    ),
  ),
);

app.get(
  '/api/songs/:id',
  wrap(async (req, res) => {
    const song = await library().getSong(asInt(req.params.id, 'song id'));
    if (!song) throw new ApiError(404, 'Song not found');
    res.json(song);
  }),
);

app.get(
  '/api/dictionaries',
  wrap(async (_req, res) => res.json(await library().listDictionaries())),
);

app.get(
  '/api/strong/:num',
  wrap(async (req, res) => {
    const book = req.query.book != null ? Number(req.query.book) : undefined;
    res.json(
      await library().lookupStrong(
        String(req.params.num),
        Number.isFinite(book) ? book : undefined,
      ),
    );
  }),
);

// a grammar code explained (1.16.0-beta.2)
app.get(
  '/api/morphology/:code',
  wrap(async (req, res) => res.json(await library().decodeMorphology(String(req.params.code)))),
);

app.get(
  '/api/strong/:num/refs',
  wrap(async (req, res) => {
    const translation = req.query.translation != null ? Number(req.query.translation) : undefined;
    const limit = req.query.limit != null ? Number(req.query.limit) : undefined;
    res.json(
      await library().strongRefs(String(req.params.num), {
        translationId:
          translation != null && Number.isInteger(translation) && translation > 0
            ? translation
            : undefined,
        limit: limit != null && Number.isFinite(limit) ? limit : undefined,
      }),
    );
  }),
);

app.get(
  '/api/dict',
  wrap(async (req, res) => {
    const q = String(req.query.q ?? '').trim();
    res.json(q ? await library().lookupWord(q) : []);
  }),
);

// a chapter's cross-references in one read (1.23.0-beta.6, F1114-15) — before the per-verse route
app.get(
  '/api/crossrefs/chapter',
  wrap(async (req, res) =>
    res.json(
      await library().getChapterCrossrefs(
        asInt(req.query.book, 'book'),
        asInt(req.query.chapter, 'chapter'),
      ),
    ),
  ),
);

app.get(
  '/api/crossrefs',
  wrap(async (req, res) =>
    res.json(
      await library().getCrossrefs(
        asInt(req.query.book, 'book'),
        asInt(req.query.chapter, 'chapter'),
        asInt(req.query.verse, 'verse'),
      ),
    ),
  ),
);

app.get(
  '/api/commentary',
  wrap(async (req, res) =>
    res.json(
      await library().getCommentary(
        asInt(req.query.book, 'book'),
        asInt(req.query.chapter, 'chapter'),
        asInt(req.query.verse, 'verse'),
      ),
    ),
  ),
);

app.get(
  '/api/search',
  wrap(async (req, res) => {
    const q = String(req.query.q ?? '').trim();
    if (!q) {
      res.json({ kind: 'empty', results: [] });
      return;
    }
    // Note: Number('') === 0, so empty entries must be dropped BEFORE Number()
    // or an empty `translations=` would become [0] and match no rows.
    const translations = String(req.query.translations ?? '')
      .split(',')
      .map((s) => s.trim())
      .filter((s) => s !== '')
      .map(Number)
      .filter((n) => Number.isInteger(n) && n > 0);
    // «По порядку» (1.23.0-beta.4, F1114-14): the words in the order typed
    res.json(
      await library().search(q, translations, {
        inOrder: req.query.order === '1',
        skip: skipAsked(req.query.skip) ?? operatorArchive().translations,
        books: String(req.query.books ?? '')
          .split(',')
          .map((x) => x.split('-').map(Number))
          .filter((r): r is [number, number] => r.length === 2)
          .map(([a, b]) => [a, b] as const),
      }),
    );
  }),
);

/**
 * Rebuild the merged library from the modules folder (re-runs the builder process).
 * Lets an operator add a translation/song and refresh without a terminal. Since 1.12.4 the job
 * is the server's: this starts it and answers at once (202) with its state — or, with one
 * already running, that one's (a second window joins it); GET says how far it is, /stop stops it.
 */
app.post('/api/rebuild', requireLocalControl, (_req, res) => {
  if (rebuild.running()) {
    res.status(202).json(rebuild.state());
    return;
  }
  // the builder reads and writes data/songs: not under a backup's feet (review of #47)
  if (backupBusy()) {
    res
      .status(409)
      .json(
        keyedError(
          N_('Зачекайте, доки збережеться чи відновиться резервна копія, і спробуйте ще раз'),
        ),
      );
    return;
  }
  // …nor while the app changes its version: a swap refuses a rebuild, and now the other way
  // round too (review of 1.12.4 — the builder would run from app/ the swap replaces)
  const why = swapPending
    ? N_('Застосунок саме готується до зміни версії')
    : (installer?.notNow() ?? null);
  if (why) {
    res.status(409).json(keyedError(why));
    return;
  }
  lastImport = null; // a rescan rewrites the folder-fed bundle: an old snapshot would undo it
  res.status(202).json(rebuild.start());
});

// --- «Модулі» (moduleFiles.ts): the module files in modules/ and the selection ---------------------

/**
 * Where the builder reads modules from (build.ts `resolveModulesDir`): MODULES_DIR, else the
 * project's modules/ or data/modules with Bibles in it.
 */
function modulesDir(): string {
  if (process.env.MODULES_DIR) return path.resolve(process.env.MODULES_DIR);
  for (const dir of [path.join(repoRoot, 'modules'), path.join(dataDir, 'modules')])
    if (listModuleFiles(dir).bibles.length > 0) return dir;
  return path.join(repoRoot, 'modules');
}

// --- Documents (1.17.0-beta.1, documents.ts): modules/documents is the truth --------------------

const documents = createDocuments({
  modulesDir,
  libraryPath,
  closeDb,
  rebuilding,
  notify: notifyDocuments,
  log: (m) => console.log(`[server] ${m}`),
});
documents.refresh().catch((err: Error) => console.warn(`[server] documents: ${err.message}`));
documents.watch();

/** Does a dropped file read as a document? A PDF is tried in the reader's child (1.17.0-beta.3). */
async function readableDocument(bytes: Uint8Array, name: string): Promise<boolean> {
  if (documentKind(name) !== 'pdf') return !!parseDocument(bytes, name);
  // a folder of its own: two uploads at once never share a file
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'vo-doc-'));
  const file = path.join(tmp, 'upload.pdf');
  fs.writeFileSync(file, bytes);
  try {
    return (await readPdfs([{ file: name, path: file }])).get(name)?.doc != null;
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}

/** a document's file by its id in the library */
async function documentFile(idParam: string): Promise<string> {
  const doc = await library().getDocument(asInt(idParam, 'document id'));
  if (!doc) throw new ApiError(404, N_('Документ не знайдено — можливо, файл прибрали з папки'));
  return doc.file;
}

// the documents are the operator's own texts: read by this machine only, like the picture list —
// and by a speaker remote allowed «Документи» (1.18.0-beta.7), its token in X-VO-Remote
app.get(
  '/api/documents',
  requireLocalOrRemote('documents'),
  wrap(async (_req, res) => res.json(await library().listDocuments())),
);
app.get('/api/documents/folder', requireLocal, (_req, res) => {
  res.json({ dir: documents.dir() });
});
/** Units holding the query's words (1.17.0-beta.2) — before /:id, which would take «search» */
app.get(
  '/api/documents/search',
  requireLocal,
  wrap(async (req, res) =>
    res.json(await library().searchDocuments(String(req.query.q ?? '').slice(0, 200))),
  ),
);
/** The units citing a verse (or a chapter) — «Документи» beside the Bible */
app.get(
  '/api/documents/citing',
  requireLocal,
  wrap(async (req, res) => {
    const verse = req.query.verse ? asInt(String(req.query.verse), 'verse') : undefined;
    res.json(
      await library().documentsCiting(
        asInt(String(req.query.book ?? ''), 'book'),
        asInt(String(req.query.chapter ?? ''), 'chapter'),
        verse,
      ),
    );
  }),
);
app.get(
  '/api/documents/:id',
  requireLocalOrRemote('documents'),
  wrap(async (req, res) => {
    const doc = await library().getDocument(asInt(req.params.id, 'document id'));
    if (!doc) throw new ApiError(404, N_('Документ не знайдено — можливо, файл прибрали з папки'));
    res.json(doc);
  }),
);
/**
 * A Mac's own formats (convert.ts, macOS only): what this computer turns into a .docx (a document)
 * or a .pptx (a song) — the control window converts a dropped one first, then takes it as usual.
 */
app.get('/api/convert', requireLocal, (_req, res) => {
  res.json({ kinds: converters().map(({ ext, to }) => ({ ext, to })) });
});
/** A conversion that failed, in words: a damaged file, or the app not allowed to be controlled. */
const convertRefusal = (c: Converter, name: string) =>
  new ApiError(
    422,
    c.via === 'textutil'
      ? N_('Не вдалося перетворити «{file}» — можливо, файл пошкоджено')
      : N_(
          'Не вдалося перетворити «{file}» через {app}: дозвольте керувати ним (Системні параметри → Приватність і безпека → Автоматизація) і спробуйте ще раз',
        ),
    { file: name.replace(/^.*[\\/]/, ''), app: c.via === 'pages' ? 'Pages' : 'Keynote' },
  );
/** A presentation with its pictures and video runs to hundreds of MB (review): this much at most. */
const CONVERT_MAX = 512 * 1024 * 1024;
app.post(
  '/api/convert',
  requireLocalControl,
  (req, res, next) =>
    express.raw({ type: () => true, limit: CONVERT_MAX })(req, res, (err?: unknown) => {
      // the body parser's refusal, in words (no handler after it would key it)
      if ((err as { type?: string } | undefined)?.type === 'entity.too.large')
        res.status(413).json(keyedError(N_('Файл завеликий — до 512 МБ')));
      else next(err);
    }),
  wrap(async (req, res) => {
    const name = String(req.query.name ?? '');
    const c = converterFor(name);
    if (!c) throw new ApiError(400, N_('Цей формат тут не перетворюється'));
    const bytes = req.body instanceof Buffer ? new Uint8Array(req.body) : new Uint8Array();
    try {
      const out = await convertBytes(c, bytes, name);
      res.setHeader('X-VO-Name', encodeURIComponent(out.name));
      res.type('application/octet-stream').send(out.bytes);
    } catch (e) {
      console.warn(`[convert] ${name}: ${(e as Error).message}`);
      throw convertRefusal(c, name);
    }
  }),
);
/** A dropped file: checked, written into the folder, read into the library at once. */
app.post(
  '/api/documents/import',
  requireLocalControl,
  express.raw({ type: () => true, limit: DOC_FILE_MAX }),
  wrap(async (req, res) => {
    notDuringRebuild();
    if (!fs.existsSync(libraryPath))
      throw new ApiError(409, N_('Бібліотеки ще немає — спершу пересканіть модулі'));
    const name = String(req.query.name ?? '');
    const bytes = req.body instanceof Buffer ? new Uint8Array(req.body) : new Uint8Array();
    if (!documentKind(name) && !isConvertedDocument(name))
      throw new ApiError(400, N_('Документ має бути .docx, .md, .txt або .pdf'));
    // a Mac's own format (convert.ts): read here through its conversion — the file goes into the
    // folder as it is, its reading straight into the library (documents.ts, no .docx beside it)
    let converted: ParsedDocument | null = null;
    if (isConvertedDocument(name)) {
      const c = converterFor(name)!;
      try {
        const out = await convertBytes(c, bytes, name);
        converted = parseDocument(out.bytes, out.name);
      } catch (e) {
        console.warn(`[convert] ${name}: ${(e as Error).message}`);
        throw convertRefusal(c, name);
      }
    }
    if (isConvertedDocument(name) ? !converted : !(await readableDocument(bytes, name)))
      throw new ApiError(
        400,
        N_('Не вдалося прочитати «{file}» — у ньому немає тексту або файл пошкоджено'),
        {
          file: name.replace(/^.*[\\/]/, ''),
        },
      );
    const added = addDocumentFile(documents.dir(), name, bytes);
    if (!added) throw new ApiError(400, N_('Така назва файлу не підходить — перейменуйте його'));
    if (converted) {
      const at = documentPath(documents.dir(), added.file);
      const st = at ? fs.statSync(at) : null;
      if (st)
        documents.seedConverted(added.file, {
          doc: converted,
          size: st.size,
          mtime: Math.floor(st.mtimeMs),
        });
    }
    await documents.refresh();
    const doc = (await library().listDocuments()).find((x) => x.file === added.file) ?? null;
    res.json({ ...added, id: doc?.id ?? null });
  }),
);
app.delete(
  '/api/documents/:id',
  requireLocalControl,
  wrap(async (req, res) => {
    notDuringRebuild();
    const file = await documentFile(String(req.params.id));
    const trashed = trashDocument(documents.dir(), file);
    if (!trashed)
      throw new ApiError(404, N_('Документ не знайдено — можливо, файл прибрали з папки'));
    await documents.refresh();
    res.json({ trashed });
  }),
);
app.post(
  '/api/documents/restore',
  requireLocalControl,
  express.json(),
  wrap(async (req, res) => {
    notDuringRebuild();
    const trashed = typeof req.body?.trashed === 'string' ? req.body.trashed : '';
    const file = restoreDocument(documents.dir(), trashed);
    if (!file)
      throw new ApiError(
        409,
        N_('Не вдалося повернути документ: його місце зайняте або копії вже немає'),
      );
    await documents.refresh();
    res.json({ file });
  }),
);
app.post(
  '/api/documents/rescan',
  requireLocalControl,
  wrap(async (_req, res) => {
    notDuringRebuild();
    documents.watch(); // a folder made or moved meanwhile
    documents.retryConversions();
    const r = await documents.refresh();
    res.json(r ?? { documents: 0, read: 0, removed: 0, failed: [], changed: false });
  }),
);
app.post('/api/documents/open-folder', requireLocalControl, (_req, res) => {
  fs.mkdirSync(documents.dir(), { recursive: true });
  res.json({ ok: openFolder(documents.dir()) });
});

const moduleFiles = createModuleFiles({
  modulesDir,
  selection: () => getServerSettings().library,
  setSelection: (sel) => setLibrarySelection(sel),
});

app.get('/api/modules', requireLocal, (_req, res) => {
  res.json(moduleFiles.modules());
});
/**
 * A module dropped anywhere on the control window (1.17.1): written into modules/ (never over
 * another file), named by its kind, taken into the library's selection. The page rescans once
 * after all its files.
 */
app.post(
  '/api/modules/import',
  requireLocalControl,
  wrap(async (req, res) => {
    notDuringRebuild();
    const name = String(req.query.name ?? '');
    if (!/\.sqlite3$/i.test(name) && !TEXT_MODULE_EXT.test(name))
      throw new ApiError(400, N_('Модуль — це файл .SQLite3 або USFM, OSIS, Zefania, VPL'));
    const dir = modulesDir();
    fs.mkdirSync(dir, { recursive: true });
    const tmp = path.join(dir, `.drop-${randomUUID()}.part`);
    try {
      await receiveFile(req, tmp);
      const text = isTextDrop(tmp, name) ? await checkTextModule(tmp) : null;
      notDuringRebuild();
      const added = placeModule(tmp, name, dir, text);
      if (!added.same) moduleFiles.add(added.kind, added.file);
      console.log(
        `[server] modules: «${name}» → ${added.file}${added.same ? ' (already there)' : ''}`,
      );
      res.json(added);
    } finally {
      fs.rmSync(tmp, { force: true });
    }
  }),
);
app.put(
  '/api/modules/selection',
  requireLocalControl,
  json,
  wrap((req, res) => {
    const kind = req.body?.kind as ModuleKind;
    const files: unknown = req.body?.files;
    if (!MODULE_KINDS.includes(kind) || !Array.isArray(files))
      throw new ApiError(400, N_('Очікую { kind, files }'));
    res.json(moduleFiles.select(kind, files.map(String)));
  }),
);

// --- «Пошук за змістом» (1.15.0-beta.2): the models, the vectors, «~ …» --------------------------

const models = createModelStore({
  dataDir,
  version: appVersion,
  onChange: () => {
    notifySemantic({});
    // the chosen model just downloaded: the songs get their vectors (1.25.0-beta.1)
    songVectorsSoon(1000);
  },
});
const queryEmbedder = createQueryEmbedder(dataDir, () => getServerSettings().semantic.model);
setLibraryOptions({ embed: (text) => queryEmbedder.embed(text) });
/** A model opened for a job — the verses' or the songs' — on the cores found best (coresTest.ts). */
async function openForJob(model: EmbedModelId) {
  // the cores this job takes: found once per model and limit (coresTest.ts), then remembered
  const { threads, tuned } = getServerSettings().semantic;
  const cap = coreLimit(threads);
  const known = tuned[model];
  let n = known && known.cap === cap ? known.threads : cap === 1 ? 1 : null;
  if (n === null) {
    n = await coresTest.measure(model, cap);
    if (n === null && coresTest.state().phase === 'stopped') throw new Error('stopped');
  }
  return openChildEmbedder(dataDir, model, n ?? cap);
}
const vectors = createVectorJob({
  archived: () => operatorArchive().translations,
  dataDir,
  libraryPath,
  open: openForJob,
  onChange: (s) => {
    notifySemantic(s);
    // the songs' pass waited for the verses' (one model on the processor at a time)
    if (s.phase !== 'running' && songsWaiting) songVectorsSoon(1000);
  },
  // a library connection opened before data/vectors.db was made attaches it when reopened
  onSet: () => {
    if (!vectorsAttached()) closeDb();
    notifySemantic({});
  },
});
// «Ядра процесора»: the job finds how many of them make vectors fastest (or a button asks again)
const coresTest = createCoresTest({
  open: (model, threads) => openChildEmbedder(dataDir, model, threads),
  sample: () => sampleVerses(libraryPath),
  onChange: () => {
    notifySemantic({});
    // the songs' pass waited for the cores test «Перевірити ще раз» started
    if (!coresTest.running() && songsWaiting) songVectorsSoon(1000);
  },
  onBest: (model, cap, best) =>
    updateServerSettings({
      semantic: { tuned: { ...getServerSettings().semantic.tuned, [model]: { cap, ...best } } },
    }),
});
/** A rebuild started: the vector jobs stop (declared here, the rebuild job is set up first). */
function stopVectors(): void {
  vectors.stop();
  coresTest.stop();
  if (songVectors.running()) {
    songVectors.stop();
    songsWaiting = true;
  }
}

// --- Songs by meaning (1.25.0-beta.1, songVectors.ts): their vectors made by themselves ----------

const songVectors = createSongVectorJob({
  dataDir,
  libraryPath,
  open: openForJob,
  onChange: (s) => notifySemantic({ songs: s }),
  // a library connection opened before data/vectors.db was made attaches it when reopened
  onWritten: () => {
    if (!vectorsAttached()) closeDb();
  },
});
/** a pass wanted while another job had the processor: it runs when that one ends */
let songsWaiting = false;
let songsTimer: ReturnType<typeof setTimeout> | null = null;
/**
 * The songs' vectors, soon (the author: «самі, якщо модель є»): at the start, after a bundle
 * changed, a model was chosen or downloaded, a rebuild — only with a chosen, downloaded model, and
 * never beside the verses' job, the cores test or a rebuild (it waits for them).
 */
function songVectorsSoon(ms = 3000): void {
  if (songsTimer) clearTimeout(songsTimer);
  songsTimer = setTimeout(() => {
    songsTimer = null;
    const model = getServerSettings().semantic.model;
    if (!model || !modelInstalled(dataDir, model)) return;
    // a pass under way (its cores test too): one more after it, for this model
    if (songVectors.running()) {
      songVectors.start(model);
      return;
    }
    if (rebuild.running() || vectors.running() || coresTest.running()) {
      songsWaiting = true;
      return;
    }
    songsWaiting = false;
    songVectors.start(model);
  }, ms);
  songsTimer.unref();
}
// counting the songs with vectors reads the library: kept until a file changes
let songCounts: { key: string; v: { done: number; total: number } } | null = null;
function songsWithVectors(model: EmbedModelId): { done: number; total: number } {
  const m = (p: string) => (fs.existsSync(p) ? fs.statSync(p).mtimeMs : 0);
  const key = `${model}|${m(libraryPath)}|${m(`${libraryPath}-wal`)}|${m(vectorsPath(dataDir))}`;
  if (songCounts?.key !== key)
    songCounts = { key, v: songVectorCounts(dataDir, libraryPath, model) };
  return songCounts.v;
}

function semanticState() {
  const chosen = getServerSettings().semantic.model;
  const sets = chosen ? readVectorSets(dataDir, chosen) : new Map();
  return {
    model: chosen,
    threads: getServerSettings().semantic.threads,
    cpu: cpuInfo(),
    // what the job found best for this limit, per model
    tuned: Object.fromEntries(
      Object.entries(getServerSettings().semantic.tuned).filter(
        ([, v]) => v.cap === coreLimit(getServerSettings().semantic.threads),
      ),
    ),
    // for a 1.15.1–1.16.0-beta.5 control window: «Увесь процесор» on = every core it may take
    fullCpu: coreLimit(getServerSettings().semantic.threads) >= cpuInfo().max,
    models: EMBED_MODEL_IDS.map((id) => ({
      id,
      name: EMBED_MODELS[id].name,
      bytes: modelBytes(EMBED_MODELS[id]),
      installed: modelInstalled(dataDir, id),
      download: models.state(id),
    })),
    translations: listTranslations(libraryPath).map((t) => {
      const set = t.hash ? sets.get(t.hash) : undefined;
      return {
        id: t.id,
        abbr: t.abbr,
        title: t.title,
        language: t.language,
        verses: t.verses,
        state: set?.done ? 'done' : set ? 'partial' : 'none',
      };
    }),
    job: vectors.state(),
    coresTest: coresTest.state(),
    // «Розкласти за темами» under way (1.25.0-beta.2): the bundle's name
    sorting: sortingTopics,
    // the songs' vectors (1.25.0-beta.1): the pass under way, else how many songs have them
    songs: songVectors.running()
      ? songVectors.state()
      : {
          ...songVectors.state(),
          // not recounted while a rebuild rewrites the library (it would read it every poll)
          ...(chosen && !rebuild.running()
            ? songsWithVectors(chosen)
            : (songCounts?.v ?? { done: 0, total: 0 })),
        },
  };
}

app.get('/api/semantic', requireLocal, (_req, res) => {
  res.json(semanticState());
});
app.put(
  '/api/semantic',
  requireLocalControl,
  json,
  wrap(async (req, res) => {
    // the model, «Ядра процесора» (null = «Авто») — either or both; `fullCpu` from an older window
    const { model, threads, fullCpu } = (req.body ?? {}) as {
      model?: unknown;
      threads?: unknown;
      fullCpu?: unknown;
    };
    if (model !== undefined && model !== null && !isEmbedModelId(model))
      throw new ApiError(400, N_('Очікую { model }'));
    if (fullCpu !== undefined && typeof fullCpu !== 'boolean')
      throw new ApiError(400, N_('Очікую { model }'));
    if (threads !== undefined && threads !== null && sanitizeThreads(threads) === null)
      throw new ApiError(400, N_('Очікую { model }'));
    const before = getServerSettings().semantic.model;
    const cores =
      threads !== undefined
        ? sanitizeThreads(threads)
        : fullCpu !== undefined
          ? fullCpu
            ? 64
            : null
          : undefined;
    updateServerSettings({
      semantic: {
        ...(model !== undefined ? { model } : {}),
        ...(cores !== undefined ? { threads: cores } : {}),
      },
    });
    if (model !== undefined && model !== before) {
      await queryEmbedder.release();
      // another model: its own song vectors (a pass of the old one stops)
      if (songVectors.state().model !== model) songVectors.stop();
      songVectorsSoon(1000);
    }
    notifySemantic({});
    res.json(semanticState());
  }),
);
app.post(
  '/api/semantic/models/:id',
  requireLocalControl,
  wrap((req, res) => {
    const id = req.params.id;
    if (!isEmbedModelId(id)) throw new ApiError(404, N_('Немає такої моделі'));
    models.download(id);
    res.json(semanticState());
  }),
);
app.post('/api/semantic/models-cancel', requireLocalControl, (_req, res) => {
  models.cancel();
  res.json(semanticState());
});
app.delete(
  '/api/semantic/models/:id',
  requireLocalControl,
  wrap(async (req, res) => {
    const id = req.params.id;
    if (!isEmbedModelId(id)) throw new ApiError(404, N_('Немає такої моделі'));
    if (vectors.running() && vectors.state().model === id)
      throw new ApiError(409, N_('Зачекайте, доки обчисляться вектори, або зупиніть їх'));
    if (songVectors.running() && songVectors.state().model === id) songVectors.stop();
    if (getServerSettings().semantic.model === id) await queryEmbedder.release();
    await models.remove(id);
    notifySemantic({});
    res.json(semanticState());
  }),
);
app.post(
  '/api/semantic/compute',
  requireLocalControl,
  json,
  wrap(async (req, res) => {
    const model = getServerSettings().semantic.model;
    if (!model || !modelInstalled(dataDir, model))
      throw new ApiError(409, N_('Спершу виберіть і завантажте модель'));
    if (rebuild.running()) throw new ApiError(409, N_('Зачекайте, доки бібліотека збереться'));
    if (coresTest.running())
      throw new ApiError(409, N_('Зачекайте, доки закінчиться перевірка ядер'));
    const ids = Array.isArray(req.body?.translations)
      ? (req.body.translations as unknown[]).map(Number).filter((n) => Number.isInteger(n))
      : null;
    // one model on the processor at a time: the songs' pass goes on after the verses'
    // (stopped and released first: two model processes would share the cores — review)
    if (songVectors.running()) {
      songVectors.stop();
      songsWaiting = true;
      await songVectors.settled();
    }
    vectors.start(model, ids);
    res.json(semanticState());
  }),
);

// --- «Місце на диску» (1.17.0-beta.4, diskSpace.ts): what the app keeps, and «Прибрати» -------

const diskPlaces = () => ({
  dataDir,
  modulesDir: modulesDir(),
  documentsDir: documents.dir(),
  libraryPath,
  top: releaseTop,
});
app.get(
  '/api/disk',
  requireLocal,
  wrap(async (_req, res) => {
    const started = Date.now();
    const parts = await diskParts(diskPlaces());
    res.json({ parts, ms: Date.now() - started });
  }),
);
app.post(
  '/api/disk/clean',
  requireLocalControl,
  json,
  wrap(async (req, res) => {
    const id = String(req.body?.id ?? '');
    const sub = String(req.body?.sub ?? '');
    const d = (...parts: string[]) => path.join(dataDir, ...parts);
    let freed = 0;
    if (id === 'previous' || id === 'updates') {
      if (!installer || !releaseTop) throw new ApiError(404, N_('Цього тут немає'));
      refuseIfNotNow(installer);
      if (id === 'previous')
        freed = await removeAll(
          ['app.previous', 'app.previous.old', 'app.failed'].map((f) => path.join(releaseTop, f)),
        );
      else {
        const before = await sizeOf(installer.updatesDir);
        installer.tidy();
        freed = before - (await sizeOf(installer.updatesDir));
      }
    } else if (id === 'vectors' || id === 'models') {
      if (rebuild.running()) throw new ApiError(409, N_('Зачекайте, доки бібліотека збереться'));
      if (coresTest.running())
        throw new ApiError(409, N_('Зачекайте, доки закінчиться перевірка ядер'));
      if (vectors.running())
        throw new ApiError(409, N_('Зачекайте, доки обчисляться вектори, або зупиніть їх'));
      if (id === 'vectors') {
        closeDb(); // the library's connection holds vectors.db attached
        freed = await removeAll(dbFiles(d('vectors.db')));
      } else {
        if (!isEmbedModelId(sub)) throw new ApiError(404, N_('Немає такої моделі'));
        const before = await sizeOf(d('models', sub));
        // a model just switched from may still hold its files (Windows): released whichever it is
        await queryEmbedder.release();
        await models.remove(sub);
        freed = before - (await sizeOf(d('models', sub)));
      }
      notifySemantic({});
    } else if (id === 'backups-old') {
      // the copy made before an update must stay while the swap is under way
      if (swapPending) throw new ApiError(409, N_('Застосунок саме готується до зміни версії'));
      freed = await oneAtATime(async () => removeAll(await oldBackups(backupsDir(dataDir))));
    } else {
      const places: Partial<Record<string, string>> = {
        'album-cache': d('album-cache'),
        'video-cache': d('video-cache'),
        'images-trash': d('images', '.trash'),
        'documents-trash': path.join(documents.dir(), '.trash'),
        'logs-old': d('standby.log.old'),
      };
      const at = places[id];
      if (!at) throw new ApiError(400, N_('Цього прибрати не можна'));
      freed = await removeAll([at]);
    }
    console.log(`[server] disk: «${id}${sub ? ` ${sub}` : ''}» removed, ${freed} bytes freed`);
    res.json({ freed });
  }),
);
/**
 * A vectors file dropped anywhere (1.17.1): another copy's data/vectors.db merged into this one's —
 * the sets this copy lacks come in whole (vectors.db travels, 1.16.0-beta.1).
 */
app.post(
  '/api/semantic/import-vectors',
  requireLocalControl,
  wrap(async (req, res) => {
    if (rebuild.running()) throw new ApiError(409, N_('Зачекайте, доки бібліотека збереться'));
    if (coresTest.running())
      throw new ApiError(409, N_('Зачекайте, доки закінчиться перевірка ядер'));
    if (vectors.running())
      throw new ApiError(409, N_('Зачекайте, доки обчисляться вектори, або зупиніть їх'));
    const tmp = path.join(dataDir, `.vectors-drop-${randomUUID()}.part`);
    try {
      await receiveFile(req, tmp);
      closeDb(); // the library's connection holds vectors.db attached
      const merged = mergeVectors(tmp, vectorsPath(dataDir));
      closeDb();
      notifySemantic({});
      console.log(
        `[server] vectors: ${merged.sets} sets (${merged.verses} verses) in, ${merged.kept} kept`,
      );
      res.json(merged);
    } finally {
      fs.rmSync(tmp, { force: true });
    }
  }),
);
app.post('/api/semantic/stop', requireLocalControl, (_req, res) => {
  vectors.stop();
  coresTest.stop();
  // «Зупинити» stops the songs' pass too; the next bundle change or start makes it again
  songVectors.stop();
  songsWaiting = false;
  res.json(semanticState());
});
app.post(
  '/api/semantic/cores-test',
  requireLocalControl,
  wrap(async (_req, res) => {
    const model = getServerSettings().semantic.model;
    if (!model || !modelInstalled(dataDir, model))
      throw new ApiError(409, N_('Спершу виберіть і завантажте модель'));
    if (rebuild.running()) throw new ApiError(409, N_('Зачекайте, доки бібліотека збереться'));
    if (vectors.state().phase === 'running' || coresTest.running())
      throw new ApiError(409, N_('Зачекайте, доки вектори обчисляться'));
    // the songs' pass gives the processor up for the test, and goes on after it
    if (songVectors.running()) {
      songVectors.stop();
      songsWaiting = true;
      await songVectors.settled();
    }
    void coresTest.measure(model, coreLimit(getServerSettings().semantic.threads));
    res.json(semanticState());
  }),
);
/** A query's vector — for the browser's engines, which hold the vectors but not the model. */
app.get(
  '/api/embed',
  requireLocal,
  wrap(async (req, res) => {
    const q = String(req.query.q ?? '').trim();
    const e = q ? await queryEmbedder.embed(q) : null;
    if (!e)
      throw new ApiError(404, N_('Модель для пошуку за змістом не вибрано чи не завантажено'));
    res.json({ model: e.model, vec: Array.from(e.vec) });
  }),
);

app.get('/api/rebuild', requireLocal, (_req, res) => {
  res.json(rebuild.state());
});

/** «Зупинити» (1.12.4): before the builder's commit the library stays as it was. */
app.post('/api/rebuild/stop', requireLocalControl, (_req, res) => {
  res.json(rebuild.stop());
});

/**
 * The built UI (web/dist — `npm run build --workspace @vo/web`), served next to the API so
 * the whole app is ONE process (0.5.0): what the standby waiter starts (standby.ts). In
 * development Vite serves the UI on :5173 instead; without a build this is skipped.
 * Registered after the API, so an unknown /api path still gets a JSON-less 404.
 */
const webDist = process.env.VO_WEB_DIST ?? path.join(repoRoot, 'web', 'dist');

/** The UI stamp of a built web/dist (uiStamp.ts), or undefined when it has none. */
function builtUi(dist: string): string | undefined {
  try {
    return fs.readFileSync(path.join(dist, STAMP_FILE), 'utf8').trim() || undefined;
  } catch {
    return undefined;
  }
}
if (fs.existsSync(path.join(webDist, 'index.html'))) {
  // hashed bundles never change; everything else revalidates
  const cacheControl = (file: string) =>
    path.basename(path.dirname(file)) === 'assets'
      ? 'public, max-age=31536000, immutable'
      : 'no-cache';
  // The build's .br / .gz copies first (0.12.2) — the files themselves only for a browser
  // that takes neither.
  app.use(precompressed(webDist, cacheControl));
  app.use(
    express.static(webDist, {
      index: false,
      setHeaders: (res, file) => res.setHeader('Cache-Control', cacheControl(file)),
    }),
  );
  // Client-side routes (/presenter, /follow, /remote#…, /bench …) → the app shell.
  app.get(/^\/(?!api(\/|$)).*/, (_req, res) => {
    res.setHeader('Cache-Control', 'no-cache');
    res.sendFile(path.join(webDist, 'index.html'));
  });
}

/**
 * The daily automatic backup (1.12.0-beta.3): at the first start of a day — half a minute after
 * it, so the start isn't slowed —, and checked every hour for an app that runs for days. Not while
 * the library rebuilds (it writes the songs), not when the operator turned them off.
 */
const AUTO_FIRST_MS = 30_000;
const AUTO_EVERY_MS = 60 * 60 * 1000;
async function dailyBackup(): Promise<void> {
  if (!getServerSettings().backups.auto || rebuilding()) return;
  try {
    if (!dailyDue(await listAutoBackups(dataDir))) return;
    const started = Date.now();
    const b = await oneAtATime(async () => {
      // a rebuild may have started while this waited its turn (it writes the songs)
      if (rebuilding()) return null;
      return makeAutoBackup(dataDir, appVersion, 'daily');
    });
    if (!b) return;
    console.log(
      `[server] backup: daily ${b.name} (${Math.round(b.size / 1024)} KB, ${Date.now() - started} ms)`,
    );
  } catch (e) {
    console.warn(`[server] backup: no daily copy now: ${(e as Error).message}`);
  }
}
setTimeout(() => {
  void dailyBackup();
  setInterval(() => void dailyBackup(), AUTO_EVERY_MS).unref();
}, AUTO_FIRST_MS).unref();

// «Статистика показу» (1.18.0-beta.4, stats.ts): what the control window in charge puts on screen,
// in data/stats.db — read on this computer only (the page /stats), cleared by the operator
const stats = createStats(statsPath(dataDir));
onScreen((screen) => stats.note(shownOf(screen)));
process.on('exit', () => {
  try {
    stats.shutdown();
  } catch {
    /* closed already */
  }
});
const period = (q: Record<string, unknown>) => {
  const from = Number(q.from);
  const to = Number(q.to);
  return {
    from: Number.isFinite(from) && from > 0 ? from : 0,
    to: Number.isFinite(to) && to > 0 ? to : Date.now() + 1,
  };
};
app.get('/api/stats', requireLocal, (req, res) => {
  const { from, to } = period(req.query);
  res.json(stats.summary(from, to));
});
app.get('/api/stats/day', requireLocal, (req, res) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(req.query.day ?? ''));
  if (!m) throw new ApiError(400, N_('Немає такого дня'));
  const start = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])).getTime();
  const end = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]) + 1).getTime();
  res.json({ day: localDay(start), rows: stats.rows(start, end), now: Date.now() });
});
/**
 * «~ тема» in «Історія» (1.25.0-beta.3, the author: «по всіх показах»): the passages and songs ever
 * shown, the nearest to the theme first. `t`: the translations asked (the first with vectors leads).
 */
app.get(
  '/api/stats/meaning',
  requireLocal,
  wrap(async (req, res) => {
    const ids = String(req.query.t ?? '')
      .split(',')
      .map(Number)
      .filter((n) => Number.isInteger(n) && n > 0);
    res.json(await library().shownByMeaning(String(req.query.q ?? ''), stats.things(), ids));
  }),
);
app.get('/api/stats/export', requireLocal, (req, res) => {
  const { from, to } = period(req.query);
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader(
    'Content-Disposition',
    `attachment; filename="verseorchestrator-stats-${localDay(Date.now())}.csv"`,
  );
  res.send(statsCsv(stats.rows(from, to)));
});
app.delete('/api/stats', requireLocalControl, (_req, res) => {
  stats.clear();
  res.json({ ok: true });
});

const server = app.listen(PORT, HOST, () => {
  const port = (server.address() as AddressInfo).port;
  console.log(`[server] http://${HOST}:${port}`);
  // Started by the standby waiter (standby.ts, PORT=0 → any free port): tell it where.
  process.send?.({ type: 'ready', port });
  // the songs' vectors a little after the start (the songs of a new bundle or a new model)
  songVectorsSoon(15000);
});
// pages follow a restart with new code by the UI build they were made from (1.6.0): told only by
// an app the waiter started — under `npm run dev` Vite serves the pages, not web/dist
attachLiveHub(server, appVersion, underWaiter ? builtUi(webDist) : undefined);
// …and go with it: a waiter killed outright must not leave the app on a stray port.
if (process.send) process.on('disconnect', () => process.exit(0));
