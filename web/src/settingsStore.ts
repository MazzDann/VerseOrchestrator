import type { RichAlign } from './lib/richText';
import type { StageLayout, StageTextSize, StageTheme } from './lib/stage';
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import {
  type SlideTemplate,
  type SlideObject,
  type SlideTransition,
  type QrStyle,
} from './presenterBus';
import {
  DEFAULT_KEYMAP,
  IS_DESKTOP,
  IS_MAC,
  sanitizeKeymap,
  type Keymap,
  type HotkeyActionId,
} from './hotkeys';
import { isLang, N_, pickLang, type Lang } from '@vo/shared';
import { tr } from './i18n';
import {
  lookOf,
  WARN_MINUTES,
  type AfterZero,
  type CaptionAt,
  type CornerAt,
  type CornerSize,
  type CountdownPlace,
  type TimerFont,
  type TimerFormat,
  type TimerSize,
} from './lib/countdown';

export type TextAlign = 'left' | 'center' | 'right';
export type PadUnit = 'px' | '%';
/** How the four edge insets move together: all sides / vertical+horizontal pairs / independent. */
export type PadLink = 'all' | 'axis' | 'none';
/** How much of a Strong entry to show in the projected subline. */
export type StrongSubline = 'lemma' | 'full';

/** What the «Показ» panel's ◀ / «Далі» do (1.18.3, SettingsState.orderButtons). */
export type OrderButtons = 'auto' | 'keys' | 'items';
export const asOrderButtons = (v: unknown): OrderButtons =>
  v === 'keys' || v === 'items' ? v : 'auto';

export interface Appearance {
  scriptureFont: string; // CSS font-family for projected text
  textColor: string;
  textAlign: TextAlign;
  bgColor: string;
  bgImage: string | null; // data URL
  /**
   * «Номери віршів на екрані» (1.13.0-beta.1, users' report F1010-04): «Коли віршів кілька» by
   * default, drawn small; replaces the 0.x switch `showVerseNumbers` (on → «Завжди»).
   */
  verseNumbers: VerseNumbers;
  padTop: number; // edge insets from the screen edges, in padUnit
  padRight: number;
  padBottom: number;
  padLeft: number;
  padUnit: PadUnit;
  padLink: PadLink;
  strongSubline: StrongSubline; // lemma only vs full definition in the projected subline
  redLetter: boolean; // colour the words of Jesus (<J>)
  /**
   * «Лінія між перекладами» (1.22.0-beta.4, users' F1107-16 / F1107-04: «між рядками … розділ»,
   * «між новим і старим … рисочку»): a thin line between the translations of a parallel slide
   */
  translationDivider: boolean;
  /**
   * «Розмір тексту» (1.24.0-beta.3, the author: Ctrl+«+» / Ctrl+«−» / Ctrl+0 during a show): the
   * share of the fitted size the text takes, 0.5–1 (1 — as large as fits, as before)
   */
  textScale: number;
  jesusColor: string;
  highlightColor: string; // emphasised (hot) word colour, e.g. the projected Strong word
  /** Split a long selection into pages of this many verses (0 = all on one slide). */
  versesPerSlide: number;
  /** Progressive reveal: show a passage verse-by-verse on each clicker step. */
  reveal: boolean;
  /** Reveal style: dim already-shown verses, brighten only the current one. */
  revealSpotlight: boolean;
  /** Show unrevealed verses faintly (else invisible but space kept). */
  revealPlaceholders: boolean;
  /** How one slide gives way to the next on the outputs (0.6.7). */
  transition: SlideTransition;
  /** «Заставка» (1.4.0): its line of text and its image (a data URL, PNG keeps transparency). */
  coverText: string;
  coverImage: string | null;
  /** «Відлік» (1.5.0): the words over the time ('' — «Починаємо за» in the window's language) */
  countdownCaption: string;
  /** …and the minutes it last ran for, offered first next time (whole seconds since 1.8.1: 7.5 = 7:30) */
  countdownMinutes: number;
  /** …and what its time does at zero (1.8.0): on into −0:01 by default, the user's ask */
  countdownAfterZero: AfterZero;
  /**
   * The time's colours (1.8.2, Налаштування вигляду → Відлік): a warning so many minutes before
   * the end (0 — none) and its colour; another colour at zero and past it, when on. A look — a
   * preset carries them.
   */
  countdownWarnMinutes: number;
  countdownWarnColor: string;
  countdownOverOn: boolean;
  countdownOverColor: string;
  /** «Відлік»: its last 5 seconds counted aloud for the hall (1.8.5); off unless chosen */
  countdownBeeps: boolean;
  /** …and where it goes (1.8.7): on «Заставка» or in a corner over any slide — the start's choice */
  countdownPlace: CountdownPlace;
  /** «Таймер доповідача» (1.8.4): the length it last ran for (whole seconds) and its «Після нуля» */
  stageTimerMinutes: number;
  stageTimerAfterZero: AfterZero;
  /**
   * The speaker timer's own look (1.8.6), apart from the audience's: a warning so many minutes
   * before the end (0 — none) and its colour, a past-zero colour when on, the font and the format.
   * The operator's own (`ownContent`): a preset — the viewers' look — leaves it as it is.
   */
  stageTimerWarnMinutes: number;
  stageTimerWarnColor: string;
  stageTimerOverOn: boolean;
  stageTimerOverColor: string;
  stageTimerFont: TimerFont;
  stageTimerFormat: TimerFormat;
  /**
   * «Сцена» (1.9.0-beta.11, F1005-09): «Текст» (the words, large) or «Мініатюри», the words'
   * size, «Далі», the clock's seconds, dark or light, the running order, the place in the song or
   * chapter. The speaker's window, not the viewers' look: the operator's own (`ownContent`).
   * Read through lib/stage.ts `stageLook` (sound for an older or hand-edited store).
   */
  stageLayout: StageLayout;
  stageTextSize: StageTextSize;
  stageShowNext: boolean;
  stageClockSeconds: boolean;
  stageTheme: StageTheme;
  stageShowOrder: boolean;
  stageShowPlace: boolean;
  /** The corner (1.8.7) and the time's size there: a look, presets carry it. */
  countdownCorner: CornerAt;
  countdownCornerSize: CornerSize;
  /** The time's look (1.8.3): its size, font, how it is written, and where the words go. */
  countdownSize: TimerSize;
  countdownFont: TimerFont;
  countdownFormat: TimerFormat;
  countdownCaptionAt: CaptionAt;
  /**
   * Video (1.8.12-beta.3, the author's calls): what follows its end — a black screen or «Далі»
   * (the running order's next item, else the list's next video); what the phones show meanwhile —
   * its frame or a line of words; the sound's loudness in this window (0–1). The operator's own
   * (`ownContent`): a preset leaves them as they are.
   */
  videoEnd: VideoEnd;
  videoPhones: VideoPhones;
  videoScreen: VideoScreen;
  videoVolume: number;
}

export type VideoEnd = 'black' | 'next';
export type VideoPhones = 'poster' | 'text';
/**
 * What the output window does with a YouTube video (1.21.0-beta.7/8, users' F1024-08): «Поступитися» —
 * it frees the 2nd screen (black + drops its always-on-top/fullscreen) so the operator's own player
 * can come forward; «Відтворює» — the window plays the video itself; «Повний плеєр» (beta.8) — the
 * output window IS the operator's interactive YouTube player on the 2nd screen, and its pauses /
 * jumps lead every window. Local files always play (no operator player). Default «Поступитися».
 */
