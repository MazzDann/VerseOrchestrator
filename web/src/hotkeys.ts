import { N_ } from '@vo/shared';

/**
 * User-rebindable keyboard shortcuts: the action registry, default keymap, and
 * helpers to capture a combo from a KeyboardEvent and format one for display.
 *
 * Combo strings use the react-hotkeys-hook grammar: `+` joins modifiers
 * (`ctrl+f`), `,` separates alternatives (`right,down,pagedown`).
 *
 * macOS (0.5.12, Mac test): F-keys there need Fn, so the defaults add ⌘ chords — ⌘↩ on
 * screen, ⌘F / ⇧⌘F search, ⌘K palette — next to the F-keys, which stay. Combos are shown
 * the Mac way there (⇧⌘F).
 */

/**
 * In the desktop app (1.24.0-beta.2): F5 / Ctrl+F5 reload nothing there, so they take the
 * presentation's keys — F5 starts the show as in PowerPoint (the output window on the 2nd
 * screen), Ctrl+F5 empties the screen; «На екран» keeps F2 and Enter (the author, 2026-11-20).
 */
export const IS_DESKTOP =
  typeof window !== 'undefined' && !!(window as unknown as { voDesktop?: unknown }).voDesktop;

/** Running on a Mac (or an iPad with a keyboard)? */
export const IS_MAC =
  typeof navigator !== 'undefined' &&
  /mac|iphone|ipad/i.test(
    (navigator as Navigator & { userAgentData?: { platform?: string } }).userAgentData?.platform ??
      navigator.platform ??
      '',
  );

export type HotkeyActionId =
  | 'advanceNext'
  | 'advancePrev'
  | 'previewNext'
  | 'previewPrev'
  | 'playlistNext'
  | 'playlistPrev'
  | 'chorus'
  | 'project'
  | 'outputWindow'
  | 'liveToggle'
  | 'blank'
  | 'black'
  | 'cover'
  | 'countdown'
  | 'clear'
  | 'restore'
  | 'searchCurrent'
  | 'searchAll'
  | 'searchFocus'
  | 'palette'
  | 'modeBible'
  | 'modeSongs'
  | 'modeDocs'
  | 'modeMedia'
  | 'modeNext'
  | 'modePrev'
  | 'historyFocus'
  | 'bookmarkAdd'
  | 'placeBack'
  | 'placeForward'
  | 'helpKeys'
  | 'controlFullscreen'
  | 'openSettings'
  | 'openFile'
  | 'newText'
  | 'stageWindow'
  | 'closeOutputs'
  | 'unpinAll'
  | 'textBigger'
  | 'textSmaller'
  | 'textReset'
  | 'chapterPrev'
  | 'chapterNext'
  | 'bookPrev'
  | 'bookNext'
  | 'verseField'
  | 'qrToggle'
  | 'videoMute'
  | 'videoStop';

export interface HotkeyActionDef {
  id: HotkeyActionId;
  label: string;
  hint: string;
  /** Whether the action should still fire while a text field is focused (search). */
  enableOnFormTags?: boolean;
  default: string;
  /** extra default chords on macOS, next to `default` */
  mac?: string;
  /** the default on macOS instead of `default` (where macOS itself takes those keys) */
  macInstead?: string;
  /** the default in the desktop app instead of `default` (1.24.0-beta.2: F5 is no reload there) */
  desktopInstead?: string;
  /** …and in the desktop app on a Mac, where it differs from `desktopInstead` */
  macDesktop?: string;
}

