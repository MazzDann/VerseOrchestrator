import fs from 'node:fs';
import path from 'node:path';

/**
 * Files put into data/ by hand while the app runs (1.27.0-beta.1, users' F1205-09: a data pack copied over the
 * folder — «у презентаціях нові списки не з'явились»): the library file replaced, song bundles added or
 * removed. Looked at every few seconds (a stat or two; fs.watch misses a copy over a file on some systems):
 * a changed library is opened anew, changed bundles are read into it, and the windows read everything again.
 * The app's own writes (a rebuild, an import) call `rebase` so they don't count.
 */
export interface DataWatch {
  /** the files as they are now count as known */
  rebase(): void;
  stop(): void;
}

const libSign = (file: string): string =>
  [file, `${file}-wal`]
    .map((f) => {
      const st = fs.statSync(f, { throwIfNoEntry: false });
      return st ? `${st.size}|${st.mtimeMs}` : '';
    })
    .join('/');

const dirSign = (dir: string): string => {
  try {
    return fs
      .readdirSync(dir, { withFileTypes: true })
      .filter((e) => e.isFile() && e.name.endsWith('.vosongs'))
      .map((e) => {
        const st = fs.statSync(path.join(dir, e.name), { throwIfNoEntry: false });
        return `${e.name}|${st?.size}|${st?.mtimeMs}`;
      })
      .sort()
      .join('\n');
  } catch {
    return '';
  }
};

export function watchData(o: {
  libraryPath: string;
  songsDir: string;
  /** the app is changing them itself now (a rebuild): not looked at */
  busy: () => boolean;
  onLibrary: () => void;
  onSongs: () => void;
  every?: number;
}): DataWatch {
  let lib = libSign(o.libraryPath);
  let songs = dirSign(o.songsDir);
  // a change is taken once it has stood still for a turn: a copy of 1.5 GB takes a while
  let seen: { lib: string; songs: string } | null = null;
  const timer = setInterval(() => {
    if (o.busy()) return;
    const now = { lib: libSign(o.libraryPath), songs: dirSign(o.songsDir) };
    if (now.lib === lib && now.songs === songs) return void (seen = null);
    if (!seen || seen.lib !== now.lib || seen.songs !== now.songs) return void (seen = now);
    seen = null;
    const libChanged = now.lib !== lib;
    lib = now.lib;
    songs = now.songs;
    try {
      if (libChanged) o.onLibrary();
      // new bundles go into the (new) library; a library of a pack carries its own songs already
      o.onSongs();
    } catch (e) {
      console.warn(`[server] data changed: ${(e as Error).message}`);
    }
    // what the steps above wrote is the app's own
    lib = libSign(o.libraryPath);
    songs = dirSign(o.songsDir);
  }, o.every ?? 4000);
  timer.unref();
  return {
    rebase() {
      lib = libSign(o.libraryPath);
      songs = dirSign(o.songsDir);
      seen = null;
    },
    stop: () => clearInterval(timer),
  };
}