export type VideoScreen = 'yield' | 'play' | 'player';
export const videoEndOf = (v: unknown): VideoEnd => (v === 'next' ? 'next' : 'black');
export const videoPhonesOf = (v: unknown): VideoPhones => (v === 'text' ? 'text' : 'poster');
export const videoScreenOf = (v: unknown): VideoScreen =>
  v === 'play' || v === 'player' ? v : 'yield';
export const videoVolumeOf = (v: unknown) =>
  typeof v === 'number' && Number.isFinite(v) ? Math.max(0, Math.min(1, v)) : 1;

export interface RefItem {
  ref: string;
  /** Short label (abbreviated book name), shown in compact lists. */
  refShort?: string;
  translationId: number;
  bookNumber: number;
  chapter: number;
  verse: number;
  /**
   * All the picked verses when there were several (1.12.6, users' reports F1010-06b / 09: «Ів
   * 3:16–18» in «Історія» opened 3:16 alone); `verse` is the first. Kept only for two or more —
   * one verse, and everything saved before 1.12.6, has `verse` alone. The key stays the first verse.
   */
  verses?: number[];
}

/** The verses a place picks: its own list, sorted and once each, or its one verse. */
export const refVerses = (i: Pick<RefItem, 'verse' | 'verses'>): number[] =>
  i.verses?.length ? [...new Set(i.verses)].sort((x, y) => x - y) : [i.verse];

/** `verses` as kept: two or more positive whole numbers, else none (a damaged or hand-made file). */
const keptVerses = (v: unknown): number[] | undefined =>
  Array.isArray(v) && v.length > 1 && v.every((n) => Number.isInteger(n) && n > 0)
    ? (v as number[])
    : undefined;

export type PanelPlacement = 'aside' | 'bottom';

/**
 * Where the «Вірш» field sits by the chapter grid (1.21.0-beta.2, users' F1024-03): beside it, below it, or hidden; «withName»
 * (1.27.0-beta.7, the author's choice — the old «beside» kept as it was): in the book's name's row, and the chapters beside the
 * name too where there is room.
 */
export type VerseFieldPlacement = 'beside' | 'withName' | 'below' | 'off';
/** The chapter buttons' size (1.21.0-beta.2, users' F1024-04): small fits more of a long book. */
export type ChapterSize = 'sm' | 'md' | 'lg';
const asVerseField = (v: unknown): VerseFieldPlacement =>
  v === 'below' || v === 'off' || v === 'withName' ? v : 'beside';
const asChapterSize = (v: unknown): ChapterSize => (v === 'sm' || v === 'lg' ? v : 'md');

/** A free-text slide (announcement / note / any custom text), kept in a recents list. */
export interface TextItem {
  title: string;
  body: string;
  /** «Багатий текст» (1.22.0-beta.1): the text's own alignment; none = the look's */
  align?: RichAlign;
  /** «Абзаци — окремими слайдами» (1.22.0-beta.2): its paragraphs go one by one */
  slides?: boolean;
  /** when it went on screen last (1.22.0-beta.3, «Історія за датами»); none: kept before the dates */
  at?: number;
}

/** How many own texts «Історія» keeps (1.22.0-beta.3, F1107-18: 12 before) and «Збережені» holds. */
export const TEXT_HISTORY = 100;
export const SAVED_TEXTS = 200;

/** The own texts as stored: title and body strings, the rest only when sound (1.22.0-beta.3). */
export function sanitizeTexts(x: unknown, cap: number): TextItem[] {
  if (!Array.isArray(x)) return [];
  const out: TextItem[] = [];
  for (const t of x) {
    if (!t || typeof t !== 'object') continue;
    const r = t as Record<string, unknown>;
    if (typeof r.title !== 'string' || typeof r.body !== 'string' || !r.body.trim()) continue;
    out.push({
      title: r.title,
      body: r.body,
      ...(r.align === 'left' || r.align === 'center' || r.align === 'right'
        ? { align: r.align }
        : {}),
      ...(r.slides === true ? { slides: true } : {}),
      ...(typeof r.at === 'number' && Number.isFinite(r.at) ? { at: r.at } : {}),
    });
    if (out.length >= cap) break;
  }
  return out;
}

/** A named appearance bundle (look + layout) that can be saved, applied, and shared as a file. */
export interface AppearancePreset {
  name: string;
  appearance: Appearance;
  template: SlideTemplate | null;
}

/** On-disk preset file shape (web/public/presets/*.json + export/import). */
export interface PresetFile {
  $type: 'verseorchestrator-preset';
  version: 1;
  name: string;
  appearance: Partial<Appearance>;
  template: SlideTemplate | null;
}

/** Operator-window panel sizes in px (drag handles on the panel edges). */
export interface PanelLayout {
  navWidth: number;
  asideWidth: number;
  /** Height of the history/saved section at the bottom of the left sidebar. */
  recentHeight: number;
  /**
   * Height of the display panel docked below the centre (`panelPlacement: 'bottom'`, 1.4.6) —
   * the window may show less: the verse list above keeps its room (Control, BOTTOM_VERSES_MIN).
   */
  bottomHeight: number;
}

/** One remembered output window: what it shows and on which screen (lib/screens.ts). */
export interface SavedOutput {
  kind: 'presenter' | 'stage';
  screenKey: string;
  screenLabel: string;
}

/** Output windows (0.4.2): several presenter windows or one; the remembered layout. */
export interface OutputSettings {
  /** «Вікно показу» opens another window each time instead of reusing the open one */
  multiple: boolean;
  /** a window goes fullscreen as soon as it opens (Chrome/Edge: gesture delegation, 0.5.7) */
  fullscreen: boolean;
  /**
   * each output window in its own browsing context group (`noopener`, 0.5.13): its own
   * renderer process in Chrome/Edge, so its crash doesn't take the control window down;
   * managed over the bus only, fullscreen by F / a click in the window itself
   */
  separate: boolean;
  layout: SavedOutput[];
  /**
   * «Співвідношення сторін» (1.14.0-beta.3, the author's answer): the slide in a 16:9 or 4:3 box
   * on black — as a projector that takes 4:3 shows it —, or the window's own shape
   */
  aspect: OutputAspect;
  /** «Трансляція» (1.14.0-beta.3): the text over a live camera — OBS / vMix or a keyer */
  broadcast: BroadcastLook;
}

export type OutputAspect = 'screen' | '16:9' | '4:3';
export interface BroadcastLook {
  /** «Нижня третина» — the text in a band at the bottom; «Як на показі» — the whole slide */
  look: 'lower' | 'full';
  /** transparent for OBS / vMix's browser source; green or black for a key over HDMI */
  bg: 'transparent' | 'green' | 'black';
  /** a dark band under the text (reads over any picture; off for a luma key) */
  band: boolean;
}
export const DEFAULT_BROADCAST: BroadcastLook = { look: 'lower', bg: 'transparent', band: true };

export const DEFAULT_OUTPUTS: OutputSettings = {
  multiple: false,
  fullscreen: false,
  separate: false,
  layout: [],
  aspect: 'screen',
  broadcast: DEFAULT_BROADCAST,
};

/** A broadcast look from anywhere (the store, an address's query): the defaults fill the rest. */
export function sanitizeBroadcast(raw: unknown): BroadcastLook {
  const r = (raw ?? {}) as Partial<Record<keyof BroadcastLook, unknown>>;
  return {
    look: r.look === 'full' ? 'full' : 'lower',
    bg: r.bg === 'green' || r.bg === 'black' ? r.bg : 'transparent',
    band: r.band !== false,
  };
}