/** The operator actions that can be rebound, in display order. */
export const HOTKEY_ACTIONS: HotkeyActionDef[] = [
  {
    id: 'advanceNext',
    label: N_('Далі'),
    hint: N_('Наступний вірш або сторінка'),
    default: 'right,down,pagedown',
  },
  {
    id: 'advancePrev',
    label: N_('Назад'),
    hint: N_('Попередній вірш або сторінка'),
    default: 'left,up,pageup',
  },
  // 1.1.0, the operator's ask: with «Наживо» on, walk the preview ahead while the screen stays.
  // Ctrl+arrows (they only scrolled the list before — Alt+↑/↓ does that now, Control.tsx); on a
  // Mac ⌥, since macOS takes ⌃+arrows for its desktops and Mission Control
  {
    id: 'previewNext',
    label: N_('Прев’ю: далі'),
    hint: N_('Наступний вірш лише в прев’ю — екран стоїть до «На екран»'),
    default: 'ctrl+right,ctrl+down',
    macInstead: 'alt+right,alt+down',
  },
  {
    id: 'previewPrev',
    label: N_('Прев’ю: назад'),
    hint: N_('Попередній вірш лише в прев’ю — екран стоїть до «На екран»'),
    default: 'ctrl+left,ctrl+up',
    macInstead: 'alt+left,alt+up',
  },
  // 1.8.12-beta.6 (F1005-06): the running order item by item from the keyboard — with Shift, the
  // keys a clicker sends stay «Далі»; «Стрілки» can give them ← → (withArrowScheme)
  {
    id: 'playlistNext',
    label: N_('Наступний елемент показу'),
    hint: N_('Наступний елемент послідовності показу — на екран'),
    default: 'shift+pagedown',
  },
  {
    id: 'playlistPrev',
    label: N_('Попередній елемент показу'),
    hint: N_('Попередній елемент послідовності показу — на екран'),
    default: 'shift+pageup',
  },
  // 1.3.0: songs repeat their chorus after every verse, and some have a different one —
  // this finds the next chorus of the open song (shared/src/songs/sections.ts)
  {
    id: 'chorus',
    label: N_('До приспіву'),
    hint: N_('У відкритій презентації: найближчий приспів — одразу на екран'),
    default: 'c',
  },
  {
    id: 'project',
    label: N_('На екран'),
    hint: N_('Показати поточний вибір'),
    enableOnFormTags: true,
    default: 'f5,f2',
    mac: 'meta+enter',
    desktopInstead: 'f2',
  },
  // 1.24.0-beta.2 (the author: «щоб F5 було інтуїтивно як у презентаціях»): the output window on the
  // 2nd screen — F5 in the desktop app; in a browser F5 stays «На екран» (and reloads elsewhere)
  {
    id: 'outputWindow',
    label: N_('Вікно показу'),
    hint: N_('Відкрити вікно показу на другому екрані — як F5 у презентаціях'),
    enableOnFormTags: true,
    default: '',
    desktopInstead: 'f5',
  },
  // 1.23.0-beta.2 (the users' F1114-12: «Наживо можна скороченням перемикати?»)
  {
    id: 'liveToggle',
    label: N_('Наживо: увімкнути / вимкнути'),
    hint: N_('Увімкнено — екран одразу повторює вибір; вимкнено — лише прев’ю до «На екран»'),
    default: 'n',
  },
  {
    id: 'blank',
    label: N_('Сховати текст'),
    hint: N_('Текст згасає, фон лишається; ще раз — той самий слайд назад'),
    default: 'b',
  },
  {
    id: 'black',
    label: N_('Чорний екран'),
    hint: N_('Одразу все чорне, навіть фон; ще раз — усе назад'),
    default: 'period',
  },
  // 1.4.0: the operator's logo and a line of text between items (Налаштування вигляду →
  // Заставка); again — exactly what it covered, like the two toggles above
  {
    id: 'cover',
    label: N_('Заставка'),
    hint: N_('Логотип і текст між елементами; ще раз — те, що було'),
    default: 'l',
  },
  // 1.8.1 (the user's ask: a timer with its own key): the countdown on screen stops and goes
  // on; with none, a new one of the length last chosen in «Відлік»
  {
    id: 'countdown',
    label: N_('Відлік: пауза / далі'),
    hint: N_('Відлік на екрані — пауза або далі; без нього — новий, на час, вибраний у «Відлік»'),
    default: 't',
  },
  {
    id: 'clear',
    label: N_('Очистити'),
    hint: N_('Прибрати слайд з екрана'),
    default: 'escape',
    desktopInstead: 'escape,ctrl+f5',
  },
  {
    id: 'restore',
    label: N_('Повернути на екран'),
    hint: N_('Скасувати «Очистити»: прибраний слайд — знову на екрані'),
    default: 'ctrl+z',
    mac: 'meta+z',
  },
  {
    id: 'searchCurrent',
    label: N_('Пошук (поточний)'),
    hint: N_('Пошук у поточному модулі'),
    enableOnFormTags: true,
    default: 'f3,ctrl+f',
    mac: 'meta+f',
  },
  {
    id: 'searchAll',
    label: N_('Пошук (усі)'),
    hint: N_('Пошук в усіх модулях'),
    enableOnFormTags: true,
    default: 'f4',
    mac: 'meta+shift+f',
  },
  {
    // 1.8.12-beta.4 (F1005-07): LibreWolf / Firefox keep Ctrl+F for their own find bar
    id: 'searchFocus',
    label: N_('До поля пошуку'),
    hint: N_('Курсор у полі пошуку вгорі — клавіша, якої браузер не забирає'),
    default: 'slash',
    // and Ctrl+L, as a browser's address bar (1.24.0-beta.3, the desktop app)
    desktopInstead: 'slash,ctrl+l',
    macDesktop: 'slash,ctrl+l,meta+l',
  },
  {
    id: 'palette',
    label: N_('Палітра команд'),
    hint: N_('Швидкий пошук дій, книг і презентацій'),
    enableOnFormTags: true,
    default: 'ctrl+k,ctrl+p',
    mac: 'meta+k',
  },
  // the modes from the keyboard (1.19.0-beta.1, F1017-02): Ctrl+1…4 and Ctrl+Tab as in a browser's tabs — the
  // desktop app gets them; a browser keeps them for its own tabs, so Alt+1…4 there (⌘1…4 in the app on a Mac)
  ...(
    [
      ['modeBible', N_('Режим «Біблія»'), '1'],
      ['modeSongs', N_('Режим «Презентації»'), '2'],
      ['modeDocs', N_('Режим «Документи»'), '3'],
      ['modeMedia', N_('Режим «Медіа»'), '4'],
    ] as const
  ).map(
    ([id, label, n]): HotkeyActionDef => ({
      id,
      label,
      hint: N_(
        'Ctrl+цифра (⌘ на Mac) — в окремому застосунку; у браузері Alt+цифра: Ctrl+цифри браузер бере собі',
      ),
      enableOnFormTags: true,
      default: `ctrl+${n},alt+${n}`,
      mac: `meta+${n}`,
    }),
  ),
  {
    id: 'modeNext',
    label: N_('Наступний режим'),
    hint: N_('Біблія → Презентації → Документи → Медіа; Ctrl+Tab — лише в окремому застосунку'),
    enableOnFormTags: true,
    default: 'ctrl+tab',
  },
  {
    id: 'modePrev',
    label: N_('Попередній режим'),
    hint: N_('Назад по режимах; Ctrl+Shift+Tab — лише в окремому застосунку'),
    enableOnFormTags: true,
    default: 'ctrl+shift+tab',
  },
];

