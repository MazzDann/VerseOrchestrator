import fs from 'node:fs';
import path from 'node:path';
import Database from 'better-sqlite3';
import {
  N_,
  type BundleSong,
  type SlideBoxSpec,
  type SlideStyleSpec,
  type TextAnchor,
  type Vars,
} from '@vo/shared';
import { ApiError } from './db.js';
import {
  bundlesDir,
  legacySongsDir,
  listBundles,
  syncFolderBundle,
  refreshLibrarySongs,
} from '@vo/shared/songs-node';

/**
 * Song bundles at the server's start (0.10.0): a library built before bundles — or bundles
 * changed since the library was built, or a bundle file added or removed by hand (0.10.2) —
 * gets its songs from the bundles again, without a full rebuild. A folder of .pptx songs
 * (the way songs came in before bundles) feeds its bundle first — made from it the first
 * time, updated when a file in it is newer.
 */

const mtime = (file: string): number => {
  try {
    return fs.statSync(file).mtimeMs;
  } catch {
    return 0;
  }
};

/** Songs per bundle name in the library — null before the `bundle` column (0.10.0). */
function librarySongCounts(libraryPath: string): Map<string, number> | null {
  const db = new Database(libraryPath, { readonly: true, fileMustExist: true });
  try {
    const cols = db.prepare('PRAGMA table_info(songs)').all() as { name: string }[];
    if (!cols.some((c) => c.name === 'bundle')) return null;
    // a library built without the topics' and pairs' tables (a data pack's, 1.27.0-beta.1): written anew,
    // so the bundles' topics and pairs show
    const tables = db
      .prepare("SELECT name FROM sqlite_master WHERE name IN ('song_topics', 'song_pairs')")
      .all();
    if (tables.length < 2) return null;
    const rows = db.prepare('SELECT bundle, COUNT(*) AS n FROM songs GROUP BY bundle').all() as {
      bundle: string | null;
      n: number;
    }[];
    return new Map(rows.map((r) => [r.bundle ?? '', r.n]));
  } finally {
    db.close();
  }
}

export function syncSongsAtStart(opts: {
  dataDir: string;
  repoRoot: string;
  libraryPath: string;
  log: (msg: string) => void;
}): void {
  const { dataDir, repoRoot, libraryPath, log } = opts;
  if (!fs.existsSync(libraryPath)) return;
  const dir = bundlesDir(dataDir);
  const started = Date.now();
  syncFolderBundle(dir, legacySongsDir(repoRoot), log);
  const bundles = listBundles(dir);
  // no bundle files at all: the library keeps what it has (a copy without data/songs/)
  if (bundles.length === 0) return;
  const newest = Math.max(...bundles.map((b) => mtime(path.join(dir, b.file))));
  const built = Math.max(mtime(libraryPath), mtime(`${libraryPath}-wal`));
  // the files' songs per bundle name against the library's: a bundle file removed, or one
  // copied in with its old modification time (Explorer and Finder keep it), shows up here
  const inFiles = new Map<string, number>();
  for (const b of bundles) {
    if (b.count > 0) inFiles.set(b.meta.name, (inFiles.get(b.meta.name) ?? 0) + b.count);
  }
  const inLibrary = librarySongCounts(libraryPath);
  const same =
    inLibrary !== null &&
    inLibrary.size === inFiles.size &&
    [...inFiles].every(([name, n]) => inLibrary.get(name) === n);
  if (newest <= built && same) return;
  const n = refreshLibrarySongs(libraryPath, dir);
  log(`songs: ${n} from the bundles into the library (${Date.now() - started} ms)`);
}

/** A refused import: the whole message is a dictionary key (0.11.6). */
const bad = (key: string, vars?: Vars) => new ApiError(400, key, vars);
const isText = (v: unknown, max: number): v is string => typeof v === 'string' && v.length <= max;
const isNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const ALIGNS = new Set(['left', 'center', 'right']);
const ANCHORS = new Set(['top', 'middle', 'bottom']);

