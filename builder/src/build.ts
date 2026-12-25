import { fileURLToPath } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';
import Database from 'better-sqlite3';
import {
  stripTags,
  normalizeForSearch,
  cleanDefinition,
  strongNumbers,
  strongLangFor,
  cleanAbbr,
  distinctAbbr,
  moduleLabel,
  dictTopicNorm,
  strongLang,
} from '@vo/shared';
import { SCHEMA_SQL } from './schema.js';
import { readModule } from './bibleModule.js';
import { readDictionary } from './dictionary.js';
import { readCrossrefs, readCommentaries, readSubheadingSet } from './extras.js';
import { writeLibrarySongs } from '@vo/shared';
import { listTextModules } from '@vo/shared/modules-node';
import { bundlesDir, legacySongsDir, readBundles, syncFolderBundle } from '@vo/shared/songs-node';
import { documentsDir, writeLibraryDocuments } from '@vo/shared/documents-node';
import { selectModules, SelectionError } from './selection.js';
import { legacyHash, oldHashes, rekeyVectors, textHash } from './textHash.js';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const DATA_DIR = process.env.VO_DATA_DIR ?? path.join(repoRoot, 'data');
const OUT_PATH = process.env.LIBRARY_DB ?? path.join(DATA_DIR, 'library.db');
/** Server options file; its `library` key says which module files to import. */
const SETTINGS_PATH = path.join(DATA_DIR, 'settings.json');

/**
 * Pick the modules folder: $MODULES_DIR, else the project `modules/` folder,
 * else `data/modules`, else fall back to the reference copy in `old/modules`.
 */
function resolveModulesDir(): string {
  if (process.env.MODULES_DIR) return path.resolve(process.env.MODULES_DIR);
  for (const dir of [path.join(repoRoot, 'modules'), path.join(DATA_DIR, 'modules')]) {
    if (fs.existsSync(dir) && listModuleFiles(dir).length > 0) return dir;
  }
  return path.join(repoRoot, 'old', 'modules');
}

// Not Bible texts: companion modules (imported separately) and other content types
// the app doesn't use (devotionals, reading plans, bundles).
const SKIP =
  /\.(commentaries|dictionary|crossreferences|subheadings|devotions|plan|bundle|referencedata)\.SQLite3$/i;

function listModuleFiles(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  const sqlite = fs
    .readdirSync(dir)
    .filter((f) => f.toLowerCase().endsWith('.sqlite3') && !SKIP.test(f));
  // the text formats too (USFM, OSIS, Zefania, VPL — 1.25.0-beta.6)
  return [...sqlite, ...listTextModules(dir)].map((f) => path.join(dir, f));
}

function listDictionaryFiles(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => /\.dictionary\.SQLite3$/i.test(f))
    .map((f) => path.join(dir, f));
}

function listByExt(dir: string, re: RegExp): string[] {
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => re.test(f))
    .map((f) => path.join(dir, f));
}