/**
 * Keys a browser keeps for itself — the desktop app hands them to the app (1.24.0-beta.2, the
 * author's picks): «Історія», «Збережене», back / forward, the key cheat sheet, full screen, the
 * settings, a file. In a browser none of them has a key (each can be given one).
 */
HOTKEY_ACTIONS.push(
  ...(
    [
      [
        'historyFocus',
        N_('До «Історії»'),
        N_('Курсор у список «Історія»: ↑ ↓ вибрати, Enter відкрити'),
        'ctrl+h',
        'ctrl+h,meta+y',
      ],
      [
        'bookmarkAdd',
        N_('У «Збережене»'),
        N_('Вибране місце — у «Збережене»'),
        'ctrl+d',
        'ctrl+d,meta+d',
      ],
      [
        'placeBack',
        N_('Назад по місцях'),
        N_('До місця, відкритого перед цим, — як «назад» у браузері'),
        'alt+left',
        'meta+bracketleft',
      ],
      [
        'placeForward',
        N_('Вперед по місцях'),
        N_('Знову до місця, з якого повернулися'),
        'alt+right',
        'meta+bracketright',
      ],
      ['helpKeys', N_('Підказка клавіш'), N_('Ця підказка (як «?»)'), 'f1'],
      [
        'controlFullscreen',
        N_('Вікно керування на весь екран'),
        N_('Вікно керування на весь екран і назад'),
        'f11',
        'f11,ctrl+meta+f',
      ],
      [
        'openSettings',
        N_('Налаштування'),
        N_('Відкрити налаштування вигляду'),
        'ctrl+comma',
        'ctrl+comma,meta+comma',
      ],
      [
        'openFile',
        N_('Відкрити файл'),
        N_('Презентація, документ, картинка чи відео з диска — як перетягнуті у вікно'),
        'ctrl+o',
        'ctrl+o,meta+o',
      ],
      // 1.24.0-beta.3 (the author's picks)
      [
        'newText',
        N_('Новий «Текст на екран»'),
        N_('Курсор у поле «Текст на екран»'),
        'ctrl+n',
        'ctrl+n,meta+n',
      ],
      [
        'stageWindow',
        N_('Вікно «Сцена»'),
        N_('Відкрити «Сцену» на вільному екрані'),
        'ctrl+shift+f5',
      ],
      ['closeOutputs', N_('Закрити вікна показу'), N_('Закрити всі вікна «Показ»'), 'ctrl+w'],
      [
        'unpinAll',
        N_('Показ іде на: усі'),
        N_('Відкріпити всі вікна показу — вони знову йдуть за показом'),
        'ctrl+e',
      ],
      [
        'textBigger',
        N_('Текст більший'),
        N_('Текст на екрані більший — до найбільшого, що вміщається'),
        'ctrl+equal,ctrl+add',
        'ctrl+equal,ctrl+add,meta+equal,meta+add',
      ],
      [
        'textSmaller',
        N_('Текст менший'),
        N_('Текст на екрані менший'),
        'ctrl+minus,ctrl+subtract',
        'ctrl+minus,ctrl+subtract,meta+minus,meta+subtract',
      ],
      [
        'textReset',
        N_('Текст звичайний'),
        N_('Текст на екрані знову найбільший, що вміщається'),
        'ctrl+0',
        'ctrl+0,meta+0',
      ],
      [
        'chapterPrev',
        N_('Попередній розділ'),
        N_('Відкрити попередній розділ книги'),
        'ctrl+pageup',
      ],
      [
        'chapterNext',
        N_('Наступний розділ'),
        N_('Відкрити наступний розділ книги'),
        'ctrl+pagedown',
      ],
      ['bookPrev', N_('Попередня книга'), N_('Відкрити попередню книгу'), 'ctrl+shift+pageup'],
      ['bookNext', N_('Наступна книга'), N_('Відкрити наступну книгу'), 'ctrl+shift+pagedown'],
      [
        'verseField',
        N_('До поля «Вірш»'),
        N_('Курсор у поле «Вірш» біля розділів'),
        'ctrl+g',
        'ctrl+g,meta+g',
      ],
      ['qrToggle', N_('QR для глядачів'), N_('QR на екран і назад'), 'ctrl+q'],
      [
        'videoMute',
        N_('Відео: без звуку'),
        N_('Вимкнути й увімкнути звук відео з файлу'),
        'ctrl+m',
      ],
      ['videoStop', N_('Зупинити відео'), N_('Прибрати відео з екрана'), 'ctrl+shift+m'],
    ] as const
  ).map(
    ([id, label, hint, desktop, macDesktop]): HotkeyActionDef => ({
      id,
      label,
      hint,
      default: '',
      desktopInstead: desktop,
      // on a Mac in the app also the ⌘ chord it is known by there (the Mac check of 1.25.4: only ⌃ worked);
      // ⌥← / ⌥→ are the preview's keys, so back / forward are ⌘[ ⌘]. Not ⌘H ⌘M ⌘Q ⌘W: macOS's own
      ...(macDesktop !== undefined ? { macDesktop } : {}),
    }),
  ),
);

