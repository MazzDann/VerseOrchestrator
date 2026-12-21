import { z } from 'zod';
import { type BundleSong, type EmbedModelId, type Library, type Vars } from '@vo/shared';
import { type Slide } from './presenterBus';
import { effectiveSource } from './dataSourceStore';
import { useServer, whenBooted } from './serverStore';
import { localEngine } from './lib/engine';
import { tr } from './i18n';

/** Nullable/optional string from the API, normalized to a plain string. */
const str = () =>
  z
    .string()
    .nullish()
    .transform((v) => v ?? '');

const TranslationSchema = z.object({
  id: z.number(),
  abbr: z.string(),
  title: str(),
  language: str(),
  rtl: z.boolean(),
  hasStrong: z.boolean(),
  // archived by the operator (1.26.0-beta.2) — for the pages that have no store of theirs
  archived: z.boolean().optional(),
});
export type Translation = z.infer<typeof TranslationSchema>;

const BookSchema = z.object({
  bookNumber: z.number(),
  shortName: str(),
  longName: str(),
  color: str(),
});
export type Book = z.infer<typeof BookSchema>;

const VerseSchema = z.object({
  translationId: z.number(),
  bookNumber: z.number(),
  chapter: z.number(),
  verse: z.number(),
  text: str(),
  textRaw: z
    .string()
    .nullish()
    .transform((v) => v ?? undefined),
});
export type Verse = z.infer<typeof VerseSchema>;

const StrongDefSchema = z.object({
  dictionary: str(),
  language: str(),
  topic: str(),
  definition: str(),
});

const SearchResultSchema = VerseSchema.extend({
  longName: str(),
  shortName: str(),
  /** «~ …»: how close to the best (1.16.0-beta.4) */
  closeness: z.union([z.literal(1), z.literal(2), z.literal(3)]).optional(),
});
export type SearchResult = z.infer<typeof SearchResultSchema>;

const SearchResponseSchema = z.object({
  kind: z.enum(['reference', 'text', 'meaning', 'empty']),
  results: z.array(SearchResultSchema),
  suggestions: z.array(SearchResultSchema).optional(),
  /** «~ …» with no model, or no vectors for the translations asked (1.15.0-beta.2) */
  missing: z.enum(['model', 'vectors']).optional(),
  /** the books named in the query (1.28.0-beta.4): «1Ів! …» → [«1 Івана»]; a name that is no book */
  inBooks: z.array(z.string()).optional(),
  notBook: z.string().optional(),
});

const StrongRefsSchema = z.object({
  strong: z.number(),
  total: z.number(),
  truncated: z.boolean(),
  results: z.array(SearchResultSchema),
});

const CrossRefSchema = z.object({
  bookNumber: z.number(),
  chapter: z.number(),
  verseStart: z.number(),
  verseEnd: z.number(),
});

const CommentarySchema = z.object({ source: str(), marker: str(), text: str() });

const SongInfoSchema = z.object({
  id: z.number(),
  number: z.number().nullable(),
  title: str(),
  /** the song bundle's name (0.10.0); '' from a library built before bundles */
  bundle: z
    .string()
    .nullish()
    .transform((v) => v ?? ''),
  /** its bundle is in the archive (1.26.0-beta.2) */
  archived: z.boolean().optional(),
});
/** Songs found by meaning (1.25.0-beta.1). */
const SongMeaningSchema = z.object({
  results: z.array(
    SongInfoSchema.extend({ closeness: z.number(), stanza: z.number(), line: z.string() }),
  ),
  missing: z.enum(['model', 'vectors', 'server']).optional(),
  pending: z.object({ done: z.number(), total: z.number() }).optional(),
});
export type SongMeaning = z.infer<typeof SongMeaningSchema>;
export type SongInfo = z.infer<typeof SongInfoSchema>;
const SongBundleSchema = z.object({ name: z.string(), count: z.number() });
const DiskPartSchema = z.object({
  id: z.enum([
    'app',
    'previous',
    'updates',
    'library',
    'segments',
    'modules',
    'vectors',
    'stats',
    'models',
    'album-cache',
    'video-cache',
    'downloads',
    'images',
    'images-trash',
    'documents-trash',
    'backups',
    'backups-old',
    'logs-old',
    'data-other',
  ]),
  sub: z.string().optional(),
  bytes: z.number(),
  removable: z.boolean(),
});
export type DiskPart = z.infer<typeof DiskPartSchema>;
const LibraryStatsSchema = z.object({
  translations: z.array(
    z.object({
      id: z.number(),
      abbr: z.string(),
      title: z.string(),
      language: z.string(),
      hasStrong: z.boolean(),
      books: z.number(),
      verses: z.number(),
      words: z.number(),
      strongTags: z.number(),
      subheadings: z.number(),
    }),
  ),
  dictionaries: z.array(
    z.object({
      abbr: z.string(),
      name: z.string(),
      language: z.string(),
      strong: z.boolean(),
      entries: z.number(),
    }),
  ),
  commentaries: z.array(z.object({ source: z.string(), notes: z.number() })),
  crossReferences: z.number(),
  subheadingSets: z.array(z.object({ abbr: z.string(), title: z.string(), titles: z.number() })),
  songs: z.array(z.object({ bundle: z.string(), songs: z.number(), stanzas: z.number() })),
  documents: z.object({ documents: z.number(), units: z.number(), refs: z.number() }),
});
export type LibraryStats = z.infer<typeof LibraryStatsSchema>;
/** «Статистика показу» (1.18.0-beta.4, server/src/stats.ts): what was on screen, summed up. */
const ShownKindSchema = z.enum([
  'verses',
  'song',
  'doc',
  'text',
  'picture',
  'album',
  'video',
  'cover',
  'countdown',
  'qr',
]);
export type ShownKind = z.infer<typeof ShownKindSchema>;
const StatsSummarySchema = z.object({
  from: z.number(),
  to: z.number(),
  total: z.object({ shows: z.number(), ms: z.number(), days: z.number() }),
  kinds: z.array(z.object({ kind: ShownKindSchema, shows: z.number(), ms: z.number() })),
  songs: z.array(
    z.object({
      songId: z.number(),
      label: z.string(),
      shows: z.number(),
      ms: z.number(),
      last: z.number(),
    }),
  ),
  books: z.array(z.object({ book: z.number(), shows: z.number(), ms: z.number() })),
  passages: z.array(
    z.object({ label: z.string(), book: z.number(), shows: z.number(), last: z.number() }),
  ),
  docs: z.array(
    z.object({
      docId: z.number(),
      label: z.string(),
      shows: z.number(),
      ms: z.number(),
      last: z.number(),
    }),
  ),
  days: z.array(z.object({ day: z.string(), shows: z.number(), ms: z.number() })),
  forgotten: z.array(
    z.object({ songId: z.number(), label: z.string(), shows: z.number(), last: z.number() }),
  ),
});
export type StatsSummary = z.infer<typeof StatsSummarySchema>;
const ShownRowSchema = z.object({
  id: z.number(),
  at: z.number(),
  until: z.number().nullable(),
  kind: ShownKindSchema,
  label: z.string(),
  detail: z.string().nullable(),
  by: z.string().nullable(),
  /** time off screen in between (a «Очистити» and back): not time on screen */
  gap: z.number(),
});
export type ShownRow = z.infer<typeof ShownRowSchema>;
/** A document (1.17.0-beta.1): a file of modules/documents read into the library. */
const DocumentInfoSchema = z.object({
  id: z.number(),
  title: z.string(),
  file: z.string(),
  kind: z.string(),
  units: z.number(),
});
export type DocumentInfo = z.infer<typeof DocumentInfoSchema>;
const DocUnitSchema = z.object({
  ord: z.number(),
  kind: z.enum(['heading', 'para', 'quote', 'item']),
  level: z.number(),
  section: z.number(),
  text: z.string(),
});
export type DocUnit = z.infer<typeof DocUnitSchema>;
const DocRefSchema = z.object({
  ord: z.number(),
  pos: z.number(),
  len: z.number(),
  book: z.number(),
  chapter: z.number(),
  from: z.number(),
  to: z.number(),
});
export type DocRef = z.infer<typeof DocRefSchema>;
const DocumentDetailSchema = DocumentInfoSchema.extend({
  body: z.array(DocUnitSchema),
  /** Bible references in the units (1.17.0-beta.2); none from an older server */
  refs: z.array(DocRefSchema).default([]),
});
const DocUnitHitSchema = z.object({
  docId: z.number(),
  title: z.string(),
  ord: z.number(),
  text: z.string(),
});
export type DocUnitHit = z.infer<typeof DocUnitHitSchema>;
export type DocumentDetail = z.infer<typeof DocumentDetailSchema>;
const AnchorSchema = z.enum(['top', 'middle', 'bottom']);
/** A slide's second text box (1.2.1): a title slide's authors, a «Приспів:» label. */
const SongBoxSchema = z.object({
  text: z.string(),
  color: str(),
  align: z.enum(['left', 'center', 'right']),
  anchor: AnchorSchema,
  x: z.number(),
  y: z.number(),
  w: z.number(),
  h: z.number(),
  size: z.number(),
});
const SongStyleSchema = z
  .object({
    bg: str(),
    color: str(),
    font: str(),
    bold: z.boolean(),
    align: z.enum(['left', 'center', 'right']),
    x: z.number(),
    y: z.number(),
    w: z.number(),
    h: z.number(),
    size: z
      .number()
      .nullish()
      .transform((v) => v ?? 0),
    anchor: AnchorSchema.optional(),
    sub: SongBoxSchema.optional(),
    /** words in another colour (1.3.0): the main text with them marked, and that colour */
    second: z.object({ text: z.string(), color: str() }).optional(),
  })
  .nullable();
export type SongStyle = NonNullable<z.infer<typeof SongStyleSchema>>;
const SongDetailSchema = SongInfoSchema.extend({
  slides: z.array(z.object({ text: z.string(), style: SongStyleSchema })),
  // 1.25.0-beta.2; a server before it answers without them
  topics: z.array(z.string()).default([]),
  // the same number in the paired bundle (1.25.0-beta.4)
  other: SongInfoSchema.optional(),
});
const SongTopicCountSchema = z.object({ name: z.string(), count: z.number() });
/** A bundle's topics as «Теми набору» edits them (1.25.0-beta.2). */
const BundleTopicsSchema = z.object({
  name: z.string(),
  list: z.array(z.object({ name: z.string(), about: z.string() })),
  counts: z.record(z.number()),
  songs: z.number(),
  sorted: z.number(),
});
export type BundleTopics = z.infer<typeof BundleTopicsSchema>;
export type SongDetail = z.infer<typeof SongDetailSchema>;