/** id → short name, both strings (lib/translationIds.ts) */
function sanitizeNameMap(raw: unknown): Record<string, string> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  return Object.fromEntries(
    Object.entries(raw as Record<string, unknown>).filter(
      (e): e is [string, string] => /^\d+$/.test(e[0]) && typeof e[1] === 'string' && e[1] !== '',
    ),
  );
}

/** Names kept in the settings (the archive): non-empty strings, each once. */
export function sanitizeNames(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  return [...new Set(raw.filter((x): x is string => typeof x === 'string' && x !== ''))].slice(
    0,
    1000,
  );
}

export function sanitizeOutputs(raw: unknown): OutputSettings {
  const r = (raw ?? {}) as Partial<Record<keyof OutputSettings, unknown>>;
  const layout = Array.isArray(r.layout)
    ? r.layout
        .filter(
          (o): o is SavedOutput =>
            !!o &&
            (o.kind === 'presenter' || o.kind === 'stage') &&
            typeof o.screenKey === 'string' &&
            typeof o.screenLabel === 'string',
        )
        .slice(0, 8)
        .map(({ kind, screenKey, screenLabel }) => ({ kind, screenKey, screenLabel }))
    : [];
  return {
    aspect: r.aspect === '16:9' || r.aspect === '4:3' ? r.aspect : 'screen',
    broadcast: sanitizeBroadcast(r.broadcast),
    multiple: r.multiple === true,
    fullscreen: r.fullscreen === true,
    separate: r.separate === true,
    layout,
  };
}

export const DEFAULT_LAYOUT: PanelLayout = {
  navWidth: 300,
  asideWidth: 380,
  // a line of text under each place (1.13.0-beta.3, Q8a): taller than the 170 of before
  recentHeight: 240,
  bottomHeight: 280,
};

/** [min, max] per field — also applied to persisted values. */
export const LAYOUT_LIMITS: Record<keyof PanelLayout, [number, number]> = {
  navWidth: [220, 480],
  asideWidth: [300, 640],
  recentHeight: [80, 480],
  bottomHeight: [160, 720],
};

export function clampLayout(raw: unknown): PanelLayout {
  const r = (raw ?? {}) as Partial<Record<keyof PanelLayout, unknown>>;
  const out = { ...DEFAULT_LAYOUT };
  for (const k of Object.keys(LAYOUT_LIMITS) as (keyof PanelLayout)[]) {
    const n = Number(r[k]);
    const [min, max] = LAYOUT_LIMITS[k];
    if (Number.isFinite(n)) out[k] = Math.round(Math.min(max, Math.max(min, n)));
  }
  return out;
}

/**
 * The one search field (1.8.12-beta.4, the author's calls): where words are searched first (the
 * main translation — with none there, the others — or all the selected ones), one row per place
 * found in several translations, and the cursor in the field when the window comes back.
 */
/** «Розмір тексту» (1.24.0-beta.3): 0.5–1 in steps of 0.05; anything else is 1. */
export const TEXT_SCALE_MIN = 0.5;
export function clampTextScale(v: unknown): number {
  if (typeof v !== 'number' || !Number.isFinite(v)) return 1;
  return Math.round(Math.min(1, Math.max(TEXT_SCALE_MIN, v)) * 20) / 20;
}

/** A 2nd screen plugged back in, in the desktop app (1.24.0-beta.2). */
export type DisplayBack = 'return' | 'black' | 'clear';
export const asDisplayBack = (v: unknown): DisplayBack =>
  v === 'black' || v === 'clear' ? v : 'return';

/** Full-screen output windows in the desktop app: above all, or giving way to other programs (1.28.0-beta.2, F1221-05). */
export type OutputOnTop = 'always' | 'yield';
export const asOutputOnTop = (v: unknown): OutputOnTop => (v === 'yield' ? 'yield' : 'always');

/** What the screen shows when the app starts (1.28.0-beta.1, F1221-01). */
export type StartScreen = 'last' | 'cover';
export const asStartScreen = (v: unknown): StartScreen => (v === 'cover' ? 'cover' : 'last');

/** How the verse list shows cross-references (1.23.0-beta.6, F1114-15). */
export type CrossRefsShown = 'marker' | 'inline' | 'selected' | 'off';
const CROSS_REFS_SHOWN: readonly CrossRefsShown[] = ['marker', 'inline', 'selected', 'off'];
export const asCrossRefsShown = (v: unknown): CrossRefsShown =>
  CROSS_REFS_SHOWN.includes(v as CrossRefsShown) ? (v as CrossRefsShown) : 'marker';

export interface SearchPrefs {
  scope: 'current' | 'all';
  dedupe: boolean;
  focusOnReturn: boolean;
  /** «По порядку» (1.23.0-beta.4, F1114-14): the words in the order typed; off by default, remembered */
  inOrder: boolean;
  /** the rows found: the closest first, or in the Bible's order (1.27.0-beta.3, F1205-13: «врозкид а не в послідовному») */
  order: 'match' | 'bible';
  /**
   * Where the field stands (1.8.12-beta.9, A1007-01 — the author's ask): in the header before
   * the modes (as before), after them, in the middle — or above the verses in «Біблія».
   */
  place: SearchPlace;
}
export type SearchPlace = 'start' | 'afterModes' | 'center' | 'verses';
const SEARCH_PLACES: readonly SearchPlace[] = ['start', 'afterModes', 'center', 'verses'];
export const DEFAULT_SEARCH: SearchPrefs = {
  // «усі» since 1.23.0-beta.3 (the users' F1114-09: «Пошук за замовчуванням краще по всіх перекладах»)
  scope: 'all',
  dedupe: true,
  focusOnReturn: false,
  inOrder: false,
  place: 'start',
  order: 'match',
};
export function sanitizeSearch(raw: unknown): SearchPrefs {
  const p = (raw && typeof raw === 'object' ? raw : {}) as Partial<SearchPrefs>;
  return {
    scope: p.scope === 'current' ? 'current' : 'all',
    dedupe: typeof p.dedupe === 'boolean' ? p.dedupe : DEFAULT_SEARCH.dedupe,
    focusOnReturn: p.focusOnReturn === true,
    inOrder: p.inOrder === true,
    order: p.order === 'bible' ? 'bible' : 'match',
    place: SEARCH_PLACES.includes(p.place as SearchPlace) ? (p.place as SearchPlace) : 'start',
  };
}