export type Keymap = Record<HotkeyActionId, string>;

/** The keys' groups in «Гарячі клавіші» and the «?» sheet (1.24.0-beta.4, the author's ask). */
export type HotkeyGroup = 'show' | 'find' | 'windows' | 'modes' | 'app';
export const HOTKEY_GROUPS: { id: HotkeyGroup; label: string }[] = [
  { id: 'show', label: N_('Показ') },
  { id: 'find', label: N_('Перехід і пошук') },
  { id: 'windows', label: N_('Вікна') },
  { id: 'modes', label: N_('Режими') },
  { id: 'app', label: N_('Застосунок') },
];
const GROUP_OF: Partial<Record<HotkeyActionId, HotkeyGroup>> = {
  searchCurrent: 'find',
  searchAll: 'find',
  searchFocus: 'find',
  palette: 'find',
  historyFocus: 'find',
  bookmarkAdd: 'find',
  placeBack: 'find',
  placeForward: 'find',
  chapterPrev: 'find',
  chapterNext: 'find',
  bookPrev: 'find',
  bookNext: 'find',
  verseField: 'find',
  newText: 'find',
  outputWindow: 'windows',
  stageWindow: 'windows',
  closeOutputs: 'windows',
  unpinAll: 'windows',
  controlFullscreen: 'windows',
  modeBible: 'modes',
  modeSongs: 'modes',
  modeDocs: 'modes',
  modeMedia: 'modes',
  modeNext: 'modes',
  modePrev: 'modes',
  helpKeys: 'app',
  openSettings: 'app',
  openFile: 'app',
};
/** An action's group; the show's own keys are the rest. */
export const groupOf = (id: HotkeyActionId): HotkeyGroup => GROUP_OF[id] ?? 'show';