/**
 * A request the server refused: the message in the reader's language, plus the status and
 * the server's key, so a page can tell one refusal from another (0.13.1: no library yet).
 */
export class ApiFailure extends Error {
  readonly status: number;
  readonly key: string | undefined;
  constructor(message: string, status: number, key?: string) {
    super(message);
    this.status = status;
    this.key = key;
  }
}

/** Human-readable failure: the server's own message, else what went wrong in plain words. */
async function failure(res: Response): Promise<Error> {
  const body = (await res.json().catch(() => ({}))) as {
    error?: string;
    key?: string;
    vars?: Vars;
  };
  // the server's messages are keys of the dictionary; one with values sends them apart (0.11.6)
  if (body.key) return new ApiFailure(tr(body.key, body.vars), res.status, body.key);
  if (body.error) return new ApiFailure(tr(body.error), res.status);
  // No JSON error body on a 5xx = the dev proxy couldn't reach the API process.
  return new ApiFailure(
    res.status >= 500
      ? tr(
          'сервер недоступний. Перевірте вікно, де запущено застосунок (start.cmd, start.sh або npm run dev)',
        )
      : tr('сервер відповів помилкою {status}', { status: res.status }),
    res.status,
  );
}

/** fetch that turns "server not running" into an actionable message. */
async function request(url: string, init?: RequestInit): Promise<Response> {
  try {
    return await fetch(url, init);
  } catch {
    throw new Error(
      tr(
        'сервер недоступний. Перевірте, чи запущено застосунок (start.cmd / start.command / ./start.sh)',
      ),
    );
  }
}

async function getJson<S extends z.ZodTypeAny>(url: string, schema: S): Promise<z.infer<S>> {
  const res = await request(url);
  if (!res.ok) throw await failure(res);
  return schema.parse(await res.json());
}

/**
 * Library reads go to the server over HTTP, or — when the data source is «у браузері» —
 * to the browser engine running the very same shared queries on SQLite-in-WASM. Both
 * paths are validated by the same schema, so the UI can't tell them apart.
 */
function fromLibrary<S extends z.ZodTypeAny>(
  schema: S,
  local: (lib: Library) => Promise<unknown>,
  url: string,
): Promise<z.infer<S>> {
  return whenBooted().then(() => readLibrary(schema, local, url));
}

function readLibrary<S extends z.ZodTypeAny>(
  schema: S,
  local: (lib: Library) => Promise<unknown>,
  url: string,
): Promise<z.infer<S>> {
  if (effectiveSource() === 'local') {
    return localEngine
      .whenReady()
      .then(() => local(localEngine.library()))
      .then((r) => schema.parse(r));
  }
  return getJson(url, schema);
}

const SegmentInfoSchema = z.object({
  file: z.string(),
  kind: z.enum(['translation', 'dictionary', 'study', 'songs', 'docs', 'vectors']),
  id: z.number().optional(),
  abbr: z.string(),
  title: z.string(),
  language: z.string(),
  items: z.number(),
  bytes: z.number(),
  rawBytes: z.number(),
  sha256: z.string(),
});
export type SegmentInfo = z.infer<typeof SegmentInfoSchema>;
/** Static segments folder of a server-less deployment (next to index.html). */
const STATIC_SEGMENTS = `${import.meta.env.BASE_URL}segments/`;
/** Where segment files are fetched from — follows where the manifest was found. */
let segmentBase = '/api/segments/';

async function staticManifest() {
  const res = await fetch(`${STATIC_SEGMENTS}manifest.json`);
  // a dev server answers unknown paths with index.html — only JSON counts
  if (!res.ok || !(res.headers.get('content-type') ?? '').includes('json')) {
    throw new Error(tr('Сегментів немає ні на сервері, ні поруч із застосунком'));
  }
  const m = SegmentManifestSchema.parse(await res.json());
  segmentBase = STATIC_SEGMENTS;
  return m;
}

export const SegmentManifestSchema = z.object({
  format: z.number(),
  createdAt: z.string(),
  segments: z.array(SegmentInfoSchema),
});

/** Marks a state-changing request from the control UI; the server rejects writes
 * without it (it forces a CORS preflight, so other sites can't forge them). */
const CONTROL_HEADERS = { 'X-VO-Control': '1' };

const RemoteCommandSchema = z.enum([
  'next',
  'prev',
  'blank',
  'black',
  'show',
  'pick',
  'songs',
  'playlist',
  'queue',
  'cover',
  'countdown',
  'timer',
  'documents',
]);
export type RemoteCommand = z.infer<typeof RemoteCommandSchema>;
/** A phone (`/remote`, a QR) or a control window on another computer (`/desk`, 1.9.0-beta.10). */
const PairingKindSchema = z.enum(['phone', 'desk']).catch('phone');
export type PairingKind = z.infer<typeof PairingKindSchema>;
const PairingSchema = z.object({
  id: z.string(),
  name: z.string(),
  // a server before 1.9.0-beta.10 sends none: a phone
  kind: PairingKindSchema.optional().transform((k) => k ?? 'phone'),
  // a permission of a newer version (a server updated under an open window) is left out, not a
  // broken list of remotes (1.11.0-beta.2 review)
  allowed: z
    .array(z.string())
    .transform((a) =>
      a.filter((c): c is RemoteCommand => RemoteCommandSchema.safeParse(c).success),
    ),
  createdAt: z.number(),
  lastSeen: z.number().nullable(),
  online: z.boolean(),
});
export type Pairing = z.infer<typeof PairingSchema>;

/** The standby waiter (server/src/standby.ts) and its autostart — GET/PUT /api/standby. */
/** The UI state kept in data/ (0.7.4): each store's persisted JSON with its save time. */
const UiEntrySchema = z.object({ value: z.string(), at: z.number() });
const UiStateSchema = z.object({
  'vo:settings': UiEntrySchema.optional(),
  'vo:playlist': UiEntrySchema.optional(),
});
export type UiState = z.infer<typeof UiStateSchema>;
export type UiEntry = z.infer<typeof UiEntrySchema>;

const StandbySchema = z.object({
  /** the port the app answers on now; `port` is the setting (absent: an older server) */
  runsOn: z.number().optional(),
  enabled: z.boolean(),
  supported: z.boolean(),
  port: z.number(),
  idleMinutes: z.number(),
  waiter: z
    .object({
      state: z.string(),
      appPort: z.number().nullable().optional(),
      rssBytes: z.number().optional(),
      retiring: z.boolean().optional(),
      openSockets: z.number().optional(),
    })
    .nullable(),
  underWaiter: z.boolean(),
  urls: z.object({ local: z.string(), lan: z.array(z.string()) }),
  relaunching: z.boolean().optional(),
});
export type StandbyStatus = z.infer<typeof StandbySchema>;

/** «Відкривати вікно керування в…» (server/src/browsers.ts): 'system' or a browser's id. */
const LaunchSchema = z.object({ browser: z.string(), appWindow: z.boolean() });
export type LaunchSettings = z.infer<typeof LaunchSchema>;
export const DEFAULT_LAUNCH: LaunchSettings = { browser: 'system', appWindow: false };

const ServerSettingsSchema = z.object({
  version: z.number(),
  remotes: z.object({ persist: z.boolean() }),
  updates: z.object({
    check: z.boolean(),
    /** «Канал» (1.8.11); absent until chosen — the server follows the installed version */
    channel: z.enum(['stable', 'beta']).optional(),
  }),
  launch: LaunchSchema.catch(DEFAULT_LAUNCH),
  /** «Робити копії автоматично» (1.12.0-beta.3); an older server has none: on */
  backups: z.object({ auto: z.boolean() }).catch({ auto: true }),
});

/** The browsers the server knows, and which of them are on this computer (GET /api/browsers). */
const BrowsersSchema = z.object({
  browsers: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      installed: z.boolean(),
      appWindow: z.boolean(),
    }),
  ),
});
export type BrowserListing = z.infer<typeof BrowsersSchema>['browsers'][number];

/** Is there a newer version (1.0.0, server/src/updates.ts)? */
const UpdateStateSchema = z.object({
  current: z.string(),
  /** «Стабільний»: regular releases; «Бета» (1.8.11): pre-releases too */
  channel: z.enum(['stable', 'beta']),
  install: z.enum(['release', 'source']),
  enabled: z.boolean(),
  checkedAt: z.number().nullable(),
  latest: z
    .object({
      version: z.string(),
      url: z.string(),
      publishedAt: z.string(),
      prerelease: z.boolean(),
      asset: z.object({ name: z.string(), url: z.string(), size: z.number() }).nullable(),
      sums: z.string().nullable().optional(),
    })
    .nullable(),
  available: z.boolean(),
  /**
   * an older version chosen over the newest release (1.6.3): no reminder of what it skipped —
   * «Поточний реліз» is the way back
   */
  pinned: z.boolean().optional(),
  error: z.string().nullable(),
  /** GitHub asked to wait till then (1.26.0-beta.1) */
  waitUntil: z.number().nullable().optional(),
  /** installing (server/src/installer.ts) — only a copy from a release archive */
  installer: z
    .object({
      phase: z.enum(['idle', 'download', 'verify', 'unpack', 'ready', 'restarting', 'error']),
      version: z.string().nullable(),
      received: z.number(),
      total: z.number(),
      error: z.string().nullable(),
      vars: z.record(z.string(), z.string()).optional(),
    })
    .nullable()
    .optional(),
  /** how the last update went (server/src/swap.ts), for a day */
  lastUpdate: z
    .object({
      ok: z.boolean(),
      from: z.string(),
      to: z.string(),
      at: z.number(),
      error: z.string().optional(),
      /** a new version, or back to the one before (1.4.0) */
      kind: z.enum(['update', 'rollback']).optional(),
    })
    .nullable()
    .optional(),
  /** what came with the versions the last update brought (1.27.0-beta.4), newest first */
  whatsNew: z
    .array(z.object({ version: z.string(), uk: z.array(z.string()), en: z.array(z.string()) }))
    .nullish(),
  /** the version the last update left behind, to go back to (1.4.0) */
  previous: z.string().nullish(),
  /** …and whether it has «Повернути версію» of its own (1.4.0 or later; 1.4.1) */
  previousHasRollback: z.boolean().nullish(),
  /** the version left can update back by itself here (Windows: 1.8.8 or later) — said before going */
  previousUpdatesBack: z.boolean().nullish(),
  /** every release of the channel, newest first: the dropdown (1.6.2) — a release copy only */
  versions: z
    .array(
      z.object({
        version: z.string(),
        url: z.string(),
        publishedAt: z.string(),
        /** the archive for this system, bytes (0: none) */
        size: z.number(),
        /** it has an archive for this system and a checksum file */
        installable: z.boolean(),
        /** it has «Повернути версію» of its own (1.4.0 or later) */
        selfReturn: z.boolean(),
        /** once installed here it can update back (Windows: 1.8.8 or later); absent: yes */
        updatesBack: z.boolean().optional(),
        /** a beta (1.8.11) */
        prerelease: z.boolean().optional(),
      }),
    )
    .optional(),
});
export type UpdateState = z.infer<typeof UpdateStateSchema>;

