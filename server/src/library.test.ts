import Database from 'better-sqlite3';
import { beforeAll, describe, expect, it } from 'vitest';
import {
  createLibrary,
  normalizeForSearch,
  parseFtsQuery,
  SCHEMA_SQL,
  type Library,
} from '@vo/shared';
import { betterSqliteDriver } from './db';

/**
 * The shared library queries against a tiny in-memory fixture built with the real
 * schema — first tests for search/reference resolution (previously untested), and the
 * reference behaviour any other engine (sql.js, PGlite) must reproduce.
 */

let lib: Library;
let fixture: Database.Database;

beforeAll(() => {
  const db = new Database(':memory:');
  fixture = db;
  db.exec(SCHEMA_SQL);
  const tr = db.prepare(
    'INSERT INTO translations (id, abbr, title, language, rtl, has_strong) VALUES (?, ?, ?, ?, 0, ?)',
  );
  tr.run(1, 'UKR', 'Український переклад', 'uk', 1);
  tr.run(2, 'KJV', 'King James', 'en', 0);

  const book = db.prepare(
    'INSERT INTO books (translation_id, book_number, short_name, long_name, color) VALUES (?, ?, ?, ?, ?)',
  );
  const name = db.prepare(
    'INSERT INTO book_names (translation_id, book_number, name_norm) VALUES (?, ?, ?)',
  );
  const books: [number, number, string, string][] = [
    [1, 60, 'Нав', 'Ісус Навин'],
    [1, 290, 'Іс', 'Ісая'],
    [1, 500, 'Ів', 'Від Івана'],
    [2, 500, 'Jn', 'John'],
  ];
  for (const [t, b, s, l] of books) {
    book.run(t, b, s, l, '');
    for (const n of new Set([normalizeForSearch(s), normalizeForSearch(l)])) name.run(t, b, n);
  }

  const verse = db.prepare(
    `INSERT INTO verses (translation_id, book_number, chapter, verse, text, text_raw)
     VALUES (?, ?, ?, ?, ?, ?)`,
  );
  const fts = db.prepare('INSERT INTO verses_fts (rowid, text_norm, tr) VALUES (?, ?, ?)');
  const verses: [number, number, number, number, string, string?][] = [
    [1, 500, 3, 16, 'Так бо Бог полюбив світ', 'Так бо Бог <S>2316</S> полюбив світ'],
    [1, 500, 3, 17, 'Бо Бог не послав Сина', undefined],
    [2, 500, 3, 16, 'For God so loved the world', undefined],
    // Isaiah 4 has 6 verses, Joshua 4 has 24 — for validity disambiguation.
    ...Array.from(
      { length: 6 },
      (_, i) =>
        [1, 290, 4, i + 1, `Ісая чотири ${i + 1}`] as [number, number, number, number, string],
    ),
    ...Array.from(
      { length: 24 },
      (_, i) =>
        [1, 60, 4, i + 1, `Навин чотири ${i + 1}`] as [number, number, number, number, string],
    ),
  ];
  for (const [t, b, c, v, text, raw] of verses) {
    // like the builder: text_raw only when it differs, FTS row tagged with its translation
    const id = verse.run(t, b, c, v, text, raw ?? null).lastInsertRowid;
    fts.run(id, normalizeForSearch(text), `t${t}`);
  }
  // G2316 in John 3:16 (NT) and, to prove H/G separation, H2316 in Joshua 4:1 (OT).
  db.prepare(
    "INSERT INTO verse_strongs (strong, lang, translation_id, verse_id) SELECT 2316, 'G', 1, id FROM verses WHERE translation_id = 1 AND book_number = 500 AND verse = 16",
  ).run();
  db.prepare(
    "INSERT INTO verse_strongs (strong, lang, translation_id, verse_id) SELECT 2316, 'H', 1, id FROM verses WHERE translation_id = 1 AND book_number = 60 AND chapter = 4 AND verse = 1",
  ).run();

  db.prepare(
    "INSERT INTO dictionaries (id, abbr, name, language, type, is_strong) VALUES (1, 'SH', 'Strong Heb', 'he', 'strong', 1), (2, 'SG', 'Strong Gr', 'el', 'strong', 1)",
  ).run();
  db.prepare(
    "INSERT INTO dictionary_entries (dictionary_id, topic, topic_norm, strong_lang, definition) VALUES (1, 'H2316', '2316', 'H', 'heb def'), (2, 'G2316', '2316', 'G', 'θεός')",
  ).run();
  db.prepare(
    "INSERT INTO songs (id, number, title, title_norm) VALUES (1, 12, 'Боже Вічний', ?)",
  ).run(normalizeForSearch('Боже Вічний'));
  db.prepare(
    "INSERT INTO song_slides (song_id, ord, text, render) VALUES (1, 0, 'Куплет', NULL)",
  ).run();

  lib = createLibrary(betterSqliteDriver(() => db));
});