/** Where a key acts (1.24.0-beta.4): also in a text field; only in the desktop app. */
export function whereItWorks(a: HotkeyActionDef): { inFields: boolean; appOnly: boolean } {
  return { inFields: !!a.enableOnFormTags, appOnly: !a.default && !!a.desktopInstead };
}

/** One more key for an action (1.24.0-beta.4): appended once; `remove` takes one out. */
export function addChord(combo: string, chord: string): string {
  const list = combo.split(',').filter(Boolean);
  return list.includes(chord) ? combo : [...list, chord].join(',');
}
export function removeChord(combo: string, chord: string): string {
  return combo
    .split(',')
    .filter((c) => c && c !== chord)
    .join(',');
}

/** Ready key sets (1.24.0-beta.4): the standard, as in PowerPoint, for a clicker. */
export type KeySet = 'standard' | 'powerpoint' | 'clicker';
export const KEY_SETS: { id: KeySet; label: string; hint: string }[] = [
  { id: 'standard', label: N_('Стандартний'), hint: N_('Клавіші застосунку як від початку') },
  {
    id: 'powerpoint',
    label: N_('Як у PowerPoint'),
    hint: N_(
      'Пробіл і N — далі, P і Backspace — назад, B і . — чорний екран, W і , — сховати текст, F5 — вікно показу',
    ),
  },
  {
    id: 'clicker',
    label: N_('Клікер'),
    hint: N_(
      'Лише те, що надсилає клікер: стрілки, PageUp/PageDown, B, ., F5, Esc — літери без дій, щоб випадковий натиск нічого не зробив',
    ),
  },
];
export function keySet(id: KeySet, mac: boolean = IS_MAC, desktop: boolean = IS_DESKTOP): Keymap {
  const base = defaultKeymap(mac, desktop);
  if (id === 'powerpoint')
    return {
      ...base,
      advanceNext: addChord(addChord(base.advanceNext, 'space'), 'n'),
      advancePrev: addChord(addChord(base.advancePrev, 'p'), 'backspace'),
      black: 'b,period',
      blank: 'w,comma',
      outputWindow: 'f5',
      project: mac ? 'f2,meta+enter' : 'f2',
      liveToggle: '',
    };
  if (id === 'clicker')
    return {
      ...base,
      outputWindow: desktop ? 'f5' : '',
      project: mac ? 'f2,meta+enter' : 'f2',
      chorus: '',
      cover: '',
      countdown: '',
      liveToggle: '',
    };
  return base;
}

const defaultFor = (a: HotkeyActionDef, mac: boolean, desktop = IS_DESKTOP) => {
  if (mac && desktop && a.macDesktop !== undefined) return a.macDesktop;
  const base = desktop && a.desktopInstead !== undefined ? a.desktopInstead : a.default;
  if (mac && a.macInstead) return a.macInstead;
  if (mac && a.mac) return base ? `${base},${a.mac}` : a.mac;
  return base;
};

/** The default keymap for a platform (the Mac one adds the ⌘ chords; the desktop app its F5s). */
export function defaultKeymap(mac: boolean = IS_MAC, desktop: boolean = IS_DESKTOP): Keymap {
  return Object.fromEntries(
    HOTKEY_ACTIONS.map((a) => [a.id, defaultFor(a, mac, desktop)]),
  ) as Keymap;
}

export const DEFAULT_KEYMAP: Keymap = defaultKeymap();

/**
 * What the arrows do (1.8.12-beta.6, F1005-06 — the author's call: as before by default, a choice in
 * «Клавіші»): «same» — all four step on («Далі / Назад»); «screenPreview» — ← → step the screen, ↑ ↓ only
 * the preview; «versesItems» — ↑ ↓ step the verses, ← → the running order's items. A scheme only writes
 * the bindings of these actions, each stays editable; `arrowScheme` reads which one they match.
 */