interface SettingsState {
  appearance: Appearance;
  search: SearchPrefs;
  setSearch: (patch: Partial<SearchPrefs>) => void;
  panelPlacement: PanelPlacement;
  layout: PanelLayout;
  /** When true, the presenter follows the selection live; when false, push manually (F5/F2). */
  liveFollow: boolean;
  /**
   * «Після кінця пункту «Далі» відкриває наступний» (1.10.0-beta.1): «Далі» past a running-order
   * item's last step opens the next item, «Назад» at its first the previous one. Off by default.
   */
  orderFlow: boolean;
  setOrderFlow: (v: boolean) => void;
  /**
   * The «Показ» panel's ◀ / «Далі» (1.18.3, users' F1017-07 and the author): `auto` — with nothing in
   * the running order they step the screen like the keyboard's arrows (verses, stanzas,
   * paragraphs), with items they go item to item; `keys` — always like the arrows (past an item's
   * end the next item only with «Після кінця пункту…»); `items` — only item to item (before 1.18.3).
   */
  orderButtons: OrderButtons;
  setOrderButtons: (v: OrderButtons) => void;
  /**
   * «Безперервне читання» (1.21.0-beta.4, users' F1024-05): «Далі» / «Назад» at a chapter's edge
   * goes straight into the next / previous chapter on one press, instead of asking for a second
   * press to confirm (the 0.6.23 safety). Off by default. A held key still never flies across.
   */
  continuousReading: boolean;
  setContinuousReading: (v: boolean) => void;
  /**
   * The control window's own animations — fades, rise-ins (1.18.3, users' F1017-04 «Анімації
   * заважають»): off by default; the slides' transition on screen is `appearance.transition`.
   */
  uiMotion: boolean;
  setUiMotion: (v: boolean) => void;
  /** 1: the old default «Плавний» became «Без анімації» once (1.18.3) — not again after a choice */
  motionDefaults?: 1;
  /** 1: the old default search scope «поточний» became «усі» once (1.23.0-beta.3) — not again after a choice */
  searchDefaults?: 1;
  /**
   * 1: this keymap was read in the desktop app — its browser defaults became the app's (1.24.0-beta.4);
   * 2: and on a Mac back / forward got their ⌘[ ⌘]
   */
  keymapApp?: 1 | 2;
  /**
   * «Кілька віршів — на екран після Enter» (1.13.0-beta.1, users' report F1010-05): while the
   * screen follows the selection, verses added with Ctrl / ⌘ / Shift gather in the preview and go
   * on screen together on Enter, «На екран» or «Далі». On by default.
   */
  pickBeforeEnter: boolean;
  setPickBeforeEnter: (v: boolean) => void;
  /** When true, mirror the live slide to the server so phones can follow along. */
  followAlong: boolean;
  /** The viewers' QR in a corner of the output while follow-along is on (0.6.16). */
  followQrCorner: boolean;
  /** How the viewers' QR is drawn on the output (0.6.20). */
  followQrStyle: QrStyle;
  /** Active positioned layout; null → the default centred layout. */
  slideTemplate: SlideTemplate | null;
  history: RefItem[];
  bookmarks: RefItem[];
  /**
   * The short name of each translation id the control window last saw (1.27.0-beta.1, F1205-09): a library
   * built anew renumbers them, and what points at an old id follows its translation (lib/translationIds.ts).
   */
  translationNames: Record<string, string>;
  /** Recently projected free-text slides (newest first) — «Історія», by day since 1.22.0-beta.3. */
  recentTexts: TextItem[];
  /** «Збережені» own texts (1.22.0-beta.3, F1107-18), newest first. */
  savedTexts: TextItem[];
  /** Keep a text in «Збережені» (or bring it to the top); again with `false` — take it out. */
  setTextSaved: (item: TextItem, saved: boolean) => void;
  /** Operator keyboard shortcuts (action id → react-hotkeys-hook combo). */
  keymap: Keymap;
  /** Saved appearance presets (look + layout bundles). */
  presets: AppearancePreset[];
  outputs: OutputSettings;
  /**
   * «Архів» (1.26.0-beta.2, the author): translations (by their short names) and presentation bundles
   * (by name) put out of the way — last in the lists, not searched by themselves; nothing is deleted.
   */
  archivedTranslations: string[];
  archivedBundles: string[];
  setArchived: (kind: 'translations' | 'bundles', names: string[], archived: boolean) => void;
  /** Interface language (0.11.0). */
  language: Lang;
  setLanguage: (lang: Lang) => void;
  /**
   * «Простий вигляд» (1.8.12-beta.7, F1005-15): the rarely used header tools go into «Ще» and the
   * right column shows only the preview.
   */
  simpleView: boolean;
  setSimpleView: (v: boolean) => void;
  /** «Вікна в одному меню» (1.19.0-beta.4, F1017-12): the header's window tools behind one «Вікна» button */
  windowsMenu: boolean;
  setWindowsMenu: (v: boolean) => void;
  /** Where the «Вірш» field sits by the chapter grid (1.21.0-beta.2, F1024-03): beside / below / off */
  verseField: VerseFieldPlacement;
  setVerseField: (v: VerseFieldPlacement) => void;
  /** The chapter buttons' size (1.21.0-beta.2, F1024-04) */
  chapterSize: ChapterSize;
  setChapterSize: (v: ChapterSize) => void;
  /**
   * Open «Вікно показу» on a second screen by itself when the control window starts (1.21.0-beta.3,
   * F1024-02). null = not chosen: the platform's own — on in the desktop app, off in a browser
   * (1.21.1, F1107: there a pop-up waits for a click); read it through `outputAtStartOn`
   */
  outputAtStart: boolean | null;
  setOutputAtStart: (v: boolean) => void;
  /**
   * «Налаштування — окремим вікном» (1.24.1, the author): every way of opening the settings opens the
   * /settings window (wide: two panes). null = not chosen: on in the desktop app, the panel in a
   * browser; read it through `settingsWindowOn`
   */
  settingsWindow: boolean | null;
  setSettingsWindow: (v: boolean) => void;
  /**
   * The desktop app, a 2nd screen plugged back in (1.24.0-beta.2, the author): the output windows
   * its unplug moved go back full screen, and then — as they were ('return', the default), on
   * «Чорний екран» ('black'), or the screen emptied as by «Очистити» ('clear').
   */
  displayBack: DisplayBack;
  setDisplayBack: (v: DisplayBack) => void;
  /**
   * «Після запуску» (1.28.0-beta.1, F1221-01): the last slide as it was ('last', the default) or «Заставка»
   * over it — only at the app's start (lib/startScreen.ts), never on a reload or a second window
   */
  startScreen: StartScreen;
  setStartScreen: (v: StartScreen) => void;
  /**
   * «Поверх інших вікон» (1.28.0-beta.2, F1221-05/07): the desktop app's full-screen outputs above all ('always', as
   * before) or giving way — a player opened full screen there stays over the show (lib/outputsOnTop.ts tells the shell)
   */
  outputOnTop: OutputOnTop;
  setOutputOnTop: (v: OutputOnTop) => void;
  /** «Переносити рядки» in «Текст на екран» (1.22.0-beta.1, F1107-14): off — every Enter shows where it is */
  textWrap: boolean;
  setTextWrap: (v: boolean) => void;
  /**
   * «YouTube: мій вхід у браузері (Premium)» (1.19.0-beta.11): YouTube's players on youtube.com, not in its
   * privacy mode — they see the browser's Google sign-in (Premium: no ads; the views go into its history)
   */
  youtubeAccount: boolean;
  setYoutubeAccount: (v: boolean) => void;
  /**
   * Cross-references in the control window's verse list (1.23.0-beta.6, the users' F1114-15): a
   * marker with their count at each verse's end (the default; a click lists them), the main ones
   * written at every verse's end, only at the selected verse's end — or none.
   */
  crossRefsShown: CrossRefsShown;
  setCrossRefsShown: (v: CrossRefsShown) => void;
  /** a translation's section titles over its verses in the control window (1.16.0-beta.2) */
  subheadings: boolean;
  setSubheadings: (v: boolean) => void;
  /** project the section subheading on the output screen too, above the verse (1.21.0-beta.6, F1024-05) */
  projectSubheadings: boolean;
  setProjectSubheadings: (v: boolean) => void;
  /** which section-title set each translation shows, by abbr — '' its own (1.16.0-beta.3) */
  subheadingSets: Record<string, string>;
  setSubheadingSet: (translation: string, set: string) => void;
  setOutputs: (patch: Partial<OutputSettings>) => void;
  setLiveFollow: (v: boolean) => void;
  setFollowAlong: (v: boolean) => void;
  setFollowQrCorner: (v: boolean) => void;
  setFollowQrStyle: (v: QrStyle) => void;
  setSlideTemplate: (t: SlideTemplate | null) => void;
  setPanelPlacement: (p: PanelPlacement) => void;
  setLayout: (patch: Partial<PanelLayout>) => void;
  setAppearance: (patch: Partial<Appearance>) => void;
  resetAppearance: () => void;
  pushHistory: (item: RefItem) => void;
  removeHistory: (item: RefItem) => void;
  clearHistory: () => void;
  toggleBookmark: (item: RefItem) => void;
  importBookmarks: (items: RefItem[]) => void;
  pushRecentText: (item: TextItem) => void;
  removeRecentText: (item: TextItem) => void;
  setHotkey: (id: HotkeyActionId, combo: string) => void;
  resetKeymap: () => void;
  /** Snapshot the current appearance + template under `name` (overwrites same name). */
  savePreset: (name: string) => void;
  /** Apply a saved preset's appearance + template. */
  applyPreset: (name: string) => void;
  /** Apply a preset's look directly without adding it to the library (built-ins). */
  applyPresetData: (preset: AppearancePreset) => void;
  deletePreset: (name: string) => void;
  /** Add a preset (from a file) to the library and apply it; returns its name. */
  importPreset: (preset: AppearancePreset) => string;
}