describe('library queries (shared, engine-agnostic)', () => {
  it('lists translations, books, chapters and verses', async () => {
    expect((await lib.getTranslations()).map((t) => t.abbr)).toEqual(['KJV', 'UKR']);
    expect((await lib.getBooks(1)).map((b) => b.bookNumber)).toEqual([60, 290, 500]);
    expect(await lib.getChapters(1, 500)).toEqual([3]);
    // chapter lengths for the versification alignment (1.8.12-beta.5)
    expect(await lib.chapterProfiles([1, 2], [500])).toEqual([
      { translationId: 1, bookNumber: 500, chapter: 3, verses: 17 },
      { translationId: 2, bookNumber: 500, chapter: 3, verses: 16 },
    ]);
    expect(await lib.chapterProfiles([], [500])).toEqual([]);
    const vs = await lib.getVerses(1, 500, 3);
    expect(vs.map((v) => v.verse)).toEqual([16, 17]);
    expect(vs[0].textRaw).toContain('<S>');
  });

  it('resolves a reference and reads it from the selected translation (cross-language)', async () => {
    const r = await lib.search('Ів 3:16', [2]);
    expect(r.kind).toBe('reference');
    expect(r.results[0]).toMatchObject({ translationId: 2, text: 'For God so loved the world' });
  });

  it('disambiguates «іс» by which book actually has the verse', async () => {
    expect((await lib.search('іс 4:6', [1])).results[0].bookNumber).toBe(290); // Isaiah
    const j = await lib.search('іс 4:7', [1]);
    expect(j.results[0].bookNumber).toBe(60); // Joshua (Isaiah 4 has no v7)
    // a range prefers the book that has the END verse
    expect((await lib.search('іс 4:6-24', [1])).results[0].bookNumber).toBe(60);
    // and offers the other candidate as "did you mean"
    expect((await lib.search('іс 4:1', [1])).suggestions?.map((s) => s.bookNumber)).toContain(60);
  });

  it('falls back to a fuzzy book name for typos', async () => {
    expect((await lib.search('навен 4:1', [1])).results[0]?.bookNumber).toBe(60);
  });

  it('segmented FTS returns only the selected translations', async () => {
    expect((await lib.search('бог', [2])).results).toEqual([]); // «бог» only in UKR
    expect((await lib.search('god', [2])).results.map((r) => r.translationId)).toEqual([2]);
    expect((await lib.search('god', [1])).results).toEqual([]);
  });

  it('both FTS strategies (post-filter / in-MATCH) give the same answers', async () => {
    // All fixture words are rare → the planner post-filters. Without the vocab view it
    // falls back to the share rule → 1 of 2 translations → filter inside the MATCH.
    const viaPost = await lib.search('бог', [1]);
    // work on a copy so the shared fixture keeps its vocab view
    const copy = new Database(fixture.serialize());
    copy.exec('DROP TABLE verses_fts_vocab');
    const viaMatch = await createLibrary(betterSqliteDriver(() => copy)).search('бог', [1]);
    expect(viaMatch.results.map((r) => r.verse).sort()).toEqual(
      viaPost.results.map((r) => r.verse).sort(),
    );
    copy.close();
  });

  it('parses query terms for the planner', () => {
    expect(parseFtsQuery('"так бо" любов -гнів')).toEqual({
      expr: '"так бо" AND "любов"* NOT ("гнів"*)',
      terms: [
        { word: 'так', prefix: false },
        { word: 'бо', prefix: false },
        { word: 'любов', prefix: true },
      ],
    });
  });

  it('verses without markup store no duplicate raw text (falls back to text)', async () => {
    const [v16, v17] = await lib.getVerses(1, 500, 3);
    expect(v16.textRaw).toContain('<S>');
    expect(v17.textRaw).toBeUndefined();
  });

  it('full-text search with prefix, phrase and exclusion', async () => {
    expect((await lib.search('полюб', [1])).results.map((r) => r.verse)).toEqual([16]);
    expect((await lib.search('"бог полюбив"', [1])).results.map((r) => r.verse)).toEqual([16]);
    const ex = await lib.search('бог -сина', [1]);
    expect(ex.results.map((r) => r.verse)).toEqual([16]);
    expect((await lib.search('-лише', [1])).kind).toBe('empty');
  });

  it('Strong lookup prefers Hebrew in the OT and Greek in the NT; concordance + G search', async () => {
    expect((await lib.lookupStrong('2316', 500))[0].definition).toBe('θεός');
    expect((await lib.lookupStrong('2316', 60))[0].definition).toBe('heb def');
    const refs = await lib.strongRefs('G2316', { translationId: 1 });
    expect(refs).toMatchObject({ strong: 2316, total: 1, truncated: false });
    expect(refs.results[0].bookNumber).toBe(500);
    // H/G are separate lexicons; a bare number spans both
    expect((await lib.strongRefs('H2316', { translationId: 1 })).results[0].bookNumber).toBe(60);
    expect((await lib.strongRefs('2316', { translationId: 1 })).total).toBe(2);
    expect((await lib.search('G2316', [1])).results.map((r) => r.bookNumber)).toEqual([500]);
    expect((await lib.search('H2316', [1])).results.map((r) => r.bookNumber)).toEqual([60]);
  });

  it('songs by number prefix and by title', async () => {
    expect((await lib.searchSongs('1')).map((s) => s.number)).toEqual([12]);
    expect((await lib.searchSongs('вічн')).map((s) => s.title)).toEqual(['Боже Вічний']);
    expect((await lib.getSong(1))?.slides).toEqual([{ text: 'Куплет', style: null }]);
  });

  it('an archived translation is left out of «усі переклади», asked by id it answers (1.26.0-beta.2)', async () => {
    const ids = (r: Awaited<ReturnType<Library['search']>>) =>
      r.results.map((x) => x.translationId);
    expect(ids(await lib.search('Ів 3:16', []))).toEqual([2, 1]);
    expect(ids(await lib.search('Ів 3:16', [], { skip: ['KJV'] }))).toEqual([1]);
    expect(ids(await lib.search('loved', [], { skip: ['KJV'] }))).toEqual([]);
    expect(ids(await lib.search('loved', [2], { skip: ['KJV'] }))).toEqual([2]);
    // every one archived, or a name the library hasn't: as if none were
    expect(ids(await lib.search('loved', [], { skip: ['KJV', 'UKR'] }))).toEqual([2]);
    expect(ids(await lib.search('loved', [], { skip: ['XYZ', "O'K"] }))).toEqual([2]);
  });

  it('only the books asked for (1.27.0-beta.3, F1205-14); a reference goes anyway', async () => {
    const books = (r: Awaited<ReturnType<Library['search']>>) => [
      ...new Set(r.results.map((x) => x.bookNumber)),
    ];
    expect(books(await lib.search('чотири', [1]))).toEqual(expect.arrayContaining([60, 290]));
    expect(books(await lib.search('чотири', [1], { books: [[290, 290]] }))).toEqual([290]);
    expect(books(await lib.search('чотири', [1], { books: [[470, 500]] }))).toEqual([]);
    expect(
      books(await lib.search('чотири', [1], { books: [[1, 469]] })).sort((a, b) => a - b),
    ).toEqual([60, 290]);
    expect(books(await lib.search('Ів 3:16', [1], { books: [[290, 290]] }))).toEqual([500]);
  });

  it('a book named first (1.28.0-beta.4, F1221-03): «Іс: чотири», a few, a name that is no book', async () => {
    const books = (r: Awaited<ReturnType<Library['search']>>) => [
      ...new Set(r.results.map((x) => x.bookNumber)),
    ];
    const is = await lib.search('Іс: чотири', [1]);
    expect(books(is)).toEqual([290]);
    expect(is.inBooks).toEqual(['Ісая']);
    // the named book wins over the kept «Де шукати»
    expect(books(await lib.search('Іс: чотири', [1], { books: [[470, 999]] }))).toEqual([290]);
    const two = await lib.search('Нав, Іс: чотири', [1]);
    expect(books(two).sort((a, b) => a - b)).toEqual([60, 290]);
    expect(two.inBooks).toEqual(['Ісус Навин', 'Ісая']);
    // «Хтось» is no book: searched as typed, and said
    const not = await lib.search('Хтось: чотири', [1]);
    expect(not.notBook).toBe('Хтось');
    expect(not.inBooks).toBeUndefined();
    // a word inside a longer name is no book (the review): «Ісус» of «Ісус Навин»
    expect((await lib.search('Ісус: чотири', [1])).notBook).toBe('Ісус');
    // a typo is no book either: no fuzzy match here
    expect((await lib.search('Ісая: чотири', [1])).inBooks).toEqual(['Ісая']);
    expect((await lib.search('Ісаї: чотири', [1])).notBook).toBe('Ісаї');
    // «!» after a name: by meaning in that book (no model in the fixture — it says so, not a word search)
    const meant = await lib.search('Ів! любов', [1]);
    expect(meant).toMatchObject({ kind: 'meaning', missing: 'model', inBooks: ['Від Івана'] });
    expect(await lib.search('~ Ів: любов', [1])).toMatchObject({
      kind: 'meaning',
      inBooks: ['Від Івана'],
    });
  });

  it('optional tables absent → empty, not an error', async () => {
    expect(await lib.getCrossrefs(500, 3, 16)).toEqual([]);
    expect(await lib.getChapterCrossrefs(500, 3)).toEqual([]); // no table: none, no error
    expect(await lib.getCommentary(500, 3, 16)).toEqual([]);
  });
});