export type ArrowScheme = 'same' | 'screenPreview' | 'previewScreen' | 'versesItems';
export const ARROW_SCHEMES: { id: ArrowScheme; label: string; hint: string }[] = [
  { id: 'same', label: N_('Усі — далі / назад'), hint: N_('Усі чотири стрілки крокують показом') },
  {
    id: 'screenPreview',
    label: N_('← → екран, ↑ ↓ прев’ю'),
    hint: N_('↑ ↓ ведуть лише прев’ю, екран чекає «На екран»'),
  },
  {
    // F1205-08 (the users, 2026-12-05): the other way round
    id: 'previewScreen',
    label: N_('↑ ↓ екран, ← → прев’ю'),
    hint: N_('← → ведуть лише прев’ю, екран чекає «На екран»'),
  },
  {
    id: 'versesItems',
    label: N_('↑ ↓ вірші, ← → елементи'),
    hint: N_('← → — попередній / наступний елемент послідовності показу'),
  },
];
const ARROW_ACTIONS = [
  'advanceNext',
  'advancePrev',
  'previewNext',
  'previewPrev',
  'playlistNext',
  'playlistPrev',
] as const;

function schemeKeys(scheme: ArrowScheme, mac: boolean): Partial<Keymap> {
  const d = defaultKeymap(mac);
  const base = Object.fromEntries(ARROW_ACTIONS.map((id) => [id, d[id]])) as Partial<Keymap>;
  if (scheme === 'screenPreview')
    return {
      ...base,
      advanceNext: 'right,pagedown',
      advancePrev: 'left,pageup',
      previewNext: `down,${d.previewNext}`,
      previewPrev: `up,${d.previewPrev}`,
    };
  if (scheme === 'previewScreen')
    return {
      ...base,
      advanceNext: 'down,pagedown',
      advancePrev: 'up,pageup',
      previewNext: `right,${d.previewNext}`,
      previewPrev: `left,${d.previewPrev}`,
    };
  if (scheme === 'versesItems')
    return {
      ...base,
      advanceNext: 'down,pagedown',
      advancePrev: 'up,pageup',
      playlistNext: `right,${d.playlistNext}`,
      playlistPrev: `left,${d.playlistPrev}`,
    };
  return base;
}

/** The keymap with the arrows of a scheme (the other actions untouched). */
export function withArrowScheme(keymap: Keymap, scheme: ArrowScheme, mac = IS_MAC): Keymap {
  return { ...keymap, ...schemeKeys(scheme, mac) };
}

/** The scheme the arrows' bindings match, or null — the operator's own. */
export function arrowScheme(keymap: Keymap, mac = IS_MAC): ArrowScheme | null {
  return (
    ARROW_SCHEMES.map((s) => s.id).find((id) => {
      const keys = schemeKeys(id, mac);
      return ARROW_ACTIONS.every((a) => keymap[a] === keys[a]);
    }) ?? null
  );
}

/**
 * Mirror of react-hotkeys-hook's internal `mapKey`: its special-key table plus the
 * same lowercase + strip, so a token we emit equals what rhh computes at match time
 * (rhh compares the hotkey token against mapKey(e.code) and e.key.toLowerCase()).
 */
const RHH_SPECIAL: Record<string, string> = {
  esc: 'escape',
  return: 'enter',
  '.': 'period',
  ',': 'comma',
  '-': 'slash',
  ' ': 'space',
  '`': 'backquote',
  '#': 'backslash',
  '+': 'bracketright',
};
function mapKey(raw: string | undefined): string {
  return ((raw && RHH_SPECIAL[raw]) || raw || '')
    .trim()
    .toLowerCase()
    .replace(/key|digit|numpad|arrow/, '');
}

/** The parts of a keydown a chord is made of (a KeyboardEvent is one; tests pass plain objects). */
export type KeyChord = Pick<
  KeyboardEvent,
  'key' | 'code' | 'ctrlKey' | 'altKey' | 'shiftKey' | 'metaKey'
>;

