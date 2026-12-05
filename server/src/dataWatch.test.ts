import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { watchData } from './dataWatch';

describe('data put in by hand while the app runs (1.27.0-beta.1, F1205-09)', () => {
  let dir = '';
  afterEach(() => fs.rmSync(dir, { recursive: true, force: true }));
  it('a changed library or bundle is taken once it stands still; the app’s own writes don’t count', async () => {
    dir = fs.mkdtempSync(path.join(os.tmpdir(), 'vo-watch-'));
    const lib = path.join(dir, 'library.db');
    const songs = path.join(dir, 'songs');
    fs.mkdirSync(songs);
    fs.writeFileSync(lib, 'one');
    const onLibrary = vi.fn();
    const onSongs = vi.fn();
    let busy = false;
    const w = watchData({
      libraryPath: lib,
      songsDir: songs,
      busy: () => busy,
      onLibrary,
      onSongs,
      every: 20,
    });
    await new Promise((r) => setTimeout(r, 80));
    expect(onSongs).not.toHaveBeenCalled();
    fs.writeFileSync(path.join(songs, 'ПС.vosongs'), 'x');
    await vi.waitFor(() => expect(onSongs).toHaveBeenCalledTimes(1));
    expect(onLibrary).not.toHaveBeenCalled();
    fs.writeFileSync(lib, 'two, a pack');
    await vi.waitFor(() => expect(onLibrary).toHaveBeenCalledTimes(1));
    // the app's own write
    fs.writeFileSync(lib, 'three');
    w.rebase();
    busy = true;
    fs.writeFileSync(path.join(songs, 'more.vosongs'), 'y');
    await new Promise((r) => setTimeout(r, 100));
    expect(onSongs).toHaveBeenCalledTimes(2);
    w.stop();
  });
});