export const DEFAULT_APPEARANCE: Appearance = {
  scriptureFont: '"Lora", Georgia, "Times New Roman", serif',
  textColor: '#f4f4f6',
  textAlign: 'center',
  bgColor: '#000000',
  bgImage: null,
  verseNumbers: 'multi',
  padTop: 4,
  padRight: 4,
  padBottom: 4,
  padLeft: 4,
  padUnit: '%',
  padLink: 'all',
  strongSubline: 'lemma',
  redLetter: true,
  translationDivider: false,
  textScale: 1,
  jesusColor: '#ff6b6b',
  highlightColor: '#ffd43b',
  versesPerSlide: 0,
  reveal: false,
  revealSpotlight: false,
  revealPlaceholders: false,
  // none by default (1.18.3, users' F1017-04 «Анімації заважають»); «Плавний» and the rest in Settings
  transition: 'none',
  coverText: '',
  coverImage: null,
  countdownCaption: '',
  countdownMinutes: 5,
  countdownAfterZero: 'overtime',
  countdownWarnMinutes: 1,
  countdownWarnColor: '#ffb020',
  countdownOverOn: true,
  countdownOverColor: '#ff5a5a',
  countdownBeeps: false,
  countdownPlace: 'cover',
  countdownCorner: 'tr',
  countdownCornerSize: 'md',
  stageTimerMinutes: 15,
  stageTimerAfterZero: 'overtime',
  stageTimerWarnMinutes: 1,
  stageTimerWarnColor: '#ffb020',
  stageTimerOverOn: true,
  stageTimerOverColor: '#ff5a5a',
  stageTimerFont: 'text',
  stageTimerFormat: 'clock',
  stageLayout: 'text',
  stageTextSize: 'md',
  stageShowNext: true,
  stageClockSeconds: true,
  stageTheme: 'dark',
  stageShowOrder: true,
  stageShowPlace: true,
  countdownSize: 'md',
  countdownFont: 'text',
  countdownFormat: 'clock',
  countdownCaptionAt: 'above',
  videoEnd: 'black',
  videoPhones: 'poster',
  videoScreen: 'yield',
  videoVolume: 1,
};

/**
 * The operator's own content in the appearance — «Заставка» and «Відлік» (1.4.0, 1.5.0): not a
 * look, so a preset neither carries nor replaces it.
 */
const ownContent = (a: Appearance) => ({
  coverText: a.coverText,
  coverImage: a.coverImage,
  countdownCaption: a.countdownCaption,
  countdownMinutes: a.countdownMinutes,
  countdownAfterZero: a.countdownAfterZero,
  countdownBeeps: a.countdownBeeps,
  countdownPlace: a.countdownPlace,
  stageTimerMinutes: a.stageTimerMinutes,
  stageTimerAfterZero: a.stageTimerAfterZero,
  // the speaker timer's look (1.8.6): not the viewers' look a preset is (review of 1.8.6)
  stageTimerWarnMinutes: a.stageTimerWarnMinutes,
  stageTimerWarnColor: a.stageTimerWarnColor,
  stageTimerOverOn: a.stageTimerOverOn,
  stageTimerOverColor: a.stageTimerOverColor,
  stageTimerFont: a.stageTimerFont,
  stageTimerFormat: a.stageTimerFormat,
  // «Сцена» (1.9.0-beta.11): the speaker's window, not the viewers' look
  stageLayout: a.stageLayout,
  stageTextSize: a.stageTextSize,
  stageShowNext: a.stageShowNext,
  stageClockSeconds: a.stageClockSeconds,
  stageTheme: a.stageTheme,
  stageShowOrder: a.stageShowOrder,
  stageShowPlace: a.stageShowPlace,
  // video (1.8.12-beta.3): how this operator runs one, not a look
  videoEnd: a.videoEnd,
  videoPhones: a.videoPhones,
  videoScreen: a.videoScreen,
  videoVolume: a.videoVolume,
});

export const FONT_OPTIONS = [
  { value: '"Lora", Georgia, "Times New Roman", serif', label: N_('Lora (сериф)') },
  { value: 'Inter, system-ui, sans-serif', label: N_('Inter (без зарубок)') },
  { value: 'Georgia, "Times New Roman", serif', label: 'Georgia' },
  { value: '"Times New Roman", serif', label: 'Times New Roman' },
  { value: 'system-ui, -apple-system, sans-serif', label: N_('Системний') },
];

export const refKey = (i: RefItem) => `${i.translationId}-${i.bookNumber}-${i.chapter}-${i.verse}`;
/**
 * A bookmark's key: the place and the whole pick — «Ів 3:16» and «Ів 3:16–18» are two bookmarks
 * (1.13.0-beta.3, the author's Q8c); «Історія» keeps one row per place (`refKey`).
 */
export const bookmarkKey = (i: RefItem) =>
  `${refKey(i)}${i.verses && i.verses.length > 1 ? `:${i.verses.join(',')}` : ''}`;
export const textKey = (t: TextItem) => `${t.title}\n${t.body}`;

const ALIGNS: TextAlign[] = ['left', 'center', 'right'];
const TRANSITIONS: SlideTransition[] = ['smooth', 'fast', 'rise', 'none'];

export type VerseNumbers = 'off' | 'multi' | 'always';
const VERSE_NUMBERS: VerseNumbers[] = ['off', 'multi', 'always'];
/** A stored look's numbers: its own, or the old switch — on = «Завжди», off = the new default. */
/** A translation → set map as saved: strings only, a sane size (1.16.0-beta.3). */
function sanitizeSubheadingSets(raw: unknown): Record<string, string> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  return Object.fromEntries(
    Object.entries(raw as Record<string, unknown>)
      .filter(([k, v]) => k && typeof v === 'string' && v.length <= 200)
      .slice(0, 500),
  ) as Record<string, string>;
}