/** Where a copy of the repository stands against its upstream (upd2, 1.6.1, server/src/gitSync.ts). */
const GitSyncSchema = z.object({
  branch: z.string().nullable(),
  upstream: z.string().nullable(),
  ahead: z.number(),
  behind: z.number(),
  clean: z.boolean(),
  midway: z.boolean(),
  fetchedAt: z.number().nullable(),
  /** dictionary keys: the last fetch/pull failed; a pull would need the operator */
  error: z.string().nullable(),
  detail: z.string().nullable(),
  why: z.string().nullable(),
});
export type GitSync = z.infer<typeof GitSyncSchema>;

/** A copy of the repository: has its code changed under it (upd2, 1.6.0, server/src/codeChange.ts)? */
const CodeStateSchema = z.object({
  changed: z.boolean(),
  from: z.string(),
  to: z.string(),
  restarting: z.boolean(),
  /** missing from a server of 1.6.0 */
  git: GitSyncSchema.optional(),
});
export type CodeState = z.infer<typeof CodeStateSchema>;

/** A picture as the server lists it (1.5.0, server/src/images.ts `imageEntry`). */
const ImageSchema = z.object({
  id: z.string(),
  name: z.string(),
  w: z.number(),
  h: z.number(),
  size: z.number(),
  added: z.string(),
  /** the file for the screen */
  src: z.string(),
  /** the small one, for the phones and the thumbnails */
  small: z.string(),
  /** a found picture's author · licence · source (1.19.0-beta.9) */
  credit: z.string().optional(),
});
export type ImageInfo = z.infer<typeof ImageSchema>;

/** A free picture a search found (1.19.0-beta.9, server/src/imageSearch.ts FoundImage). */
const FoundImageSchema = z.object({
  id: z.string(),
  title: z.string(),
  thumb: z.string(),
  url: z.string(),
  w: z.number(),
  h: z.number(),
  author: z.string(),
  license: z.string(),
  page: z.string(),
  source: z.enum(['commons', 'openverse']),
  credit: z.string(),
});
export type FoundImage = z.infer<typeof FoundImageSchema>;
const FoundImagesSchema = z.object({ images: z.array(FoundImageSchema), more: z.boolean() });

/** An album as the server lists it (1.8.12, server/src/albums.ts `albumEntry`). */
const AlbumSchema = z.object({
  id: z.string(),
  name: z.string(),
  /** the folder on this computer */
  path: z.string(),
  added: z.string(),
  /** the folder can't be used here: not there (moved, a drive taken out) — or `denied` */
  missing: z.boolean(),
  /**
   * why it's `missing`: the system won't open the folder (macOS privacy, rights) — there, no
   * photos served. Words before `missing`: where to allow it, not «plug the drive in»
   */
  denied: z.boolean().optional(),
  /** added on another computer (a Windows path on a Mac, or back): missing here, kept there */
  elsewhere: z.boolean().optional(),
  count: z.number(),
  /** HEIC photos among them: shown once the control window converted each (1.14.0-beta.2) */
  heic: z.number(),
  /** more than 5 000 photos: the rest left out */
  truncated: z.boolean(),
  /** in folder order, with the album asked for by id */
  photos: z
    .array(
      z.object({
        name: z.string(),
        src: z.string(),
        /** for the phones (1.8.12-beta.2): the small copy, the photo itself until there is one */
        small: z.string().optional(),
        /** no small copy yet: the control window draws one */
        needsSmall: z.boolean().optional(),
        /** the photo's version the copy is drawn of (sent back with it) */
        v: z.string().optional(),
        /** an iPhone photo (1.14.0-beta.2): `ready` once its view copy is made */
        heic: z.boolean().optional(),
        ready: z.boolean().optional(),
      }),
    )
    .optional(),
});
export type AlbumInfo = z.infer<typeof AlbumSchema>;

/** The folder picker (server/src/albums.ts `browse`). */
const FolderListSchema = z.object({
  path: z.string().nullable(),
  /** a pasted path named this file: its folder is shown */
  file: z.string().optional(),
  parent: z.string().nullable(),
  folders: z.array(
    z.object({
      name: z.string(),
      path: z.string(),
      kind: z.enum(['home', 'pictures', 'drive']).optional(),
    }),
  ),
  photos: z.number(),
  heic: z.number(),
  denied: z.boolean().optional(),
  /** with `files: 'video'` (1.8.12-beta.3): the folder's video files, and those browsers can't play */
  videos: z.array(z.object({ name: z.string(), path: z.string(), size: z.number() })).optional(),
  unplayable: z.number().optional(),
});
export type FolderList = z.infer<typeof FolderListSchema>;

/** A video as the server lists it (1.8.12-beta.3, server/src/videos.ts `videoEntry`). */
const VideoSchema = z.object({
  id: z.string(),
  name: z.string(),
  path: z.string(),
  added: z.string(),
  /** the file can't be used here: not there, not a video — or `denied` */
  missing: z.boolean(),
  /** why it's `missing`: the system won't open the file (macOS privacy, rights) — not served */
  denied: z.boolean().optional(),
  /** added on another computer (a Windows path on a Mac, or back): missing here, kept there */
  elsewhere: z.boolean().optional(),
  size: z.number(),
  /** the file's version a poster is drawn of */
  v: z.string().optional(),
  /** the file (this machine's windows only) and the poster (the phones) */
  src: z.string(),
  poster: z.string(),
  hasPoster: z.boolean(),
  /** downloaded by the app from a link (1.19.0-beta.8): its file goes with it */
  downloaded: z.boolean().optional(),
  /** a YouTube video (1.19.0-beta.6): its id — no file; `duration` read when it was added (0: unknown) */
  youtube: z.string().optional(),
  duration: z.number().optional(),
});
export type VideoInfo = z.infer<typeof VideoSchema>;

/** A video downloaded from a link (1.19.0-beta.8, server/src/videoDownload.ts). */
const VideoDownloadSchema = z.object({
  id: z.string(),
  url: z.string(),
  name: z.string(),
  got: z.number(),
  total: z.number(),
  state: z.enum(['running', 'done', 'failed', 'stopped']),
  failure: z.enum(['page', 'type', 'size', 'failed', 'disk']).optional(),
  status: z.number().optional(),
  video: z.object({ id: z.string(), name: z.string() }).passthrough().optional(),
});
export type VideoDownload = z.infer<typeof VideoDownloadSchema>;

/** What a backup holds (1.5.0, server/src/backup.ts `BackupSummary`). */
const BackupSummarySchema = z.object({
  app: z.string(),
  created: z.string(),
  settings: z.boolean(),
  /** 1.12.0-beta.4: the running order and the programs are there (a part of their own) */
  playlist: z.boolean().optional(),
  programs: z.number(),
  items: z.number(),
  bundles: z.array(z.string()),
  pictures: z.number(),
  /** 1.12.0-beta.3: false — made without the pictures; this copy's stay as they are */
  withPictures: z.boolean().optional(),
  /** 1.12.0-beta.3: the start settings it carries */
  start: z.object({ browser: z.string(), port: z.number() }).nullable().optional(),
  /** the checked file's id: the restore names it */
  id: z.string().optional(),
});
export type BackupSummary = z.infer<typeof BackupSummarySchema>;

/** The parts a restore puts in place (1.12.0-beta.4, server/src/backup.ts `RestoreParts`). */
export interface RestoreParts {
  look: boolean;
  programs: boolean;
  songs: boolean;
  pictures: boolean;
  start: boolean;
}

/** An automatic backup (1.12.0-beta.3, server/src/autoBackup.ts `AutoBackup`). */
const AutoBackupSchema = z.object({
  name: z.string(),
  kind: z.enum(['daily', 'update']),
  created: z.string(),
  app: z.string(),
  to: z.string().optional(),
  size: z.number(),
  pictures: z.boolean(),
});
export type AutoBackup = z.infer<typeof AutoBackupSchema>;

/** Another copy of the app on this computer (1.12.0-beta.2, server/src/otherCopy.ts `CopyInfo`). */
const CopyInfoSchema = z.object({
  folder: z.string(),
  dataDir: z.string(),
  version: z.string().nullable(),
  /** an app folder is there: only then are its pairings offered */
  app: z.boolean(),
  running: z.boolean(),
  newer: z.boolean(),
  changed: z.number().nullable(),
  browser: z.string().nullable(),
  settings: z.boolean(),
  look: z.boolean(),
  pairings: z.number(),
  pairingNames: z.array(z.string()),
  bundles: z.number(),
  pictures: z.number(),
  programs: z.number(),
  albums: z.number(),
  videos: z.number(),
});
export type CopyInfo = z.infer<typeof CopyInfoSchema>;
export interface CopyParts {
  things: boolean;
  launch: boolean;
  pairings: boolean;
}

/**
 * The archived names a search leaves out or puts last (1.26.0-beta.2): the control window says its own
 * (an empty list too); a page that says none gets the operator's, from the server's copy of the settings.
 */
const skipParam = (skip?: readonly string[]): string =>
  // one value: Express makes an object of more than 20 repeated ones
  skip ? `&skip=${encodeURIComponent(JSON.stringify(skip))}` : '';