describe('older libraries (pre-0.3.2 schema) keep working', () => {
  it('shared FTS without the translation token, verse_strongs without lang', async () => {
    const db = new Database(':memory:');
    db.exec(`
      CREATE TABLE translations (id INTEGER PRIMARY KEY, abbr TEXT, title TEXT, language TEXT, rtl INT, has_strong INT);
      CREATE TABLE books (translation_id INT, book_number INT, short_name TEXT, long_name TEXT, color TEXT);
      CREATE TABLE book_names (translation_id INT, book_number INT, name_norm TEXT);
      CREATE TABLE verses (id INTEGER PRIMARY KEY, translation_id INT, book_number INT, chapter INT, verse INT, text TEXT, text_norm TEXT, text_raw TEXT);
      CREATE VIRTUAL TABLE verses_fts USING fts5(text_norm, content='verses', content_rowid='id', tokenize='unicode61 remove_diacritics 2');
      CREATE TABLE verse_strongs (translation_id INT, verse_id INT, strong INT);
      INSERT INTO translations VALUES (1, 'OLD', 'Old', 'uk', 0, 1), (2, 'OTHER', 'Other', 'uk', 0, 0);
      INSERT INTO books VALUES (1, 500, 'Ів', 'Від Івана', ''), (2, 500, 'Ів', 'Від Івана', '');
      INSERT INTO verses VALUES (1, 1, 500, 3, 16, 'Бог полюбив', 'бог полюбив', 'Бог <S>2316</S> полюбив'),
                                (2, 2, 500, 3, 16, 'Бог полюбив', 'бог полюбив', 'Бог полюбив');
      INSERT INTO verses_fts(verses_fts) VALUES('rebuild');
      INSERT INTO verse_strongs VALUES (1, 1, 2316);
    `);
    const old = createLibrary(betterSqliteDriver(() => db));
    expect((await old.search('полюбив', [1])).results.map((r) => r.translationId)).toEqual([1]);
    expect((await old.strongRefs('G2316', { translationId: 1 })).total).toBe(1); // lang ignored
    expect(await old.getSubheadings(1, 500, 3)).toEqual([]); // no section titles before 1.16
    expect(await old.decodeMorphology('V-AAI-3S')).toEqual([]); // nor grammar codes
    expect(await old.listSubheadingSets()).toEqual([]); // nor sets of titles (1.16.0-beta.3)
    expect(await old.getSetSubheadings(1, 500, 3)).toEqual([]);
  });
});