function verseNumbersOf(ap: Record<string, unknown>): VerseNumbers {
  const v = ap.verseNumbers as VerseNumbers;
  if (VERSE_NUMBERS.includes(v)) return v;
  return ap.showVerseNumbers === true ? 'always' : DEFAULT_APPEARANCE.verseNumbers;
}
const PAD_UNITS: PadUnit[] = ['px', '%'];
const PAD_LINKS: PadLink[] = ['all', 'axis', 'none'];
const STRONG_SUBLINES: StrongSubline[] = ['lemma', 'full'];
const OBJECT_KINDS = ['quote', 'reference', 'subline', 'divider'];

const numOr = (v: unknown, d: number) => (Number.isFinite(Number(v)) ? Number(v) : d);
const strOr = (v: unknown, d: string) => (typeof v === 'string' ? v : d);

/**
 * Validate/clamp an arbitrary appearance object field-by-field over the defaults, so
 * an imported preset can't poison the store with wrong-typed values. `bgImage` is
 * dropped — presets carry the *look*, not the (heavy) background image (keeps export
 * files small and the persisted state under the localStorage quota).
 */
function sanitizeAppearance(ap: Record<string, unknown>): Appearance {
  const m = { ...DEFAULT_APPEARANCE, ...ap } as Appearance;
  return {
    scriptureFont: strOr(m.scriptureFont, DEFAULT_APPEARANCE.scriptureFont),
    textColor: strOr(m.textColor, DEFAULT_APPEARANCE.textColor),
    textAlign: ALIGNS.includes(m.textAlign) ? m.textAlign : DEFAULT_APPEARANCE.textAlign,
    bgColor: strOr(m.bgColor, DEFAULT_APPEARANCE.bgColor),
    bgImage: null,
    verseNumbers: verseNumbersOf(ap),
    padTop: numOr(m.padTop, DEFAULT_APPEARANCE.padTop),
    padRight: numOr(m.padRight, DEFAULT_APPEARANCE.padRight),
    padBottom: numOr(m.padBottom, DEFAULT_APPEARANCE.padBottom),
    padLeft: numOr(m.padLeft, DEFAULT_APPEARANCE.padLeft),
    padUnit: PAD_UNITS.includes(m.padUnit) ? m.padUnit : DEFAULT_APPEARANCE.padUnit,
    padLink: PAD_LINKS.includes(m.padLink) ? m.padLink : DEFAULT_APPEARANCE.padLink,
    strongSubline: STRONG_SUBLINES.includes(m.strongSubline)
      ? m.strongSubline
      : DEFAULT_APPEARANCE.strongSubline,
    redLetter: !!m.redLetter,
    translationDivider: m.translationDivider === true,
    textScale: clampTextScale(m.textScale),
    jesusColor: strOr(m.jesusColor, DEFAULT_APPEARANCE.jesusColor),
    highlightColor: strOr(m.highlightColor, DEFAULT_APPEARANCE.highlightColor),
    versesPerSlide: Math.max(0, Math.trunc(numOr(m.versesPerSlide, 0))),
    reveal: !!m.reveal,
    revealSpotlight: !!m.revealSpotlight,
    revealPlaceholders: !!m.revealPlaceholders,
    transition: TRANSITIONS.includes(m.transition) ? m.transition : DEFAULT_APPEARANCE.transition,
    countdownWarnMinutes: (WARN_MINUTES as readonly number[]).includes(m.countdownWarnMinutes)
      ? m.countdownWarnMinutes
      : DEFAULT_APPEARANCE.countdownWarnMinutes,
    countdownWarnColor: strOr(m.countdownWarnColor, DEFAULT_APPEARANCE.countdownWarnColor),
    countdownOverOn: !!m.countdownOverOn,
    countdownOverColor: strOr(m.countdownOverColor, DEFAULT_APPEARANCE.countdownOverColor),
    countdownCorner: lookOf({ corner: m.countdownCorner }).corner,
    countdownCornerSize: lookOf({ cornerSize: m.countdownCornerSize }).cornerSize,
    countdownSize: lookOf({ size: m.countdownSize }).size,
    countdownFont: lookOf({ font: m.countdownFont }).font,
    countdownFormat: lookOf({ format: m.countdownFormat }).format,
    countdownCaptionAt: lookOf({ captionAt: m.countdownCaptionAt }).captionAt,
    // the cover is the operator's content, not a look: a preset carries neither (1.4.0)
    ...ownContent(DEFAULT_APPEARANCE),
  };
}

/** Validate an imported template into a safe `SlideTemplate` (or null) — dropping
 *  garbage so a malformed `objects` can never crash SlideCanvas/TemplateEditor. */
function coerceTemplate(raw: unknown): SlideTemplate | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const r = raw as { name?: unknown; objects?: unknown };
  if (!Array.isArray(r.objects)) return null;
  const objects = r.objects
    .filter((o): o is Record<string, unknown> => !!o && typeof o === 'object')
    .filter((o) => OBJECT_KINDS.includes(o.kind as string))
    .map(
      (o): SlideObject => ({
        kind: o.kind as SlideObject['kind'],
        visible: o.visible !== false,
        x: numOr(o.x, 0),
        y: numOr(o.y, 0),
        w: numOr(o.w, 100),
        h: numOr(o.h, 10),
        align: ALIGNS.includes(o.align as TextAlign) ? (o.align as TextAlign) : 'center',
        size: numOr(o.size, 0),
        ...(typeof o.color === 'string' ? { color: o.color } : {}),
        ...(o.tiedToSubline ? { tiedToSubline: true } : {}),
      }),
    );
  if (objects.length === 0) return null;
  return { name: strOr(r.name, tr('Шаблон')), objects };
}

/** Coerce arbitrary parsed JSON into a safe preset, or null if it isn't a preset file. */
export function coercePreset(
  raw: unknown,
  fallbackName = tr('Імпортований'),
): AppearancePreset | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const r = raw as Record<string, unknown>;
  // Reject unrelated JSON (a wrong file picked by mistake) rather than silently
  // resetting the look to defaults under a "success" toast.
  if (r.$type !== 'verseorchestrator-preset') return null;
  const ap = r.appearance;
  const apObj =
    ap && typeof ap === 'object' && !Array.isArray(ap) ? (ap as Record<string, unknown>) : {};
  const name = (typeof r.name === 'string' && r.name.trim()) || fallbackName;
  return { name, appearance: sanitizeAppearance(apObj), template: coerceTemplate(r.template) };
}

/** Serialize a preset to the shareable file shape. */
export function presetToFile(p: AppearancePreset): PresetFile {
  return {
    $type: 'verseorchestrator-preset',
    version: 1,
    name: p.name,
    appearance: p.appearance,
    template: p.template,
  };
}

/** The interface language a browser prefers of ours (English when it prefers neither). */
function browserLang(): Lang {
  // a real page only: Node has a `navigator` too (with the system's language), and the tests
  // must not depend on the machine they run on
  if (typeof window === 'undefined' || typeof window.document?.createElement !== 'function')
    return 'uk';
  return pickLang(navigator.languages?.length ? navigator.languages : [navigator.language ?? '']);
}

/**
 * Did the last write of the settings reach localStorage (1.4.1)? A full storage used to refuse
 * it silently — in Safari's 5 MB a photo as the logo next to a background photo was enough —
 * and every later change was lost with it, unnoticed: the window that made it still showed it.
 */