export const api = {
  // --- Library reads: server or browser engine (see fromLibrary) ---
  translations: () =>
    fromLibrary(z.array(TranslationSchema), (l) => l.getTranslations(), '/api/translations'),
  books: (id: number) =>
    fromLibrary(z.array(BookSchema), (l) => l.getBooks(id), `/api/translations/${id}/books`),
  chapters: (id: number, book: number) =>
    fromLibrary(
      z.array(z.number()),
      (l) => l.getChapters(id, book),
      `/api/translations/${id}/books/${book}/chapters`,
    ),
  /** Chapter lengths that align numberings (1.8.12-beta.5, shared versification.ts). */
  profiles: (translationIds: number[], books: number[]) =>
    fromLibrary(
      z.array(
        z.object({
          translationId: z.number(),
          bookNumber: z.number(),
          chapter: z.number(),
          verses: z.number(),
        }),
      ),
      (l) => l.chapterProfiles(translationIds, books),
      `/api/profiles?translations=${translationIds.join(',')}&books=${books.join(',')}`,
    ),
  /** a chapter's section titles (1.16.0-beta.2); an older server has none to give */
  subheadings: (id: number, book: number, chapter: number) =>
    fromLibrary(
      z.array(z.object({ verse: z.number(), title: z.string() })),
      (l) => l.getSubheadings(id, book, chapter),
      `/api/translations/${id}/books/${book}/chapters/${chapter}/subheadings`,
    ).catch(() => []),
  /** the section-title sets (1.16.0-beta.3); an older server has none */
  subheadingSets: () =>
    fromLibrary(
      z.array(
        z.object({
          id: z.number(),
          abbr: z.string(),
          title: z.string(),
          language: z.string(),
          titles: z.number(),
        }),
      ),
      (l) => l.listSubheadingSets(),
      '/api/subheading-sets',
    ).catch(() => []),
  /** «Статистика бібліотеки» (1.18.0-beta.5): what the library holds — the server's, or this browser's. */
  libraryStats: () =>
    fromLibrary(LibraryStatsSchema, (l) => l.libraryStats(), '/api/library/stats'),
  setSubheadings: (id: number, book: number, chapter: number) =>
    fromLibrary(
      z.array(z.object({ verse: z.number(), title: z.string() })),
      (l) => l.getSetSubheadings(id, book, chapter),
      `/api/subheading-sets/${id}/books/${book}/chapters/${chapter}`,
    ).catch(() => []),
  verses: (id: number, book: number, chapter: number) =>
    fromLibrary(
      z.array(VerseSchema),
      (l) => l.getVerses(id, book, chapter),
      `/api/translations/${id}/books/${book}/chapters/${chapter}/verses`,
    ),
  /** `inOrder`: «По порядку» (1.23.0-beta.4) — the words in the order typed */
  search: (
    q: string,
    translationIds: number[],
    opts: {
      inOrder?: boolean;
      skip?: readonly string[];
      books?: readonly (readonly [number, number])[];
    } = {},
  ) =>
    fromLibrary(
      SearchResponseSchema,
      (l) => l.search(q, translationIds, opts),
      `/api/search?q=${encodeURIComponent(q)}&translations=${translationIds.join(',')}${opts.inOrder ? '&order=1' : ''}${skipParam(opts.skip)}${opts.books?.length ? `&books=${opts.books.map((r) => r.join('-')).join(',')}` : ''}`,
    ),
  strong: (num: string, book?: number) =>
    fromLibrary(
      z.array(StrongDefSchema),
      (l) => l.lookupStrong(num, book),
      `/api/strong/${encodeURIComponent(num)}${book != null ? `?book=${book}` : ''}`,
    ),
  /** a grammar code explained (1.16.0-beta.2); an older server has nothing to say */
  morphology: (code: string) =>
    fromLibrary(
      z.array(z.object({ dictionary: z.string(), meaning: z.string() })),
      (l) => l.decodeMorphology(code),
      `/api/morphology/${encodeURIComponent(code)}`,
    ).catch(() => []),
  strongRefs: (num: string, opts?: { translationId?: number; limit?: number }) => {
    const params = new URLSearchParams();
    if (opts?.translationId != null) params.set('translation', String(opts.translationId));
    if (opts?.limit != null) params.set('limit', String(opts.limit));
    const qs = params.toString();
    return fromLibrary(
      StrongRefsSchema,
      (l) => l.strongRefs(num, opts),
      `/api/strong/${encodeURIComponent(num)}/refs${qs ? `?${qs}` : ''}`,
    );
  },
  dict: (word: string) =>
    fromLibrary(
      z.array(StrongDefSchema),
      (l) => l.lookupWord(word),
      `/api/dict?q=${encodeURIComponent(word)}`,
    ),
  crossrefs: (book: number, chapter: number, verse: number) =>
    fromLibrary(
      z.array(CrossRefSchema),
      (l) => l.getCrossrefs(book, chapter, verse),
      `/api/crossrefs?book=${book}&chapter=${chapter}&verse=${verse}`,
    ),
  /** a chapter's cross-references in one read (1.23.0-beta.6, F1114-15) */
  chapterCrossrefs: (book: number, chapter: number) =>
    fromLibrary(
      z.array(CrossRefSchema.extend({ verse: z.number() })),
      (l) => l.getChapterCrossrefs(book, chapter),
      `/api/crossrefs/chapter?book=${book}&chapter=${chapter}`,
    ),
  commentary: (book: number, chapter: number, verse: number) =>
    fromLibrary(
      z.array(CommentarySchema),
      (l) => l.getCommentary(book, chapter, verse),
      `/api/commentary?book=${book}&chapter=${chapter}&verse=${verse}`,
    ),
  songs: (q: string, bundle?: string, topic?: string, skip?: readonly string[]) =>
    fromLibrary(
      z.array(SongInfoSchema),
      (l) => l.searchSongs(q, 60, bundle, topic, skip),
      `/api/songs?q=${encodeURIComponent(q)}${bundle ? `&bundle=${encodeURIComponent(bundle)}` : ''}${topic ? `&topic=${encodeURIComponent(topic)}` : ''}${skipParam(skip)}`,
    ),
  /** The topics the songs hold (1.25.0-beta.2), of one bundle or all, with their song counts. */
  songTopics: (bundle?: string) =>
    fromLibrary(
      z.array(SongTopicCountSchema),
      (l) => l.listSongTopics(bundle),
      `/api/songs/topics${bundle ? `?bundle=${encodeURIComponent(bundle)}` : ''}`,
    ),
  /**
   * Songs by meaning (1.25.0-beta.1): «~ спасіння» in «Презентації». The browser engines have no
   * song vectors (`missing: 'server'`); `pending`: the server is still making them.
   */
  songsByMeaning: (q: string, bundle?: string, skip?: readonly string[]) =>
    fromLibrary(
      SongMeaningSchema,
      (l) => l.searchSongsByMeaning(q, bundle, skip),
      `/api/songs/meaning?q=${encodeURIComponent(q)}${bundle ? `&bundle=${encodeURIComponent(bundle)}` : ''}${skipParam(skip)}`,
    ),
  /**
   * «~ тема» in «Історія» (1.25.0-beta.3): the passages and songs ever shown, the nearest first —
   * from the server's show history (data/stats.db); `ids`: the translations, the first leads.
   */
  shownByMeaning: (q: string, ids: number[]) =>
    getJson(
      `/api/stats/meaning?q=${encodeURIComponent(q)}&t=${ids.join(',')}`,
      z.object({
        results: z.array(
          z.object({
            kind: z.enum(['verses', 'song']),
            label: z.string(),
            shows: z.number(),
            last: z.number(),
            book: z.number().optional(),
            chapter: z.number().optional(),
            from: z.number().optional(),
            to: z.number().optional(),
            songId: z.number().optional(),
            closeness: z.number(),
            translationId: z.number().optional(),
          }),
        ),
        missing: z.enum(['model', 'vectors', 'server']).optional(),
      }),
    ),
  /** The song bundles in the library, with their song counts (0.10.0). */
  songBundles: () =>
    fromLibrary(z.array(SongBundleSchema), (l) => l.listSongBundles(), '/api/song-bundles'),
  song: (id: number) =>
    fromLibrary(
      SongDetailSchema,
      async (l) => {
        const song = await l.getSong(id);
        if (!song) throw new Error(tr('Презентацію не знайдено'));
        return song;
      },
      `/api/songs/${id}`,
    ),
  /** The documents (1.17.0-beta.1), by title. */
  documents: () =>
    fromLibrary(z.array(DocumentInfoSchema), (l) => l.listDocuments(), '/api/documents'),
  document: (id: number) =>
    fromLibrary(
      DocumentDetailSchema,
      async (l) => {
        const doc = await l.getDocument(id);
        if (!doc) throw new Error(tr('Документ не знайдено — можливо, файл прибрали з папки'));
        return doc;
      },
      `/api/documents/${id}`,
    ),
  /**
   * The documents read on a speaker remote (1.18.0-beta.7): the phone's token in a header — the
   * server gives them only to a pairing allowed «Документи» (guards.ts requireLocalOrRemote).
   */
  remoteDocuments: async (token: string) => {
    const res = await request('/api/documents', { headers: { 'X-VO-Remote': token } });
    if (!res.ok) throw await failure(res);
    return z.array(DocumentInfoSchema).parse(await res.json());
  },
  remoteDocument: async (token: string, id: number) => {
    const res = await request('/api/documents/' + id, { headers: { 'X-VO-Remote': token } });
    if (!res.ok) throw await failure(res);
    return DocumentDetailSchema.parse(await res.json());
  },
  /** Units holding every word of the query (1.17.0-beta.2). */
  searchDocuments: (q: string) =>
    fromLibrary(
      z.array(DocUnitHitSchema),
      (l) => l.searchDocuments(q),
      `/api/documents/search?q=${encodeURIComponent(q)}`,
    ),
  /** The documents' units that cite a verse (or a chapter). */
  documentsCiting: (book: number, chapter: number, verse?: number) =>
    fromLibrary(
      z.array(DocUnitHitSchema),
      (l) => l.documentsCiting(book, chapter, verse),
      `/api/documents/citing?book=${book}&chapter=${chapter}${verse != null ? `&verse=${verse}` : ''}`,
    ),
  // --- Library segments for the browser engine (server/src/index.ts) ---
  /**
   * The segment manifest: from the API, or — on a static deployment with no server — from
   * the `segments/` folder published next to the app (npm run build:static). Segment files
   * are then fetched from wherever the manifest came from.
   */
  segments: async () => {
    // Known server-less: go straight to the static folder (no doomed /api request).
    if (useServer.getState().available === false) return staticManifest();
    try {
      const m = await getJson('/api/segments', SegmentManifestSchema);
      segmentBase = '/api/segments/';
      return m;
    } catch (apiErr) {
      return staticManifest().catch(() => {
        throw apiErr;
      });
    }
  },
  segmentBytes: async (file: string): Promise<ArrayBuffer> => {
    const res = await request(`${segmentBase}${encodeURIComponent(file)}`);
    if (!res.ok) throw await failure(res);
    return res.arrayBuffer();
  },
  // Audience follow-along relay (server-side in-memory state polled by phones).
  livePost: async (slide: Slide): Promise<void> => {
    await fetch('/api/live', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...CONTROL_HEADERS },
      body: JSON.stringify(slide),
    }).catch(() => {
      /* best-effort; phones poll and will catch up */
    });
  },
  live: () =>
    getJson(
      '/api/live',
      z.object({
        version: z.number(),
        slide: z.any().nullable(),
        paused: z.boolean().optional(),
        // the hub's clock (1.7.3)
        now: z.number().optional(),
      }),
    ),
  /** Follow-along switched off: phones show «paused» instead of the last slide. */
  livePause: async (): Promise<void> => {
    await fetch('/api/live/pause', { method: 'POST', headers: CONTROL_HEADERS }).catch(() => {
      /* best-effort, like livePost */
    });
  },
  /**
   * An output window opened, moved or changed full screen (F1005-05): the server keeps the output
   * windows out of Windows «Peek» (server/src/peekGuard.ts). Best-effort: a server without it,
   * «у браузері» without a server — nothing to do.
   */
  peekGuard: async (): Promise<'queued' | 'off' | 'gone' | 'retry'> => {
    try {
      const res = await fetch('/api/windows/peek-guard', {
        method: 'POST',
        headers: CONTROL_HEADERS,
      });
      // a server without it (an older one, «у браузері»): ask no more
      if (res.status === 404 || res.status === 405) return 'gone';
      if (!res.ok) return 'retry';
      const body = (await res.json().catch(() => null)) as { state?: unknown } | null;
      return body?.state === 'off' ? 'off' : 'queued';
    } catch {
      return 'retry'; // no answer (the server restarting): the next change asks again
    }
  },
  // `local` (1.9.0-beta.10): this page runs on the computer with the app (absent before: yes)
  host: () =>
    getJson('/api/host', z.object({ ips: z.array(z.string()), local: z.boolean().default(true) })),
  // Speaker remotes (server/src/remote.ts). The token comes back ONLY from create.
  remotes: () => getJson('/api/remote', z.array(PairingSchema)),
  createRemote: async (name: string, allowed: RemoteCommand[], kind: PairingKind = 'phone') => {
    const res = await request('/api/remote', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...CONTROL_HEADERS },
      body: JSON.stringify({ name, allowed, kind }),
    });
    if (!res.ok) throw await failure(res);
    return z
      .object({
        id: z.string(),
        name: z.string(),
        kind: PairingKindSchema.optional().transform((k) => k ?? 'phone'),
        allowed: z.array(RemoteCommandSchema),
        token: z.string(),
      })
      .parse(await res.json());
  },
  /** What an existing remote may do (0.6.0); its open page updates at once. */
  updateRemote: async (id: string, allowed: RemoteCommand[]) => {
    const res = await request(`/api/remote/${encodeURIComponent(id)}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', ...CONTROL_HEADERS },
      body: JSON.stringify({ allowed }),
    });
    if (!res.ok) throw await failure(res);
    return z
      .object({ id: z.string(), name: z.string(), allowed: z.array(RemoteCommandSchema) })
      .parse(await res.json());
  },
  /** New code for an existing remote: the phone holding the old one loses control. */
  reissueRemote: async (id: string) => {
    const res = await request(`/api/remote/${encodeURIComponent(id)}/reissue`, {
      method: 'POST',
      headers: CONTROL_HEADERS,
    });
    if (!res.ok) throw await failure(res);
    return z
      .object({
        id: z.string(),
        name: z.string(),
        kind: PairingKindSchema.optional().transform((k) => k ?? 'phone'),
        token: z.string(),
      })
      .parse(await res.json());
  },
  /** Server options (data/settings.json) — not secrets. */
  serverSettings: () => getJson('/api/server-settings', ServerSettingsSchema),
  /** «Окремий застосунок» (1.18.0-beta.1, server/src/desktopShell.ts): the desktop app next to app/ */
  desktop: () => getJson('/api/desktop', DesktopStateSchema),
  installDesktop: () => sendDesktop('/api/desktop/install'),
  openDesktop: () => sendDesktop('/api/desktop/open'),
  diagnostics: fetchDiagnostics,
  /** The browsers on this computer, for «Відкривати вікно керування в…». */
  browsers: () => getJson('/api/browsers', BrowsersSchema),
  /**
   * «Відкрити в {browser} зараз»: the server opens this page's control window in the chosen
   * browser, with a one-time token that puts it in charge (server/src/handover.ts).
   */
  openControlWindow: async (origin: string) => {
    const res = await request('/api/control-window/open', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...CONTROL_HEADERS },
      body: JSON.stringify({ origin }),
    });
    if (!res.ok) throw await failure(res);
    return z.object({ ok: z.literal(true), browser: z.string() }).parse(await res.json());
  },
  /** Is the token this control window was opened with still good (not used, not expired)? */
  checkHandover: async (token: string) => {
    const res = await request('/api/control-window/handover', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...CONTROL_HEADERS },
      body: JSON.stringify({ token }),
    });
    if (!res.ok) throw await failure(res);
    return z.object({ valid: z.boolean() }).parse(await res.json());
  },
  /** `fresh`: «Оновлення» is in sight — the server asks GitHub on an answer over ten minutes old (1.12.3) */
  update: (fresh = false) => getJson(`/api/update${fresh ? '?fresh=1' : ''}`, UpdateStateSchema),
  /** «Перевірити зараз»: the releases — and, for a copy of the repository, its upstream (1.6.1). */
  checkUpdate: async () => {
    const res = await request('/api/update/check', { method: 'POST', headers: CONTROL_HEADERS });
    if (!res.ok) throw await failure(res);
    return UpdateStateSchema.extend({ git: GitSyncSchema.optional() }).parse(await res.json());
  },
  /**
   * Download, check and unpack a version next to this one — the newest, or the one picked in the
   * dropdown, older too (1.6.2); the page follows the phases.
   */
  downloadUpdate: async (version?: string) => {
    const res = await request('/api/update/download', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...CONTROL_HEADERS },
      body: JSON.stringify(version ? { version } : {}),
    });
    if (!res.ok) throw await failure(res);
    return UpdateStateSchema.parse(await res.json());
  },
  /** «Повернути попередню версію» (1.4.0): restart as the version the last update replaced. */
  rollbackUpdate: async () => {
    const res = await request('/api/update/rollback', {
      method: 'POST',
      headers: CONTROL_HEADERS,
    });
    if (!res.ok) throw await failure(res);
    return z.object({ from: z.string(), to: z.string() }).parse(await res.json());
  },
  /**
   * null: a release copy (it updates by «Завантажити оновлення»), or a copy of the repository that
   * can't restart itself — not started by the start file (`npm run dev`), or git didn't answer.
   */
  codeState: () => getJson('/api/update/code', CodeStateSchema.nullable()),
  /** «Отримати оновлення» (1.6.1): fetch and fast-forward; how many commits came, and the new state. */
  pullUpdates: async () => {
    const res = await request('/api/update/pull', { method: 'POST', headers: CONTROL_HEADERS });
    if (!res.ok) throw await failure(res);
    return z
      .object({ pulled: z.number(), code: CodeStateSchema.nullable() })
      .parse(await res.json());
  },
  /** A copy of the repository starts again with its new code; the app goes away for a while. */
  relaunch: async () => {
    const res = await request('/api/update/relaunch', { method: 'POST', headers: CONTROL_HEADERS });
    if (!res.ok) throw await failure(res);
    return z.object({ from: z.string(), boot: z.string() }).parse(await res.json());
  },
  /** Restart into the downloaded version; the app goes away for a while. */
  restartForUpdate: async () => {
    const res = await request('/api/update/restart', { method: 'POST', headers: CONTROL_HEADERS });
    if (!res.ok) throw await failure(res);
    return z.object({ from: z.string(), to: z.string() }).parse(await res.json());
  },
  /** «Резервна копія» (1.5.0): the backup .zip and the name the server gives it. */
  /** `pictures: false` (1.12.0-beta.4): without the pictures — when they'd pass 1 GB. */
  downloadBackup: async (pictures = true) => {
    const res = await request(pictures ? '/api/backup' : '/api/backup?pictures=0', {
      headers: CONTROL_HEADERS,
    });
    if (!res.ok) throw await failure(res);
    const name =
      /filename="([^"]+)"/.exec(res.headers.get('content-disposition') ?? '')?.[1] ??
      'VerseOrchestrator-backup.zip';
    return { blob: await res.blob(), name };
  },
  /** Send a backup file to restore: the server reads it and says what it holds. */
  checkBackup: async (file: File) => {
    const res = await request('/api/backup/check', {
      method: 'POST',
      headers: { 'Content-Type': 'application/zip', ...CONTROL_HEADERS },
      body: file,
    });
    if (!res.ok) throw await failure(res);
    return BackupSummarySchema.parse(await res.json());
  },
  /** Restore the checked file `id` (checkBackup); another one checked since is refused. */
  /** `parts` (1.12.0-beta.4): what to put in place; none given: all of it. */
  restoreBackup: async (id: string, parts?: RestoreParts) => {
    const res = await request('/api/backup/restore', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...CONTROL_HEADERS },
      body: JSON.stringify(parts ? { id, parts } : { id }),
    });
    if (!res.ok) throw await failure(res);
    return BackupSummarySchema.parse(await res.json());
  },
  /** The automatic backups, newest first (1.12.0-beta.3). */
  autoBackups: async () => {
    const res = await request('/api/backup/auto', { headers: CONTROL_HEADERS });
    if (!res.ok) throw await failure(res);
    return z.object({ backups: z.array(AutoBackupSchema) }).parse(await res.json()).backups;
  },
  /** An automatic backup checked for a restore: what it holds, and the id the restore names. */
  checkAutoBackup: async (name: string) => {
    const res = await request('/api/backup/auto/check', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...CONTROL_HEADERS },
      body: JSON.stringify({ name }),
    });
    if (!res.ok) throw await failure(res);
    return BackupSummarySchema.parse(await res.json());
  },
  backupState: () =>
    getJson(
      '/api/backup/state',
      z.object({
        lastRestore: z
          .object({
            created: z.string(),
            at: z.string(),
            undo: z.string(),
            /** an import from another copy (1.12.0-beta.2): its folder */
            from: z.string().optional(),
          })
          .nullable(),
      }),
    ),
  /** «Перенести з іншої копії…» (1.12.0-beta.2): the other copies of this computer. */
  copies: async () => {
    const res = await request('/api/copies', { headers: CONTROL_HEADERS });
    if (!res.ok) throw await failure(res);
    return z.object({ copies: z.array(CopyInfoSchema) }).parse(await res.json()).copies;
  },
  /** A folder the operator picked, as a copy (or why not). */
  describeCopy: async (path: string) => {
    const res = await request(`/api/copies/describe?${new URLSearchParams({ path })}`, {
      headers: CONTROL_HEADERS,
    });
    if (!res.ok) throw await failure(res);
    return CopyInfoSchema.parse(await res.json());
  },
  importCopy: async (path: string, parts: CopyParts) => {
    const res = await request('/api/copies/import', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...CONTROL_HEADERS },
      body: JSON.stringify({ path, ...parts }),
    });
    if (!res.ok) throw await failure(res);
    // `warning`: the carry-over stands, a step after it failed (the pairings' file held)
    return z.object({ warning: z.string().optional() }).parse(await res.json());
  },
  /**
   * «Повернути як було»; `uiCleared` (1.12.0-beta.2): the copy had no UI state before the import,
   * so the page drops its own and starts from the defaults.
   */
  undoRestore: async () => {
    const res = await request('/api/backup/undo', { method: 'POST', headers: CONTROL_HEADERS });
    if (!res.ok) throw await failure(res);
    return z.object({ uiCleared: z.boolean().optional() }).parse(await res.json());
  },
  uiState: () => getJson('/api/ui-state', UiStateSchema),
  saveUiState: async (key: keyof UiState, value: string, at: number) => {
    const res = await request('/api/ui-state', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', ...CONTROL_HEADERS },
      body: JSON.stringify({ key, value, at }),
    });
    if (!res.ok) throw await failure(res);
    return z.object({ saved: z.boolean(), entry: UiEntrySchema }).parse(await res.json());
  },
  standby: () => getJson('/api/standby', StandbySchema),
  updateStandby: async (patch: { enabled?: boolean; port?: number }) => {
    const res = await request('/api/standby', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', ...CONTROL_HEADERS },
      body: JSON.stringify(patch),
    });
    if (!res.ok) throw await failure(res);
    return StandbySchema.parse(await res.json());
  },
  /** The song bundle files, with the ids an import names its target by (0.10.1). */
  /** Pictures on screen (1.5.0): what the server keeps in data/images/, newest first. */
  images: () => getJson('/api/images', z.array(ImageSchema)),
  /** Keep a picture the browser prepared (lib/image.ts `fileToPicture`). */
  addImage: async (picture: {
    name: string;
    full: string;
    small: string;
    w: number;
    h: number;
    credit?: string;
  }) => {
    const res = await request('/api/images', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...CONTROL_HEADERS },
      body: JSON.stringify(picture),
    });
    if (!res.ok) throw await failure(res);
    return ImageSchema.parse(await res.json());
  },
  /** Quotes from Wikiquote (1.19.0-beta.10, server/src/quotes.ts). */
  searchQuotes: async (q: string, lang: 'uk' | 'en') => {
    const res = await request(`/api/quotes/search?${new URLSearchParams({ q, lang })}`, {
      headers: CONTROL_HEADERS,
    });
    if (!res.ok) throw await failure(res);
    return z
      .object({
        quotes: z.array(
          z.object({ text: z.string(), author: z.string(), page: z.string(), credit: z.string() }),
        ),
      })
      .parse(await res.json());
  },
  /** Free pictures by a search (1.19.0-beta.9, server/src/imageSearch.ts). */
  searchImages: async (q: string, source: 'commons' | 'openverse', page: number) => {
    const res = await request(
      `/api/images/search?${new URLSearchParams({ q, source, page: String(page) })}`,
      { headers: CONTROL_HEADERS },
    );
    if (!res.ok) throw await failure(res);
    return FoundImagesSchema.parse(await res.json());
  },
  /** A picture from the internet (1.19.0-beta.3): the server fetches the address (imageFetch.ts). */
  fetchImage: async (url: string) => {
    const res = await request(`/api/images/fetch?url=${encodeURIComponent(url)}`, {
      headers: CONTROL_HEADERS,
    });
    if (!res.ok) throw await failure(res);
    let name = res.headers.get('X-VO-Name') ?? '';
    try {
      name = decodeURIComponent(name);
    } catch {
      // the raw header
    }
    return { blob: await res.blob(), name: name || 'Зображення' }; // i18n-ignore: a file name
  },
  /** Delete a picture: it waits aside for «Скасувати» (`restoreImage`). */
  deleteImage: async (id: string) => {
    const res = await request(`/api/images/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: CONTROL_HEADERS,
    });
    if (!res.ok) throw await failure(res);
    return z.object({ trashed: z.string(), name: z.string() }).parse(await res.json());
  },
  /** «Перейменувати» (1.14.0-beta.1): the app's name of a picture, an album or a video */
  /** A YouTube video's length, once a player that is seen knows it (1.19.0-beta.7). */
  setVideoLength: async (id: string, duration: number) => {
    const res = await request(`/api/videos/${encodeURIComponent(id)}/duration`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', ...CONTROL_HEADERS },
      body: JSON.stringify({ duration }),
    });
    if (!res.ok) throw await failure(res);
  },
  renameMedia: async (kind: 'images' | 'albums' | 'videos', id: string, name: string) => {
    const res = await request(`/api/${kind}/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      headers: { ...CONTROL_HEADERS, 'Content-Type': 'application/json' },
      body: JSON.stringify({ name }),
    });
    if (!res.ok) throw await failure(res);
    return z.object({ name: z.string() }).parse(await res.json());
  },
  restoreImage: async (trashed: string) => {
    const res = await request('/api/images/restore', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...CONTROL_HEADERS },
      body: JSON.stringify({ trashed }),
    });
    if (!res.ok) throw await failure(res);
    return ImageSchema.parse(await res.json());
  },
  /** Albums (1.8.12): folders of photos on this computer, read where they are. */
  albums: () => getJson('/api/albums', z.array(AlbumSchema)),
  /** An album with its photos, read from the folder now (new photos are there). */
  album: (id: string) => getJson(`/api/albums/${encodeURIComponent(id)}`, AlbumSchema),
  /** The folder picker: the starting points (no path) or a folder's subfolders. */
  /** A folder dropped on the window (1.14.0-beta.1): where it is on this computer */
  locateAlbum: async (name: string, files: { name: string; size: number }[]) => {
    const res = await request('/api/albums/locate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...CONTROL_HEADERS },
      body: JSON.stringify({ name, files }),
    });
    if (!res.ok) throw await failure(res);
    return z
      .object({ found: z.array(z.string()), complete: z.boolean().default(true) })
      .parse(await res.json());
  },
  /** A video dropped on the window (1.14.0-beta.1): where the file is on this computer */
  locateVideo: async (name: string, size: number) => {
    const res = await request('/api/videos/locate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...CONTROL_HEADERS },
      body: JSON.stringify({ name, size }),
    });
    if (!res.ok) throw await failure(res);
    return z
      .object({ found: z.array(z.string()), complete: z.boolean().default(true) })
      .parse(await res.json());
  },
  browseFolders: async (path?: string, files?: 'video') => {
    const params = new URLSearchParams();
    if (path) params.set('path', path);
    if (files) params.set('files', files);
    const q = params.size > 0 ? `?${params}` : '';
    const res = await request(`/api/albums/browse${q}`, { headers: CONTROL_HEADERS });
    if (!res.ok) throw await failure(res);
    return FolderListSchema.parse(await res.json());
  },
  addAlbum: async (path: string, name?: string) => {
    const res = await request('/api/albums', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...CONTROL_HEADERS },
      body: JSON.stringify({ path, name }),
    });
    if (!res.ok) throw await failure(res);
    return AlbumSchema.parse(await res.json());
  },
  /** Keep a small copy of an album's photo for the phones (lib/albumSmall.ts drew it). */
  putAlbumSmall: async (id: string, name: string, version: string, jpeg: Blob) => {
    const res = await request(
      `/api/albums/${encodeURIComponent(id)}/small/${encodeURIComponent(name)}?v=${encodeURIComponent(version)}`,
      { method: 'PUT', headers: { 'Content-Type': 'image/jpeg', ...CONTROL_HEADERS }, body: jpeg },
    );
    if (!res.ok) throw await failure(res);
  },
  /** An HEIC photo as it is (1.14.0-beta.2), for the HEIC worker */
  albumRaw: async (id: string, name: string) => {
    const res = await request(
      `/api/albums/${encodeURIComponent(id)}/raw/${encodeURIComponent(name)}`,
    );
    if (!res.ok) throw await failure(res);
    return res.blob();
  },
  /** The view copy the HEIC worker made of an album's photo (a JPEG ≤ 20 MB) */
  putAlbumView: async (id: string, name: string, version: string, jpeg: Blob) => {
    const res = await request(
      `/api/albums/${encodeURIComponent(id)}/view/${encodeURIComponent(name)}?v=${encodeURIComponent(version)}`,
      { method: 'PUT', headers: { 'Content-Type': 'image/jpeg', ...CONTROL_HEADERS }, body: jpeg },
    );
    if (!res.ok) throw await failure(res);
  },
  /** Video (1.8.12-beta.3): files on this computer, read where they are. */
  videos: () => getJson('/api/videos', z.array(VideoSchema)),
  addVideo: async (path: string) => {
    const res = await request('/api/videos', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...CONTROL_HEADERS },
      body: JSON.stringify({ path }),
    });
    if (!res.ok) throw await failure(res);
    return VideoSchema.parse(await res.json());
  },
  /** A YouTube video by its address (1.19.0-beta.6); `duration` as the control window read it. */
  /** Download a video from a direct link (1.19.0-beta.8): the job, its progress, «Зупинити». */
  downloadVideo: async (url: string) => {
    const res = await request('/api/videos/download', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...CONTROL_HEADERS },
      body: JSON.stringify({ url }),
    });
    if (!res.ok) throw await failure(res);
    return VideoDownloadSchema.parse(await res.json());
  },
  videoDownload: async (id: string) => {
    const res = await request(`/api/videos/download/${encodeURIComponent(id)}`, {
      headers: CONTROL_HEADERS,
    });
    if (!res.ok) throw await failure(res);
    return VideoDownloadSchema.parse(await res.json());
  },
  stopVideoDownload: async (id: string) => {
    const res = await request(`/api/videos/download/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: CONTROL_HEADERS,
    });
    if (!res.ok) throw await failure(res);
  },
  addYouTube: async (url: string, duration: number) => {
    const res = await request('/api/videos/youtube', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...CONTROL_HEADERS },
      body: JSON.stringify({ url, duration }),
    });
    if (!res.ok) throw await failure(res);
    return VideoSchema.parse(await res.json());
  },
  removeVideo: async (id: string) => {
    const res = await request(`/api/videos/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: CONTROL_HEADERS,
    });
    if (!res.ok) throw await failure(res);
    return z.object({ name: z.string() }).parse(await res.json());
  },
  /** Keep a video's poster for the phones (lib/videoPoster.ts drew it of the file's version `v`). */
  putVideoPoster: async (id: string, version: string, jpeg: Blob) => {
    const res = await request(
      `/api/videos/${encodeURIComponent(id)}/poster?v=${encodeURIComponent(version)}`,
      { method: 'PUT', headers: { 'Content-Type': 'image/jpeg', ...CONTROL_HEADERS }, body: jpeg },
    );
    if (!res.ok) throw await failure(res);
  },
  /** Forget an album; the folder stays as it is. */
  removeAlbum: async (id: string) => {
    const res = await request(`/api/albums/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: CONTROL_HEADERS,
    });
    if (!res.ok) throw await failure(res);
    return z.object({ name: z.string() }).parse(await res.json());
  },
  /** «Статистика показу» (1.18.0-beta.4): the showings that began in [from, to). */
  stats: (from: number, to: number) =>
    getJson(`/api/stats?from=${from}&to=${to}`, StatsSummarySchema),
  /** A day's report: every showing of that day (the computer's own calendar), oldest first. */
  statsDay: (day: string) =>
    getJson(
      `/api/stats/day?day=${encodeURIComponent(day)}`,
      z.object({ day: z.string(), rows: z.array(ShownRowSchema), now: z.number() }),
    ),
  statsExportUrl: (from: number, to: number) => `/api/stats/export?from=${from}&to=${to}`,
  clearStats: async () => {
    const res = await request('/api/stats', { method: 'DELETE', headers: CONTROL_HEADERS });
    if (!res.ok) throw await failure(res);
  },
  /** «Місце на диску» (1.17.0-beta.4): what the app keeps on disk, part by part. */
  disk: () => getJson('/api/disk', z.object({ parts: z.array(DiskPartSchema), ms: z.number() })),
  cleanDisk: async (id: DiskPart['id'], sub?: string) => {
    const res = await request('/api/disk/clean', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...CONTROL_HEADERS },
      body: JSON.stringify({ id, sub }),
    });
    if (!res.ok) throw await failure(res);
    return z.object({ freed: z.number() }).parse(await res.json());
  },
  /** A module dropped anywhere (1.17.1): into modules/ and the library's selection (rescan after). */
  importModule: async (file: File) => {
    const res = await request(`/api/modules/import?name=${encodeURIComponent(file.name)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/octet-stream', ...CONTROL_HEADERS },
      body: file,
    });
    if (!res.ok) throw await failure(res);
    return z
      .object({
        file: z.string(),
        kind: z.string(),
        same: z.boolean(),
        skipped: z.array(z.string()).optional(),
      })
      .parse(await res.json());
  },
  /** Another copy's vectors.db dropped (1.17.1): the sets this copy lacks come in. */
  importVectors: async (file: File) => {
    const res = await request('/api/semantic/import-vectors', {
      method: 'POST',
      headers: { 'Content-Type': 'application/octet-stream', ...CONTROL_HEADERS },
      body: file,
    });
    if (!res.ok) throw await failure(res);
    return z
      .object({ sets: z.number(), verses: z.number(), kept: z.number() })
      .parse(await res.json());
  },
  /** Where the documents folder is (1.17.0-beta.1). */
  documentsFolder: () => getJson('/api/documents/folder', z.object({ dir: z.string() })),
  /** Put a file into the documents folder and read it into the library at once. */
  /** A Mac's own formats the app's computer converts (server/src/convert.ts): none elsewhere */
  convertKinds: () =>
    getJson(
      '/api/convert',
      z.object({ kinds: z.array(z.object({ ext: z.string(), to: z.enum(['docx', 'pptx']) })) }),
    ),
  /** …and one converted: a .docx or a .pptx under the same name */
  convertFile: async (file: File): Promise<File> => {
    const res = await request(`/api/convert?name=${encodeURIComponent(file.name)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/octet-stream', ...CONTROL_HEADERS },
      body: file,
    });
    if (!res.ok) throw await failure(res);
    const name = decodeURIComponent(res.headers.get('X-VO-Name') ?? file.name);
    return new File([await res.blob()], name);
  },
  importDocument: async (file: File) => {
    const res = await request(`/api/documents/import?name=${encodeURIComponent(file.name)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/octet-stream', ...CONTROL_HEADERS },
      body: file,
    });
    if (!res.ok) throw await failure(res);
    return z
      .object({
        file: z.string(),
        id: z.number().nullable(),
        replaced: z.string().nullable(),
        same: z.boolean(),
      })
      .parse(await res.json());
  },
  /** Move a document's file into the folder's trash; `restoreDocument` brings it back. */
  deleteDocument: async (id: number) => {
    const res = await request(`/api/documents/${id}`, {
      method: 'DELETE',
      headers: CONTROL_HEADERS,
    });
    if (!res.ok) throw await failure(res);
    return z.object({ trashed: z.string() }).parse(await res.json());
  },
  restoreDocument: async (trashed: string) => {
    const res = await request('/api/documents/restore', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...CONTROL_HEADERS },
      body: JSON.stringify({ trashed }),
    });
    if (!res.ok) throw await failure(res);
    return z.object({ file: z.string() }).parse(await res.json());
  },
  rescanDocuments: async () => {
    const res = await request('/api/documents/rescan', {
      method: 'POST',
      headers: CONTROL_HEADERS,
    });
    if (!res.ok) throw await failure(res);
    return z
      .object({
        documents: z.number(),
        read: z.number(),
        removed: z.number(),
        failed: z.array(z.string()),
      })
      .parse(await res.json());
  },
  openDocumentsFolder: async () => {
    const res = await request('/api/documents/open-folder', {
      method: 'POST',
      headers: CONTROL_HEADERS,
    });
    if (!res.ok) throw await failure(res);
  },
  songBundleFiles: () =>
    getJson(
      '/api/song-bundles/files',
      z.array(
        z.object({
          id: z.string(),
          name: z.string(),
          count: z.number(),
          /** the .pptx folder that keeps it up to date (1.4.0) */
          source: z.string().optional(),
          /** the bundle paired with it by number (1.25.0-beta.4): its id */
          pair: z.string().optional(),
        }),
      ),
    ),
  /** Rename a bundle (1.4.0): its songs keep their ids. */
  renameSongBundle: async (id: string, name: string) => {
    const res = await request(`/api/song-bundles/${encodeURIComponent(id)}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', ...CONTROL_HEADERS },
      body: JSON.stringify({ name }),
    });
    if (!res.ok) throw await failure(res);
    return z
      .object({ id: z.string(), name: z.string(), count: z.number() })
      .parse(await res.json());
  },
  /** A bundle's topics (1.25.0-beta.2): its list, the songs under each. */
  bundleTopics: (id: string) =>
    getJson(`/api/song-bundles/${encodeURIComponent(id)}/topics`, BundleTopicsSchema),
  /** Save a bundle's list of topics (`was`: the name a renamed topic had). */
  saveBundleTopics: async (id: string, list: { name: string; about: string; was?: string }[]) => {
    const res = await request(`/api/song-bundles/${encodeURIComponent(id)}/topics`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', ...CONTROL_HEADERS },
      body: JSON.stringify({ list }),
    });
    if (!res.ok) throw await failure(res);
  },
  /** «Розкласти»: the model puts the bundle's songs under its topics (`own`: under its own). */
  sortBundleTopics: async (id: string, own: boolean) => {
    const res = await request(`/api/song-bundles/${encodeURIComponent(id)}/topics/sort`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...CONTROL_HEADERS },
      body: JSON.stringify({ own }),
    });
    if (!res.ok) throw await failure(res);
    return z
      .object({ songs: z.number(), sorted: z.number(), topics: z.number(), ms: z.number() })
      .parse(await res.json());
  },
  /** Pair a bundle with another by number (1.25.0-beta.4), or unpair it (`withId` null). */
  pairSongBundle: async (id: string, withId: string | null) => {
    const res = await request(`/api/song-bundles/${encodeURIComponent(id)}/pair`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', ...CONTROL_HEADERS },
      body: JSON.stringify({ with: withId }),
    });
    if (!res.ok) throw await failure(res);
  },
  /** A song's topics as the operator sets them. */
  setSongTopics: async (songId: number, topics: string[]) => {
    const res = await request(`/api/song-bundles/song/${songId}/topics`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', ...CONTROL_HEADERS },
      body: JSON.stringify({ topics }),
    });
    if (!res.ok) throw await failure(res);
  },
  /** Delete a bundle (1.4.0): it waits aside for «Скасувати» (`restoreSongBundle`). */
  deleteSongBundle: async (id: string) => {
    const res = await request(`/api/song-bundles/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: CONTROL_HEADERS,
    });
    if (!res.ok) throw await failure(res);
    return z
      .object({ trashed: z.string(), name: z.string(), source: z.string().optional() })
      .parse(await res.json());
  },
  restoreSongBundle: async (trashed: string) => {
    const res = await request('/api/song-bundles/restore', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...CONTROL_HEADERS },
      body: JSON.stringify({ trashed }),
    });
    if (!res.ok) throw await failure(res);
    return z
      .object({ id: z.string(), name: z.string(), count: z.number() })
      .parse(await res.json());
  },
  /** «Скасувати» the last import (1.4.0): the bundle as it was, or gone if the import made it. */
  undoSongImport: async () => {
    const res = await request('/api/song-bundles/import/undo', {
      method: 'POST',
      headers: CONTROL_HEADERS,
    });
    if (!res.ok) throw await failure(res);
  },
  /**
   * Import songs read from .pptx files in the browser into a bundle — an existing one (`id`)
   * or a new one (`name`) — and bring the library's songs up to date (0.10.1).
   */
  importSongs: async (target: { id: string } | { name: string }, songs: BundleSong[]) => {
    const res = await request('/api/song-bundles/import', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...CONTROL_HEADERS },
      body: JSON.stringify({ target, songs }),
    });
    if (!res.ok) throw await failure(res);
    return z
      .object({
        bundle: z.object({ id: z.string(), name: z.string(), count: z.number() }),
        added: z.number(),
        updated: z.number(),
        library: z.number().nullable(),
      })
      .parse(await res.json());
  },
  /** A desktop shortcut that opens the control window as an app window (0.7.5). */
  createShortcut: async () => {
    const res = await request('/api/shortcut', { method: 'POST', headers: CONTROL_HEADERS });
    if (!res.ok) throw await failure(res);
    return z.object({ files: z.array(z.string()) }).parse(await res.json());
  },
  /** «Вимкнути повністю» (0.7.1): the server, its waiter and the autostart entry go. */
  shutdown: async () => {
    const res = await request('/api/shutdown', { method: 'POST', headers: CONTROL_HEADERS });
    if (!res.ok) throw await failure(res);
    return z.object({ ok: z.boolean(), autostartRemoved: z.boolean() }).parse(await res.json());
  },
  updateServerSettings: async (patch: {
    remotes?: { persist?: boolean };
    updates?: { check?: boolean; channel?: 'stable' | 'beta' };
    launch?: Partial<LaunchSettings>;
    backups?: { auto?: boolean };
  }) => {
    const res = await request('/api/server-settings', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', ...CONTROL_HEADERS },
      body: JSON.stringify(patch),
    });
    if (!res.ok) throw await failure(res);
    return ServerSettingsSchema.parse(await res.json());
  },
  revokeRemote: async (id: string) => {
    const res = await request(`/api/remote/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: CONTROL_HEADERS,
    });
    if (!res.ok) throw await failure(res);
  },
  /** «Пересканувати модулі» (1.12.4): starts the server's job — or joins the one running — at once */
  rebuild: async (): Promise<RebuildState> => {
    const res = await request('/api/rebuild', { method: 'POST', headers: CONTROL_HEADERS });
    if (!res.ok) throw await failure(res);
    return RebuildStateSchema.parse(await res.json());
  },
  rebuildState: () => getJson('/api/rebuild', RebuildStateSchema),
  /** «Пошук за змістом» (1.15.0-beta.2): the models, the vectors of each translation, the job */
  semantic: () => getJson('/api/semantic', SemanticSchema),
  setSemanticModel: (model: EmbedModelId | null) => sendSemantic('/api/semantic', 'PUT', { model }),
  /** «Увесь процесор» (1.15.1): vectors made on the whole processor */
  setSemanticFullCpu: (fullCpu: boolean) => sendSemantic('/api/semantic', 'PUT', { fullCpu }),
  /** «Підібрати ще раз»: measures 1, 2, 3 … cores again and keeps the fastest */
  testCores: () => sendSemantic('/api/semantic/cores-test', 'POST'),
  /** «Ядра процесора»: at most how many cores make the vectors, null = all the app may take */
  setSemanticThreads: (threads: number | null) => sendSemantic('/api/semantic', 'PUT', { threads }),
  downloadModel: (id: EmbedModelId) => sendSemantic(`/api/semantic/models/${id}`, 'POST'),
  cancelModel: () => sendSemantic('/api/semantic/models-cancel', 'POST'),
  removeModel: (id: EmbedModelId) => sendSemantic(`/api/semantic/models/${id}`, 'DELETE'),
  computeVectors: (translations?: number[]) =>
    sendSemantic('/api/semantic/compute', 'POST', translations ? { translations } : {}),
  stopVectors: () => sendSemantic('/api/semantic/stop', 'POST'),
  /** modules/ by kind and which of them the library takes */
  modules: () => getJson('/api/modules', ModulesSchema),
  selectModules: async (kind: ModuleKindId, files: string[]) => {
    const res = await request('/api/modules/selection', {
      method: 'PUT',
      headers: { ...CONTROL_HEADERS, 'Content-Type': 'application/json' },
      body: JSON.stringify({ kind, files }),
    });
    if (!res.ok) throw await failure(res);
  },
  stopRebuild: async (): Promise<RebuildState> => {
    const res = await request('/api/rebuild/stop', { method: 'POST', headers: CONTROL_HEADERS });
    if (!res.ok) throw await failure(res);
    return RebuildStateSchema.parse(await res.json());
  },
};