/** A slide's second text box (1.2.1), or undefined. */
function parseBox(v: unknown): SlideBoxSpec | undefined {
  if (v === null || v === undefined) return undefined;
  const b = v as Record<string, unknown>;
  const ok =
    isText(b.text, 20000) &&
    isText(b.color, 32) &&
    ALIGNS.has(b.align as string) &&
    ANCHORS.has(b.anchor as string) &&
    ['x', 'y', 'w', 'h', 'size'].every((k) => isNum(b[k]));
  if (!ok) throw bad(N_('Імпорт презентацій: незрозумілий вигляд слайда'));
  return {
    text: b.text as string,
    color: b.color as string,
    align: b.align as SlideBoxSpec['align'],
    anchor: b.anchor as TextAnchor,
    x: b.x as number,
    y: b.y as number,
    w: b.w as number,
    h: b.h as number,
    size: b.size as number,
  };
}

/** A slide's faithful style as the browser's .pptx reader makes it, or null. */
function parseStyle(v: unknown): SlideStyleSpec | null {
  if (v === null || v === undefined) return null;
  const s = v as Record<string, unknown>;
  const ok =
    isText(s.bg, 32) &&
    isText(s.color, 32) &&
    isText(s.font, 200) &&
    typeof s.bold === 'boolean' &&
    ALIGNS.has(s.align as string) &&
    ['x', 'y', 'w', 'h', 'size'].every((k) => isNum(s[k])) &&
    (s.anchor === undefined || ANCHORS.has(s.anchor as string));
  if (!ok) throw bad(N_('Імпорт презентацій: незрозумілий вигляд слайда'));
  const sub = parseBox(s.sub);
  // the words in another colour (1.3.0): the marked text and that colour
  const sec = s.second as Record<string, unknown> | undefined | null;
  if (sec != null && !(isText(sec.text, 20000) && isText(sec.color, 32))) {
    throw bad(N_('Імпорт презентацій: незрозумілий вигляд слайда'));
  }
  return {
    bg: s.bg as string,
    color: s.color as string,
    font: s.font as string,
    bold: s.bold as boolean,
    align: s.align as SlideStyleSpec['align'],
    x: s.x as number,
    y: s.y as number,
    w: s.w as number,
    h: s.h as number,
    size: s.size as number,
    ...(s.anchor ? { anchor: s.anchor as TextAnchor } : {}),
    ...(sub ? { sub } : {}),
    ...(sec ? { second: { text: sec.text as string, color: sec.color as string } } : {}),
  };
}

/**
 * The body of `POST /api/song-bundles/import` (0.10.1): where to (an existing bundle's id,
 * or a name for a new one) and the songs the browser read from .pptx files.
 */
export function parseSongImport(body: unknown): {
  target: { id: string } | { name: string };
  songs: BundleSong[];
} {
  const b = (body ?? {}) as { target?: { id?: unknown; name?: unknown }; songs?: unknown };
  const t = b.target ?? {};
  let target: { id: string } | { name: string };
  if (isText(t.id, 100) && t.id) target = { id: t.id };
  else if (isText(t.name, 100) && t.name.trim()) target = { name: t.name.trim() };
  else throw bad(N_('Імпорт презентацій: вкажіть набір або назву нового'));
  if (!Array.isArray(b.songs) || b.songs.length === 0)
    throw bad(N_('Імпорт презентацій: немає презентацій'));
  if (b.songs.length > 5000)
    throw bad(N_('Імпорт презентацій: забагато презентацій за раз (до 5000)'));
  const songs = b.songs.map((raw) => {
    const s = (raw ?? {}) as Record<string, unknown>;
    if (!isText(s.key, 300) || !s.key.trim())
      throw bad(N_('Імпорт презентацій: презентація без назви файлу'));
    const song = { song: s.key };
    if (!isText(s.title, 300))
      throw bad(N_('Імпорт презентацій: у «{song}» незрозуміла назва'), song);
    if (s.number !== null && !(Number.isInteger(s.number) && (s.number as number) >= 0))
      throw bad(N_('Імпорт презентацій: у «{song}» незрозумілий номер'), song);
    if (!Array.isArray(s.slides) || s.slides.length === 0 || s.slides.length > 500)
      throw bad(N_('Імпорт презентацій: у «{song}» незрозумілі слайди'), song);
    return {
      key: s.key.trim(),
      number: s.number as number | null,
      title: s.title,
      slides: s.slides.map((sl) => {
        const x = (sl ?? {}) as { text?: unknown; style?: unknown };
        if (!isText(x.text, 20000)) {
          throw bad(N_('Імпорт презентацій: у «{song}» незрозумілий текст слайда'), song);
        }
        return { text: x.text, style: parseStyle(x.style) };
      }),
    };
  });
  return { target, songs };
}