let lastSaveOk = true;
const saveFailedWatchers = new Set<() => void>();
export const settingsSaved = (): boolean => lastSaveOk;
/** Called on every write of the settings the browser refuses (a page shows a notice). */
export function onSettingsSaveFailed(cb: () => void): () => void {
  saveFailedWatchers.add(cb);
  return () => {
    saveFailedWatchers.delete(cb);
  };
}

export const useSettings = create<SettingsState>()(
  persist(
    (set) => ({
      appearance: DEFAULT_APPEARANCE,
      search: DEFAULT_SEARCH,
      setSearch: (patch) => set((s) => ({ search: sanitizeSearch({ ...s.search, ...patch }) })),
      panelPlacement: 'aside',
      layout: DEFAULT_LAYOUT,
      liveFollow: true,
      orderFlow: false,
      setOrderFlow: (v) => set({ orderFlow: v === true }),
      orderButtons: 'auto',
      setOrderButtons: (v) => set({ orderButtons: asOrderButtons(v) }),
      continuousReading: false,
      setContinuousReading: (v) => set({ continuousReading: v === true }),
      uiMotion: false,
      setUiMotion: (v) => set({ uiMotion: v === true }),
      motionDefaults: 1,
      searchDefaults: 1,
      pickBeforeEnter: true,
      setPickBeforeEnter: (v) => set({ pickBeforeEnter: v !== false }),
      followAlong: false,
      followQrCorner: false,
      followQrStyle: 'rounded',
      slideTemplate: null,
      history: [],
      bookmarks: [],
      translationNames: {},
      archivedTranslations: [],
      archivedBundles: [],
      setArchived: (kind, names, archived) =>
        set((s) => {
          const key = kind === 'translations' ? 'archivedTranslations' : 'archivedBundles';
          const rest = s[key].filter((n) => !names.includes(n));
          return { [key]: archived ? [...rest, ...names] : rest };
        }),
      recentTexts: [],
      savedTexts: [],
      setTextSaved: (item, saved) =>
        set((s) => {
          const body = item.body.trim();
          if (!body) return s;
          const k = textKey({ title: item.title.trim(), body });
          const rest = s.savedTexts.filter((t) => textKey(t) !== k);
          if (!saved) return { savedTexts: rest };
          const kept: TextItem = {
            title: item.title.trim(),
            body,
            ...(item.align ? { align: item.align } : {}),
            ...(item.slides ? { slides: true } : {}),
            at: Date.now(),
          };
          return { savedTexts: [kept, ...rest].slice(0, SAVED_TEXTS) };
        }),
      keymap: DEFAULT_KEYMAP,
      presets: [],
      outputs: DEFAULT_OUTPUTS,
      language: browserLang(),
      setLanguage: (lang) => set({ language: isLang(lang) ? lang : 'uk' }),
      simpleView: false,
      setSimpleView: (v) => set({ simpleView: v === true }),
      windowsMenu: true,
      setWindowsMenu: (v) => set({ windowsMenu: v === true }),
      verseField: 'beside',
      setVerseField: (v) => set({ verseField: asVerseField(v) }),
      chapterSize: 'md',
      setChapterSize: (v) => set({ chapterSize: asChapterSize(v) }),
      outputAtStart: null,
      setOutputAtStart: (v) => set({ outputAtStart: v === true }),
      settingsWindow: null,
      setSettingsWindow: (v) => set({ settingsWindow: v === true }),
      displayBack: 'return',
      setDisplayBack: (v) => set({ displayBack: asDisplayBack(v) }),
      startScreen: 'last',
      setStartScreen: (v) => set({ startScreen: asStartScreen(v) }),
      outputOnTop: 'always',
      setOutputOnTop: (v) => set({ outputOnTop: asOutputOnTop(v) }),
      textWrap: true,
      setTextWrap: (v) => set({ textWrap: v !== false }),
      youtubeAccount: false,
      setYoutubeAccount: (v) => set({ youtubeAccount: v === true }),
      subheadings: true,
      setSubheadings: (v) => set({ subheadings: v === true }),
      crossRefsShown: 'marker',
      setCrossRefsShown: (v) => set({ crossRefsShown: asCrossRefsShown(v) }),
      projectSubheadings: false,
      setProjectSubheadings: (v) => set({ projectSubheadings: v === true }),
      subheadingSets: {},
      setSubheadingSet: (translation, choice) =>
        set((s) => ({ subheadingSets: { ...s.subheadingSets, [translation]: choice } })),
      setOutputs: (patch) =>
        set((st) => ({ outputs: sanitizeOutputs({ ...st.outputs, ...patch }) })),
      setLiveFollow: (v) => set({ liveFollow: v }),
      setFollowAlong: (v) => set({ followAlong: v }),
      setFollowQrCorner: (v) => set({ followQrCorner: v }),
      setFollowQrStyle: (v) =>
        set({ followQrStyle: v === 'square' || v === 'dots' ? v : 'rounded' }),
      setSlideTemplate: (t) => set({ slideTemplate: t }),
      setPanelPlacement: (p) => set({ panelPlacement: p }),
      setLayout: (patch) => set((s) => ({ layout: clampLayout({ ...s.layout, ...patch }) })),
      setAppearance: (patch) => set((s) => ({ appearance: { ...s.appearance, ...patch } })),
      resetAppearance: () => set({ appearance: DEFAULT_APPEARANCE }),
      pushHistory: (item) =>
        set((s) => {
          const k = refKey(item);
          return { history: [item, ...s.history.filter((h) => refKey(h) !== k)].slice(0, 30) };
        }),
      removeHistory: (item) =>
        set((s) => ({ history: s.history.filter((h) => refKey(h) !== refKey(item)) })),
      clearHistory: () => set({ history: [] }),
      toggleBookmark: (item) =>
        set((s) => {
          const k = bookmarkKey(item);
          const exists = s.bookmarks.some((b) => bookmarkKey(b) === k);
          return {
            bookmarks: exists
              ? s.bookmarks.filter((b) => bookmarkKey(b) !== k)
              : [item, ...s.bookmarks].slice(0, 200),
          };
        }),
      importBookmarks: (items) =>
        set((s) => {
          const seen = new Set(s.bookmarks.map(bookmarkKey));
          const merged = [...s.bookmarks];
          for (const it of items) {
            if (it && it.translationId != null && it.bookNumber != null) {
              const { verses, ...place } = it;
              const kept = keptVerses(verses);
              const b = kept ? { ...place, verses: kept } : place;
              if (seen.has(bookmarkKey(b))) continue;
              seen.add(bookmarkKey(b));
              merged.push(b);
            }
          }
          return { bookmarks: merged.slice(0, 200) };
        }),
      pushRecentText: (item) =>
        set((s) => {
          const body = item.body.trim();
          if (!body) return s;
          const k = textKey({ title: item.title.trim(), body });
          return {
            recentTexts: [
              {
                title: item.title.trim(),
                body,
                ...(item.align ? { align: item.align } : {}),
                ...(item.slides ? { slides: true } : {}),
                at: Date.now(),
              },
              ...s.recentTexts.filter((t) => textKey(t) !== k),
            ].slice(0, TEXT_HISTORY),
          };
        }),
      removeRecentText: (item) =>
        set((s) => ({ recentTexts: s.recentTexts.filter((t) => textKey(t) !== textKey(item)) })),
      setHotkey: (id, combo) => set((s) => ({ keymap: { ...s.keymap, [id]: combo } })),
      resetKeymap: () => set({ keymap: DEFAULT_KEYMAP }),
      savePreset: (name) =>
        set((s) => {
          const n = name.trim();
          if (!n) return s;
          // Snapshot the look but NOT the background image — presets stay small so
          // many can be saved/exported without blowing the localStorage quota.
          const preset: AppearancePreset = {
            name: n,
            appearance: { ...s.appearance, bgImage: null, ...ownContent(DEFAULT_APPEARANCE) },
            template: s.slideTemplate,
          };
          return { presets: [preset, ...s.presets.filter((p) => p.name !== n)].slice(0, 100) };
        }),
      applyPreset: (name) =>
        set((s) => {
          const p = s.presets.find((x) => x.name === name);
          if (!p) return s;
          // Keep the current background image and slide transition — presets don't manage them.
          return {
            appearance: {
              ...DEFAULT_APPEARANCE,
              ...p.appearance,
              bgImage: s.appearance.bgImage,
              transition: s.appearance.transition,
              ...ownContent(s.appearance),
            },
            slideTemplate: p.template ?? null,
          };
        }),
      applyPresetData: (preset) =>
        set((s) => ({
          appearance: {
            ...DEFAULT_APPEARANCE,
            ...preset.appearance,
            bgImage: s.appearance.bgImage,
            // how slides change is the operator's choice, not part of a look (0.6.7)
            transition: s.appearance.transition,
            ...ownContent(s.appearance),
          },
          slideTemplate: preset.template ?? null,
        })),
      deletePreset: (name) => set((s) => ({ presets: s.presets.filter((p) => p.name !== name) })),
      importPreset: (preset) => {
        set((s) => ({
          presets: [preset, ...s.presets.filter((p) => p.name !== preset.name)].slice(0, 100),
          appearance: {
            ...DEFAULT_APPEARANCE,
            ...preset.appearance,
            bgImage: s.appearance.bgImage,
            // how slides change is the operator's choice, not part of a look (0.6.7)
            transition: s.appearance.transition,
            ...ownContent(s.appearance),
          },
          slideTemplate: preset.template ?? null,
        }));
        return preset.name;
      },
    }),
    {
      name: 'vo:settings',
      version: 1,
      // Guard the write so a localStorage quota error (e.g. a large bgImage) can't
      // throw out of an unrelated setState — it degrades to "not persisted" instead, and
      // says so (1.4.1): `settingsSaved`, `onSettingsSaveFailed`.
      storage: createJSONStorage(() => ({
        getItem: (k) => localStorage.getItem(k),
        setItem: (k, v) => {
          try {
            localStorage.setItem(k, v);
            lastSaveOk = true;
          } catch {
            // quota/availability — keep running with in-memory state
            lastSaveOk = false;
            for (const cb of saveFailedWatchers) cb();
          }
        },
        removeItem: (k) => localStorage.removeItem(k),
      })),
      // Deep-merge so appearance fields added later (e.g. padding) fall back to
      // their defaults instead of being dropped for users with stored settings.
      // (Additive change — no version bump/migrate needed; merge backfills.)
      merge: (persisted, current) => {
        // 1.21.0's `autoOutput` (default off) became `outputAtStart` (1.21.1): an «on» stays, an «off»
        // was likely the old default, so it falls back to the platform's own
        const { autoOutput: oldAuto, ...p } = (persisted ?? {}) as Partial<SettingsState> & {
          autoOutput?: unknown;
        };
        // the 0.x switch «Показувати номери віршів» became «Номери віршів на екрані» (1.13.0-beta.1)
        const { showVerseNumbers: _old, ...ap } = (p.appearance ?? {}) as Record<string, unknown>;
        void _old;
        return {
          ...current,
          ...p,
          appearance: {
            ...current.appearance,
            ...ap,
            verseNumbers: verseNumbersOf((p.appearance ?? {}) as Record<string, unknown>),
            // «Анімації заважають» (F1017-04, 1.18.3): the old default «Плавний», kept by those who never
            // chose, becomes «Без анімації» once; a choice made after it stays
            ...(p.motionDefaults !== 1 && ap.transition === 'smooth'
              ? { transition: 'none' as const }
              : {}),
          },
          motionDefaults: 1,
          orderButtons: asOrderButtons(p.orderButtons),
          uiMotion: p.uiMotion === true,
          // Backfill missing actions + drop any non-string/garbage values so every
          // consumer (.split in useHotkeys / settings UI) always gets a valid chord.
          // the browser's defaults become the app's once (1.24.0-beta.4: then «без клавіші» stays)
          keymap: sanitizeKeymap(
            p.keymap,
            undefined,
            undefined,
            IS_DESKTOP && p.keymapApp === undefined,
            IS_DESKTOP && IS_MAC && p.keymapApp !== 2,
          ),
          ...(IS_DESKTOP ? { keymapApp: 2 as const } : {}),
          // the old default 170 grows to the new 240 with the history's text lines (1.13.0-beta.3)
          layout: clampLayout(
            p.layout?.recentHeight === 170 ? { ...p.layout, recentHeight: 240 } : p.layout,
          ),
          outputs: sanitizeOutputs(p.outputs),
          // «Пошук за замовчуванням краще по всіх перекладах» (F1114-09, 1.23.0-beta.3): the old default
          // «поточний», kept by those who never chose, becomes «усі» once; a choice made after it stays
          search: sanitizeSearch(
            p.searchDefaults !== 1 && p.search?.scope === 'current'
              ? { ...p.search, scope: 'all' }
              : p.search,
          ),
          searchDefaults: 1,
          // saved before 0.11.0: the app was Ukrainian; nothing saved: the browser's language
          language: isLang(p.language) ? p.language : persisted ? 'uk' : current.language,
          archivedTranslations: sanitizeNames(p.archivedTranslations),
          archivedBundles: sanitizeNames(p.archivedBundles),
          translationNames: sanitizeNameMap(p.translationNames),
          simpleView: p.simpleView === true,
          crossRefsShown: asCrossRefsShown(p.crossRefsShown),
          displayBack: asDisplayBack(p.displayBack),
          startScreen: asStartScreen(p.startScreen),
          outputOnTop: asOutputOnTop(p.outputOnTop),
          windowsMenu: p.windowsMenu !== false,
          youtubeAccount: p.youtubeAccount === true,
          subheadings: p.subheadings !== false,
          subheadingSets: sanitizeSubheadingSets(p.subheadingSets),
          pickBeforeEnter: p.pickBeforeEnter !== false,
          settingsWindow: typeof p.settingsWindow === 'boolean' ? p.settingsWindow : null,
          outputAtStart:
            typeof p.outputAtStart === 'boolean' ? p.outputAtStart : oldAuto === true ? true : null,
          textWrap: p.textWrap !== false,
          recentTexts: sanitizeTexts(p.recentTexts, TEXT_HISTORY),
          savedTexts: sanitizeTexts(p.savedTexts, SAVED_TEXTS),
        };
      },
    },
  ),
);

/**
 * Put a picked image into the appearance (1.4.1): the logo or the background. One the storage
 * refuses is taken back at once — else the state that can't be stored keeps every later change
 * from saving too. False: not kept (the pages say why: `onSettingsSaveFailed`).
 */
export function setAppearanceImage(field: 'coverImage' | 'bgImage', data: string): boolean {
  const { appearance, setAppearance } = useSettings.getState();
  const before = appearance[field];
  setAppearance(field === 'coverImage' ? { coverImage: data } : { bgImage: data });
  if (lastSaveOk) return true;
  setAppearance(field === 'coverImage' ? { coverImage: before } : { bgImage: before });
  return false;
}