function buildOnce(): void {
  const modulesDir = resolveModulesDir();
  const candidates = {
    bibles: listModuleFiles(modulesDir),
    dictionaries: listDictionaryFiles(modulesDir),
    commentaries: listByExt(modulesDir, /\.commentaries\.SQLite3$/i),
    crossreferences: listByExt(modulesDir, /\.crossreferences\.SQLite3$/i),
    subheadings: listByExt(modulesDir, /\.subheadings\.SQLite3$/i),
  };
  // Songs come from the song bundles (0.10.0); a folder of .pptx songs keeps feeding its own.
  const songsDir = bundlesDir(DATA_DIR);
  syncFolderBundle(songsDir, legacySongsDir(repoRoot), (m) => console.log(`[builder] ${m}`));
  const bundles = readBundles(songsDir);
  const songCount = bundles.reduce((n, b) => n + b.songs.length, 0);
  console.log(`[builder] modules dir: ${modulesDir}`);
  console.log(
    `[builder] available: ${candidates.bibles.length} Bibles, ${candidates.dictionaries.length} dictionaries, ` +
      `${candidates.crossreferences.length} crossrefs, ${candidates.commentaries.length} commentaries, ` +
      `${candidates.subheadings.length} subheading sets, ${songCount} songs in ${bundles.length} bundles`,
  );

  // Which of them go into the library — data/settings.json → library (seeded on first run).
  const picked = selectModules({
    settingsFile: SETTINGS_PATH,
    libraryPath: OUT_PATH,
    candidates,
  });
  if (picked.seeded) console.log(`[builder] seeded library selection in ${SETTINGS_PATH}`);
  for (const m of picked.missing) console.warn(`[builder]   selected but not found — ${m}`);
  const files = picked.files.bibles;
  const dictFiles = picked.files.dictionaries;
  const xrefFiles = picked.files.crossreferences;
  const commentaryFiles = picked.files.commentaries;
  const setFiles = picked.files.subheadings;
  console.log(
    `[builder] importing: ${files.length} Bibles, ${dictFiles.length} dictionaries, ` +
      `${xrefFiles.length} crossrefs, ${commentaryFiles.length} commentaries, ${setFiles.length} subheading sets`,
  );

  fs.mkdirSync(DATA_DIR, { recursive: true });
  // the identities the vectors are kept by now, to move them if a translation's changes (1.15.1)
  const before = oldHashes(OUT_PATH);
  const moves = new Map<string, string>();
  const db = new Database(OUT_PATH);
  db.pragma('journal_mode = WAL');
  db.pragma('synchronous = NORMAL');
  db.pragma('busy_timeout = 5000'); // tolerate the server reading concurrently

  let translationId = 0;
  const abbrs = new Set<string>();
  const notBibles: string[] = [];
  let totalVerses = 0;

  // How far it is, for «Пересканувати модулі» (1.12.4): the server reads these lines
  // (server/src/rebuildJob.ts) — one before each module, the songs, and the end (VACUUM).
  const steps =
    files.length +
    dictFiles.length +
    xrefFiles.length +
    commentaryFiles.length +
    setFiles.length +
    3;
  let at = 0;
  const step = (name: string) => console.log(`[builder] step ${++at}/${steps} ${name}`);
  const moduleName = (file: string) => moduleLabel(path.basename(file));

  const run = db.transaction(() => {
    // Create the schema first, then prepare statements against the new tables.
    // Everything runs inside one transaction so readers (the server) keep seeing
    // the previous data until the rebuild commits.
    db.exec(SCHEMA_SQL);

    const insTranslation = db.prepare(
      `INSERT INTO translations (id, abbr, title, language, rtl, has_strong, source_file, source_hash)
       VALUES (@id, @abbr, @title, @language, @rtl, @hasStrong, @sourceFile, @sourceHash)`,
    );
    const insBook = db.prepare(
      `INSERT INTO books (translation_id, book_number, short_name, long_name, color)
       VALUES (@translationId, @bookNumber, @shortName, @longName, @color)`,
    );
    const insVerse = db.prepare(
      `INSERT INTO verses (translation_id, book_number, chapter, verse, text, text_raw)
       VALUES (@translationId, @bookNumber, @chapter, @verse, @text, @textRaw)`,
    );
    // Segmented, contentless FTS (see schema): normalized text + the translation token.
    const insFts = db.prepare('INSERT INTO verses_fts (rowid, text_norm, tr) VALUES (?, ?, ?)');
    // Provenance: every imported module file, so the next build (and a future module
    // manager UI) knows exactly what this library was made of.
    const insSource = db.prepare('INSERT INTO sources (kind, file) VALUES (?, ?)');
    for (const [kind, list] of Object.entries(picked.files)) {
      for (const f of list) insSource.run(kind, path.basename(f));
    }
    const insVerseStrong = db.prepare(
      `INSERT OR IGNORE INTO verse_strongs (strong, lang, translation_id, verse_id) VALUES (?, ?, ?, ?)`,
    );
    const insSubheading = db.prepare(
      `INSERT INTO subheadings (translation_id, book_number, chapter, verse, ord, title)
       VALUES (?, ?, ?, ?, ?, ?)`,
    );
    const insComment = db.prepare(
      `INSERT INTO commentaries (source, book, chapter_from, verse_from, chapter_to, verse_to, marker, text)
       VALUES (@source, @book, @chapterFrom, @verseFrom, @chapterTo, @verseTo, @marker, @text)`,
    );
    const insName = db.prepare(
      `INSERT INTO book_names (translation_id, book_number, name_norm)
       VALUES (@translationId, @bookNumber, @nameNorm)`,
    );

    for (const file of files) {
      step(moduleName(file));
      const name = path.basename(file);
      let mod;
      try {
        mod = readModule(file);
      } catch (err) {
        console.warn(`[builder]   skip ${name}: ${(err as Error).message}`);
        continue;
      }
      if (!mod) {
        // A selected Bible that has no books/verses — e.g. a file that is really a
        // commentary module, kept under the Bible's file name. Say so loudly: silently skipping it
        // would quietly shrink the library.
        notBibles.push(name);
        console.warn(`[builder]   ! ${name} is not a Bible module (no books/verses) — skipped`);
        continue;
      }

      translationId += 1;
      const label = cleanAbbr(moduleLabel(name), mod.info.description);
      const abbr = distinctAbbr(label, abbrs, mod.format);
      abbrs.add(abbr);
      if (abbr !== label)
        console.warn(`[builder]   ! ${name}: there is a ${label} already — named ${abbr}`);
      const hash = textHash(
        mod.verses.map((v) => ({
          book_number: v.book_number,
          chapter: v.chapter,
          verse: v.verse,
          text: stripTags(v.text ?? ''),
        })),
      );
      // only an identity of the old kind (size:time) moves — once; two text hashes that differ
      // mean the text changed, and its old vectors must not pass for the new text
      const was = before.get(name);
      if (was && was !== hash && !was.startsWith('t1:') && was === legacyHash(file))
        moves.set(was, hash);
      insTranslation.run({
        id: translationId,
        abbr,
        title: mod.info.description || abbr,
        language: mod.info.language,
        rtl: mod.info.rtl ? 1 : 0,
        hasStrong: mod.info.hasStrong ? 1 : 0,
        sourceFile: name,
        sourceHash: hash,
      });

      for (const b of mod.books) {
        const shortName = b.short_name ?? '';
        const longName = b.long_name ?? '';
        insBook.run({
          translationId,
          bookNumber: b.book_number,
          shortName,
          longName,
          color: b.book_color ?? '',
        });
        const names = new Set(
          [longName, shortName].map((n) => normalizeForSearch(n)).filter(Boolean),
        );
        for (const nameNorm of names) {
          insName.run({ translationId, bookNumber: b.book_number, nameNorm });
        }
      }

      // the translation's section titles (1.16.0-beta.2)
      for (const h of mod.subheadings)
        insSubheading.run(translationId, h.book, h.chapter, h.verse, h.ord, h.title);

      let strongRows = 0;
      for (const v of mod.verses) {
        const raw = v.text ?? '';
        const text = stripTags(raw);
        const info = insVerse.run({
          translationId,
          bookNumber: v.book_number,
          chapter: v.chapter,
          verse: v.verse,
          text,
          // No markup → don't store the same text twice (readers fall back to `text`).
          textRaw: raw === text ? null : raw,
        });
        const verseId = Number(info.lastInsertRowid);
        insFts.run(verseId, normalizeForSearch(raw), `t${translationId}`);
        if (mod.info.hasStrong) {
          const lang = strongLangFor(v.book_number, mod.info.language);
          for (const num of strongNumbers(raw)) {
            insVerseStrong.run(num, lang, translationId, verseId);
            strongRows += 1;
          }
        }
      }

      // a text module's footnotes: commentaries named after the translation
      for (const n of mod.notes)
        insComment.run({
          source: abbr,
          book: n.book,
          chapterFrom: n.chapter,
          verseFrom: n.verse,
          chapterTo: n.chapter,
          verseTo: n.verse,
          marker: n.marker,
          text: cleanDefinition(n.text),
        });
      if (mod.notes.length) console.log(`[builder]     ${mod.notes.length} notes`);
      if (mod.skipped.length)
        console.warn(`[builder]   ! ${name}: no such books here — ${mod.skipped.join(', ')}`);

      totalVerses += mod.verses.length;
      if (strongRows > 0) {
        console.log(`[builder]     ${strongRows} Strong index rows`);
      }
      console.log(
        `[builder]   + ${abbr} (${mod.info.language || '??'}) — ${mod.books.length} books, ${mod.verses.length} verses`,
      );
    }

    // Merge the FTS segments written during the import into one b-tree per term.
    db.exec("INSERT INTO verses_fts(verses_fts) VALUES('optimize')");

    // Import dictionary modules (*.dictionary.SQLite3) — Strong's and explanatory.
    const insDict = db.prepare(
      `INSERT INTO dictionaries (id, abbr, name, language, type, is_strong)
       VALUES (@id, @abbr, @name, @language, @type, @isStrong)`,
    );
    const insEntry = db.prepare(
      `INSERT INTO dictionary_entries (dictionary_id, topic, topic_norm, strong_lang, definition)
       VALUES (@dictionaryId, @topic, @topicNorm, @strongLang, @definition)`,
    );
    const insMorph = db.prepare(
      'INSERT OR IGNORE INTO morphology (dictionary_id, indication, applicable_to, meaning) VALUES (?, ?, ?, ?)',
    );
    let dictId = 0;
    for (const file of dictFiles) {
      step(moduleName(file));
      const dictName = path.basename(file).replace(/\.dictionary\.SQLite3$/i, '');
      let dict;
      try {
        dict = readDictionary(file);
      } catch (err) {
        console.warn(`[builder]   skip dict ${dictName}: ${(err as Error).message}`);
        continue;
      }
      if (!dict) continue;
      dictId += 1;
      insDict.run({
        id: dictId,
        abbr: dictName,
        name: dict.name || dictName,
        language: dict.language,
        type: dict.type,
        isStrong: dict.isStrong ? 1 : 0,
      });
      for (const e of dict.entries) {
        insEntry.run({
          dictionaryId: dictId,
          topic: String(e.topic),
          topicNorm: dictTopicNorm(String(e.topic), dict.isStrong),
          strongLang: dict.isStrong ? strongLang(String(e.topic)) : '',
          definition: cleanDefinition(e.definition ?? ''),
        });
      }
      for (const m of dict.morphology)
        insMorph.run(dictId, m.indication, m.applicableTo, m.meaning);
      console.log(
        `[builder]   dict ${dictName} (${dict.isStrong ? 'strong' : 'explanatory'}) — ${dict.entries.length} entries` +
          (dict.morphology.length ? `, ${dict.morphology.length} grammar codes` : ''),
      );
    }

    // Cross-references — merge every crossref module into one table.
    const insXref = db.prepare(
      `INSERT INTO cross_references (book, chapter, verse, book_to, chapter_to, verse_to_start, verse_to_end)
       VALUES (@book, @chapter, @verse, @bookTo, @chapterTo, @verseToStart, @verseToEnd)`,
    );
    for (const file of xrefFiles) {
      step(moduleName(file));
      const name = path.basename(file);
      try {
        const xrefs = readCrossrefs(file);
        for (const x of xrefs) insXref.run(x);
        console.log(`[builder]   xref ${name} — ${xrefs.length} refs`);
      } catch (err) {
        console.warn(`[builder]   skip xref ${name}: ${(err as Error).message}`);
      }
    }

    // Commentaries — one `source` per module; clean the HTML to plain text at import.
    for (const file of commentaryFiles) {
      step(moduleName(file));
      const source = path.basename(file).replace(/\.commentaries\.SQLite3$/i, '');
      try {
        const entries = readCommentaries(file);
        for (const c of entries) {
          insComment.run({
            source,
            book: c.book,
            chapterFrom: c.chapterFrom,
            verseFrom: c.verseFrom,
            chapterTo: c.chapterTo,
            verseTo: c.verseTo,
            marker: c.marker,
            text: cleanDefinition(c.text),
          });
        }
        console.log(`[builder]   commentary ${source} — ${entries.length} notes`);
      } catch (err) {
        console.warn(`[builder]   skip commentary ${source}: ${(err as Error).message}`);
      }
    }

    // Section-title sets (1.16.0-beta.3) — numbered 1..n in import order, like the dictionaries.
    const insSet = db.prepare(
      'INSERT INTO subheading_sets (id, abbr, title, language) VALUES (?, ?, ?, ?)',
    );
    const insSetRow = db.prepare(
      `INSERT INTO set_subheadings (set_id, book_number, chapter, verse, ord, title)
       VALUES (?, ?, ?, ?, ?, ?)`,
    );
    let setId = 0;
    for (const file of setFiles) {
      const abbr = moduleName(file);
      step(abbr);
      try {
        const set = readSubheadingSet(file);
        if (set.rows.length === 0) {
          console.warn(`[builder]   skip subheadings ${abbr}: no titles`);
          continue;
        }
        setId += 1;
        insSet.run(setId, abbr, set.title || abbr, set.language);
        for (const h of set.rows) insSetRow.run(setId, h.book, h.chapter, h.verse, h.ord, h.title);
        console.log(`[builder]   subheadings ${abbr} — ${set.rows.length} titles`);
      } catch (err) {
        console.warn(`[builder]   skip subheadings ${abbr}: ${(err as Error).message}`);
      }
    }

    // Songs from the bundles (one slide = one stanza), with stable ids.
    step('songs');
    const songsIn = writeLibrarySongs(db, bundles);
    if (songsIn > 0) {
      const names = bundles.map((b) => `«${b.meta.name}» ${b.songs.length}`).join(', ');
      console.log(`[builder]   songs — ${songsIn} from ${names} (${songsDir})`);
    }

    // Documents (1.17.0-beta.1): the files in modules/documents, read afresh
    step('documents');
    const docs = writeLibraryDocuments(db, documentsDir(modulesDir), (m) =>
      console.log(`[builder]   ${m}`),
    );
    if (docs.documents > 0) console.log(`[builder]   documents — ${docs.documents}`);
  });

  const started = Date.now();
  run();
  step('finish');
  // VACUUM needs exclusive access; skip it quietly if a reader (the server) is
  // attached. The data is already committed by this point regardless.
  try {
    db.exec('VACUUM');
  } catch (err) {
    console.warn(`[builder] VACUUM skipped: ${(err as Error).message}`);
  }
  db.close();
  // the library is committed: the vectors follow their translations' new identities
  try {
    const n = rekeyVectors(path.join(DATA_DIR, 'vectors.db'), moves);
    if (n) console.log(`[builder] vectors carried over for ${n} translation(s)`);
  } catch (err) {
    console.warn(`[builder] vectors not carried over: ${(err as Error).message}`);
  }
  if (notBibles.length) {
    console.warn(
      `[builder] WARNING: ${notBibles.length} selected Bible file(s) are not Bibles: ${notBibles.join(', ')}. ` +
        'Replace them with the real modules or remove them from library.bibles in data/settings.json.',
    );
  }
  console.log(
    `[builder] done: ${translationId} translations, ${totalVerses} verses -> ${OUT_PATH} (${Date.now() - started}ms)`,
  );
}

function watch(): void {
  const modulesDir = resolveModulesDir();
  console.log(`[builder] watching ${modulesDir} for changes...`);
  let timer: NodeJS.Timeout | null = null;
  fs.watch(modulesDir, () => {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => {
      console.log('[builder] change detected, rebuilding...');
      try {
        buildOnce();
      } catch (err) {
        console.error('[builder] rebuild failed:', err);
      }
    }, 750);
  });
}

try {
  buildOnce();
} catch (err) {
  if (err instanceof SelectionError) {
    // Nothing was written: the existing library stays as it is.
    console.error(`[builder] ${err.message}`);
    process.exit(1);
  }
  throw err;
}
if (process.argv.includes('--watch')) watch();