/**
 * Build a combo string from a keydown event, or null for a lone modifier press.
 * The base token is derived from `e.code` the way react-hotkeys-hook does — so it
 * matches at press time regardless of layout/shift (e.g. main '+' → 'equal', numpad
 * '+' → 'add', Shift+3 → 'shift+3'), not the unmatchable shifted glyph from e.key.
 * Falls back to e.key when there is no code. Modifiers (ctrl, alt, shift, meta) are
 * order-independent flags in rhh; we emit a stable order for display.
 */
export function comboFromEvent(e: KeyChord): string | null {
  if (['Control', 'Alt', 'Shift', 'Meta'].includes(e.key)) return null;
  const mods: string[] = [];
  if (e.ctrlKey) mods.push('ctrl');
  if (e.altKey) mods.push('alt');
  if (e.shiftKey) mods.push('shift');
  if (e.metaKey) mods.push('meta');
  const base = mapKey(e.code) || mapKey(e.key);
  if (!base) return null;
  return [...mods, base].join('+');
}

const DISPLAY: Record<string, string> = {
  ctrl: 'Ctrl',
  alt: 'Alt',
  shift: 'Shift',
  meta: 'Meta',
  up: '↑',
  down: '↓',
  left: '←',
  right: '→',
  pageup: 'PageUp',
  pagedown: 'PageDown',
  period: '.',
  comma: ',',
  space: 'Space',
  escape: 'Esc',
  enter: 'Enter',
  equal: '=',
  minus: '-',
  slash: '/',
  backslash: '\\',
  backquote: '`',
  bracketleft: '[',
  bracketright: ']',
  semicolon: ';',
  quote: "'",
  add: '+',
  subtract: '−',
  multiply: '×',
  divide: '÷',
  decimal: '.',
};

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** macOS symbols, modifiers in the Mac order ⌃⌥⇧⌘. */
const MAC_MODS = ['ctrl', 'alt', 'shift', 'meta'];
const MAC_DISPLAY: Record<string, string> = {
  ctrl: '⌃',
  alt: '⌥',
  shift: '⇧',
  meta: '⌘',
  enter: '↩',
  escape: '⎋',
};

/** Pretty single-alternative combo: 'ctrl+f' → 'Ctrl + F'; on a Mac 'meta+shift+f' → '⌘⇧F'. */
export function formatChord(chord: string, mac: boolean = IS_MAC): string {
  const parts = chord.split('+');
  const key = (p: string) => DISPLAY[p] ?? (p.length === 1 ? p.toUpperCase() : cap(p));
  if (!mac) return parts.map(key).join(' + ');
  const mods = MAC_MODS.filter((m) => parts.includes(m)).map((m) => MAC_DISPLAY[m]);
  const rest = parts.filter((p) => !MAC_MODS.includes(p)).map((p) => MAC_DISPLAY[p] ?? key(p));
  return [...mods, ...rest].join('');
}

/** Pretty full combo (with alternatives): 'right,down' → '→  /  ↓'. */
export function formatCombo(combo: string, mac: boolean = IS_MAC): string {
  return combo
    .split(',')
    .filter(Boolean)
    .map((c) => formatChord(c, mac))
    .join('  /  ');
}

/** Is this keydown one of the combo's chords? */
export function matchesCombo(e: KeyChord, combo: string): boolean {
  const chord = comboFromEvent(e);
  return !!chord && combo.split(',').includes(chord);
}

/**
 * The «/» typed, whatever key makes it (1.9.7, Mac check): `searchFocus` is bound to the physical
 * key US keyboards print «/» on — on the Ukrainian layout that key types «.» and «/» is elsewhere
 * (with ⇧). While the action keeps its default, the character itself goes to the search field too.
 */
export function slashTyped(e: KeyChord & { key: string }, keymap: Keymap): boolean {
  return (
    // the app's default has more than one key (1.24.0-beta.3)
    keymap.searchFocus.split(',').includes('slash') &&
    e.key === '/' &&
    !e.ctrlKey &&
    !e.altKey &&
    !e.metaKey &&
    !matchesCombo(e, keymap.searchFocus)
  );
}

/**
 * Which way a key steps what owns the arrows — a song's stanzas, an album (1.8.12-beta.6): the
 * «Далі / Назад» keys, and the plain arrows and PageUp / PageDown — unless the running order has
 * the key (`playlistNext` / `playlistPrev`, «↑ ↓ вірші, ← → елементи»): that one passes on.
 */