/** «Пошук за змістом» (1.15.0-beta.2, server/src/models.ts, vectorJob.ts). */
export type { EmbedModelId };
const EmbedModelIdSchema = z.enum(['fast', 'precise']);
const VectorJobSchema = z.object({
  phase: z.enum(['idle', 'running', 'done', 'failed', 'stopped']),
  model: EmbedModelIdSchema.nullable(),
  current: z
    .object({ translationId: z.number(), abbr: z.string(), done: z.number(), total: z.number() })
    .nullable(),
  left: z.number(),
  startedAt: z.number().nullable(),
  endedAt: z.number().nullable(),
  rate: z.number(),
  error: z.object({ key: z.string(), vars: z.record(z.string()).optional() }).nullable(),
});
export const SemanticSchema = z.object({
  model: EmbedModelIdSchema.nullable(),
  // 1.15.1; a 1.15.0 server answers without it
  fullCpu: z.boolean().default(false),
  // «Ядра процесора»; a server before it answers without them (and shows its switch)
  threads: z.number().nullable().default(null),
  cpu: z.object({ all: z.number(), max: z.number() }).optional(),
  // what the job found best per model, for the current limit
  tuned: z.record(z.object({ cap: z.number(), threads: z.number(), rate: z.number() })).default({}),
  coresTest: z
    .object({
      phase: z.enum(['idle', 'running', 'done', 'failed', 'stopped']),
      current: z.number().nullable(),
      total: z.number(),
      results: z.array(z.object({ threads: z.number(), rate: z.number() })),
      best: z.number().nullable(),
      error: z.string().nullable(),
    })
    .optional(),
  models: z.array(
    z.object({
      id: EmbedModelIdSchema,
      name: z.string(),
      bytes: z.number(),
      installed: z.boolean(),
      download: z.object({
        phase: z.enum(['idle', 'downloading', 'done', 'failed', 'cancelled']),
        got: z.number(),
        total: z.number(),
        note: z.object({ key: z.string(), vars: z.record(z.string()).optional() }).optional(),
      }),
    }),
  ),
  translations: z.array(
    z.object({
      id: z.number(),
      abbr: z.string(),
      title: z.string(),
      // 1.15.1; a 1.15.0 server answers without them
      language: z.string().default(''),
      verses: z.number().default(0),
      state: z.enum(['done', 'partial', 'none']),
    }),
  ),
  job: VectorJobSchema,
  // «Розкласти за темами» under way (1.25.0-beta.2): the bundle's name
  sorting: z.string().nullable().optional(),
  // the songs' vectors (1.25.0-beta.1); a server before it answers without them
  songs: z
    .object({
      phase: z.enum(['idle', 'running', 'done', 'failed', 'stopped']),
      model: EmbedModelIdSchema.nullable(),
      done: z.number(),
      total: z.number(),
      startedAt: z.number().nullable(),
      rate: z.number(),
      error: z.object({ key: z.string(), vars: z.record(z.string()).optional() }).nullable(),
    })
    .optional(),
});
export type SemanticState = z.infer<typeof SemanticSchema>;

/** «Окремий застосунок» (1.18.0-beta.1): the desktop app — in a release, there or fetched; a clone has none. */
export const DesktopStateSchema = z.object({
  release: z.boolean(),
  present: z.boolean(),
  install: z
    .object({
      phase: z.enum(['idle', 'download', 'verify', 'unpack', 'done', 'error']),
      received: z.number(),
      total: z.number(),
      error: z.string().nullable(),
    })
    .nullable(),
});
export type DesktopState = z.infer<typeof DesktopStateSchema>;

/** «Діагностика для відгуку» (1.22.0-beta.5): the .zip, with the control window's own part in it. */
async function fetchDiagnostics(client: unknown): Promise<{ blob: Blob; name: string }> {
  const res = await request('/api/diagnostics', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(client),
  });
  if (!res.ok) throw await failure(res);
  const name =
    /filename="([^"]+)"/.exec(res.headers.get('Content-Disposition') ?? '')?.[1] ??
    'VerseOrchestrator-diagnostics.zip';
  return { blob: await res.blob(), name };
}

async function sendDesktop(url: string): Promise<DesktopState> {
  const res = await request(url, { method: 'POST', headers: CONTROL_HEADERS });
  if (!res.ok) throw await failure(res);
  return DesktopStateSchema.parse(await res.json());
}