export function stepDirection(e: KeyChord, keymap: Keymap): 1 | -1 | 0 {
  if (matchesCombo(e, keymap.playlistNext) || matchesCombo(e, keymap.playlistPrev)) return 0;
  if (matchesCombo(e, keymap.advanceNext)) return 1;
  if (matchesCombo(e, keymap.advancePrev)) return -1;
  if (e.ctrlKey || e.altKey || e.metaKey) return 0;
  if (['ArrowDown', 'ArrowRight', 'PageDown'].includes(e.key)) return 1;
  if (['ArrowUp', 'ArrowLeft', 'PageUp'].includes(e.key)) return -1;
  return 0;
}

/**
 * One spelling per chord (1.9.7, Mac check): modifiers in a fixed order, lower case — a recorded
 * 'shift+meta+f' is the default 'meta+shift+f'.
 */
const MOD_ORDER = ['mod', 'ctrl', 'alt', 'shift', 'meta'];
export function canonChord(chord: string): string {
  const parts = chord.trim().toLowerCase().split('+').filter(Boolean);
  const mods = MOD_ORDER.filter((m) => parts.includes(m));
  const keys = parts.filter((p) => !MOD_ORDER.includes(p));
  return [...mods, ...keys].join('+');
}

/** Action ids whose keymap entry shares an alternative chord with `chord` (excluding `self`). */
export function findConflicts(
  keymap: Keymap,
  chord: string,
  self: HotkeyActionId,
): HotkeyActionId[] {
  const c = canonChord(chord);
  return (Object.keys(keymap) as HotkeyActionId[]).filter(
    (id) => id !== self && keymap[id].split(',').some((k) => canonChord(k) === c),
  );
}

/** Other actions that share any chord with `self` given the live keymap (for the conflict banner). */
export function conflictsForAction(keymap: Keymap, self: HotkeyActionId): HotkeyActionId[] {
  const out = new Set<HotkeyActionId>();
  for (const chord of keymap[self].split(',').filter(Boolean)) {
    for (const id of findConflicts(keymap, chord, self)) out.add(id);
  }
  return [...out];
}

/**
 * Coerce a persisted/foreign keymap into a valid one: every action gets a string chord or
 * its default. An action still on the other platform's default gets this platform's: on a
 * Mac the ⌘ chords are added to a keymap saved elsewhere or before 0.5.12, and elsewhere
 * they are dropped from one saved on a Mac (settings travel with the app folder since
 * 0.7.4). Anything the user changed stays.
 */
export function sanitizeKeymap(
  raw: unknown,
  mac: boolean = IS_MAC,
  desktop: boolean = IS_DESKTOP,
  /**
   * a keymap saved in a browser, read in the desktop app for the first time: the browser's
   * defaults become the app's (1.24.0-beta.2) — once (`keymapApp`, 1.24.0-beta.4), so a key
   * cleared on purpose in the app («без клавіші») stays cleared
   */
  fromBrowser: boolean = desktop,
  /** the app on a Mac, once (`keymapApp` 2): «назад / вперед по місцях» had no key there by default */
  macBack: boolean = false,
): Keymap {
  const r = (raw ?? {}) as Record<string, unknown>;
  const keymap = Object.fromEntries(
    HOTKEY_ACTIONS.map((a) => {
      const v = r[a.id];
      // missing (an action newer than the keymap) or the other platform's default: this one's own;
      // '' is «без клавіші» on purpose since 1.24.0-beta.4 and stays
      if (
        typeof v !== 'string' ||
        (v !== '' && v === defaultFor(a, !mac, desktop)) ||
        (fromBrowser && desktop && v === defaultFor(a, mac, false))
      )
        return [a.id, defaultFor(a, mac, desktop)];
      return [a.id, v];
    }),
  ) as Keymap;
  if (macBack)
    for (const a of HOTKEY_ACTIONS)
      if ((a.id === 'placeBack' || a.id === 'placeForward') && keymap[a.id] === '')
        keymap[a.id] = defaultFor(a, mac, desktop);
  // an arrow scheme chosen on the other platform (1.9.7, Mac check: «← → екран, ↑ ↓ прев’ю» from
  // Windows kept ⌃→ / ⌃↓ on a Mac — Mission Control's): the same scheme in this platform's keys
  const theirs = arrowScheme(r as Keymap, !mac);
  if (theirs && theirs !== 'same' && !arrowScheme(r as Keymap, mac))
    return withArrowScheme(keymap, theirs, mac);
  return keymap;
}