async function sendSemantic(url: string, method: string, body?: object): Promise<SemanticState> {
  const res = await request(url, {
    method,
    headers: { ...CONTROL_HEADERS, ...(body ? { 'Content-Type': 'application/json' } : {}) },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  if (!res.ok) throw await failure(res);
  return SemanticSchema.parse(await res.json());
}

/** «Модулі» (server/src/moduleFiles.ts). */
export const MODULE_KIND_IDS = [
  'bibles',
  'dictionaries',
  'commentaries',
  'crossreferences',
  'subheadings',
] as const;
export type ModuleKindId = (typeof MODULE_KIND_IDS)[number];
const ModuleKindSchema = z.enum(MODULE_KIND_IDS);
const SelectionListSchema = z.array(z.string()).nullable();
const ModulesSchema = z.object({
  dir: z.string(),
  files: z.record(ModuleKindSchema, z.array(z.string())),
  selection: z
    .object({
      bibles: SelectionListSchema,
      dictionaries: SelectionListSchema,
      commentaries: SelectionListSchema,
      crossreferences: SelectionListSchema,
      subheadings: SelectionListSchema.optional(),
    })
    .nullable(),
});
export type ModulesInfo = z.infer<typeof ModulesSchema>;

/** The library rebuild as the server's job (1.12.4, server/src/rebuildJob.ts). */
export const RebuildStateSchema = z.object({
  id: z.number(),
  phase: z.enum(['idle', 'running', 'done', 'failed', 'stopped']),
  current: z.string().nullable(),
  step: z.number(),
  total: z.number(),
  startedAt: z.number().nullable(),
  endedAt: z.number().nullable(),
  error: z
    .union([
      z.object({ key: z.string(), vars: z.record(z.string()).optional() }),
      z.object({ text: z.string() }),
    ])
    .nullable(),
});
export type RebuildState = z.infer<typeof RebuildStateSchema>;
