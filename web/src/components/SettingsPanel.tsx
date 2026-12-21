import {
  createContext,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { LANG_NAMES, LANGS, type Lang } from '@vo/shared';
import {
  createTheme,
  MantineThemeProvider,
  Stack,
  Select,
  ColorInput,
  SegmentedControl,
  Switch,
  NumberInput,
  Button,
  Text,
  Group,
  FileButton,
  ActionIcon,
  Accordion,
  Textarea,
  TextInput,
} from '@mantine/core';
import {
  IconUpload,
  IconTrash,
  IconRefresh,
  IconBooks,
  IconChartBar,
  IconDatabaseImport,
  IconExternalLink,
  IconSearch,
} from '@tabler/icons-react';
import {
  findSettings,
  isSection,
  textHolds,
  useSettingsFind,
  type SettingsSectionId,
} from '../lib/settingsSearch';
import { SettingsNav, ThemeHeading } from './SettingsNav';
import { desktopOutputsOnTop, inDesktop, outputAtStartOn, settingsWindowOn } from '../lib/desktop';
import { notifications } from '@mantine/notifications';
import {
  useSettings,
  setAppearanceImage,
  FONT_OPTIONS,
  videoEndOf,
  videoPhonesOf,
  videoScreenOf,
  type TextAlign,
  type PadUnit,
  type PadLink,
  type StrongSubline,
  type SearchPlace,
  type VerseNumbers,
  clampTextScale,
  type CrossRefsShown,
  type DisplayBack,
  type StartScreen,
  type OutputOnTop,
  type VerseFieldPlacement,
} from '../settingsStore';
import type { SlideTransition } from '../presenterBus';
import { fileToDownscaledDataUrl, fileToLogoDataUrl } from '../lib/image';
import { warmAudio } from '../lib/countdownSound';
import {
  WARN_MINUTES,
  type CaptionAt,
  type CornerAt,
  type CornerSize,
  type TimerFont,
  type TimerFormat,
  type TimerSize,
} from '../lib/countdown';
import { TemplateEditor } from './TemplateEditor';
import { HotkeysSettings } from './HotkeysSettings';
import { PresetsSection } from './PresetsSection';
import { DataSourceSection } from './DataSourceSection';
import { SemanticSection } from './SemanticSection';
import { DiskSection } from './DiskSection';
import { SubheadingSetPicker } from './SubheadingSetPicker';
import { useModulesPanel } from '../lib/modules';
import { rebuildProgress, useRebuildLibrary } from '../lib/rebuild';
import { StandbySection } from './StandbySection';
import { UpdateSection } from './UpdateSection';
import { BackupSection } from './BackupSection';
import { CopyImportSection } from './CopyImportSection';
import { FeedbackSection } from './FeedbackSection';
import { ShutdownSection } from './ShutdownSection';
import { ShortcutSection } from './ShortcutSection';
import { BrowserSection } from './BrowserSection';
import { DesktopSection } from './DesktopSection';
import { useEffectiveSource } from '../dataSourceStore';
import { useServer, NEEDS_SERVER, versionHeading } from '../serverStore';
import { openSettingsWindow } from '../openPresenter';
import { tr, useLang } from '../i18n';
import { formatCombo } from '../hotkeys';
import { stageLook, type StageLayout, type StageTextSize, type StageTheme } from '../lib/stage';

/** One size for every field of the settings (1.25.4); the names and notes: styles.css `.vo-settings`. */
const settingsSizes = createTheme({
  components: Object.fromEntries(
    [
      'Select',
      'SegmentedControl',
      'ColorInput',
      'NumberInput',
      'TextInput',
      'Button',
      'Checkbox',
      'Textarea',
    ].map((name) => [name, { defaultProps: { size: 'xs' } }]),
  ),
});

const inSettingsPage = () =>
  typeof window !== 'undefined' && window.location.pathname === '/settings';

const SECTIONS_KEY = 'vo:settingsSections';
/** «Відкрийте цей розділ» from outside the panel (lib: openSettingsAt) — the event's detail is the section */
export const OPEN_SECTION_EVENT = 'vo:open-settings-section';

/** Appearance controls for the projected screen. Persisted via the settings store. */
export function SettingsPanel({ onDetach }: { onDetach?: () => void } = {}) {
  const a = useSettings((s) => s.appearance);
  // «Сцена» (1.9.0-beta.11): read sound, as the window itself reads it
  const st = stageLook(a);
  const set = useSettings((s) => s.setAppearance);
  const search = useSettings((s) => s.search);
  const setSearch = useSettings((s) => s.setSearch);
  const keymapCover = useSettings((s) => s.keymap.cover);
  const reset = useSettings((s) => s.resetAppearance);
  const template = useSettings((s) => s.slideTemplate);
  const dataSource = useEffectiveSource();
  const serverAvailable = useServer((s) => s.available);
  // the version at the top (2026-10-01): a git checkout by its label, «dev 1.4.2.try7 (mac-test ·
  // 20dd850)», so a test build is told from the release it grew from
  const devLabel = useServer((s) => s.devLabel);
  const placement = useSettings((s) => s.panelPlacement);
  const setPlacement = useSettings((s) => s.setPanelPlacement);
  const simpleView = useSettings((s) => s.simpleView);
  const uiMotion = useSettings((s) => s.uiMotion);
  const setUiMotion = useSettings((s) => s.setUiMotion);
  const subheadingsOn = useSettings((s) => s.subheadings);
  const projectSubheadingsOn = useSettings((s) => s.projectSubheadings);
  const crossRefsShown = useSettings((s) => s.crossRefsShown);
  const displayBack = useSettings((s) => s.displayBack);
  const setSimpleView = useSettings((s) => s.setSimpleView);
  const windowsMenu = useSettings((s) => s.windowsMenu);
  const youtubeAccount = useSettings((s) => s.youtubeAccount);
  const setYoutubeAccount = useSettings((s) => s.setYoutubeAccount);
  const setWindowsMenu = useSettings((s) => s.setWindowsMenu);
  const verseField = useSettings((s) => s.verseField);
  const setVerseField = useSettings((s) => s.setVerseField);
  const chapterSize = useSettings((s) => s.chapterSize);
  const setChapterSize = useSettings((s) => s.setChapterSize);
  const autoOutput = outputAtStartOn(useSettings((s) => s.outputAtStart));
  const startScreen = useSettings((s) => s.startScreen);
  const outputOnTop = useSettings((s) => s.outputOnTop);
  const settingsAsWindow = settingsWindowOn(useSettings((s) => s.settingsWindow));
  const setSettingsAsWindow = useSettings((s) => s.setSettingsWindow);
  const setAutoOutput = useSettings((s) => s.setOutputAtStart);
  const language = useLang();
  const setLanguage = useSettings((s) => s.setLanguage);
  // the search over the settings (1.13.0-beta.3, users' report F1010-11; the author's Q9a: the
  // sections that hold a match open whole, the matches marked)
  const query = useSettingsFind((s) => s.query);
  const setQuery = useSettingsFind((s) => s.setQuery);
  // the labels are matched in the interface's language too
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const found = useMemo(() => findSettings(query), [query, language]);
  const finding = query.trim().length >= 2;
  const shown = useMemo(
    () => (finding ? new Set<string>(found.map((f) => f.section)) : null),
    [finding, found],
  );
  const rootRef = useRef<HTMLDivElement>(null);
  const [findOpen, setFindOpen] = useState<string[] | null>(null);
  useEffect(() => setFindOpen(shown ? [...shown] : null), [shown]);
  // a search ends with the panel: it opens clean next time (Ctrl+K types its own before it opens);
  // a tick later, so StrictMode's trial unmount doesn't wipe the palette's query
  const mounted = useRef(false);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      window.setTimeout(() => {
        if (!mounted.current) useSettingsFind.getState().setQuery('');
      }, 0);
    };
  }, []);
  const {
    rebuilding,
    job: rebuildJob,
    rebuild: rebuildLibrary,
    stop: stopRebuild,
  } = useRebuildLibrary();
  // Which groups are expanded — a per-viewer convenience, remembered locally.
  const [openSections, setOpenSectionsState] = useState<string[]>(() => {
    try {
      const v: unknown = JSON.parse(localStorage.getItem(SECTIONS_KEY) ?? 'null');
      return Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : ['text'];
    } catch {
      return ['text'];
    }
  });
  const setOpenSections = (v: string[]) => {
    setOpenSectionsState(v);
    try {
      localStorage.setItem(SECTIONS_KEY, JSON.stringify(v));
    } catch {
      /* storage unavailable — keep in memory */
    }
  };
  // «Розділи ліворуч» (1.24.0-beta.1, the users' F1114-04: «як у Windows 7 старих налаштувань, що
  // ліворуч списочком»): a wide panel or the /settings window lists the sections on the left and
  // shows the chosen one; a narrow panel keeps the accordion
  const twoPane = useWideEnough(rootRef, TWO_PANE_MIN);
  const [pane, setPaneState] = useState<SettingsSectionId>(() => {
    try {
      // the window opened at a section (`?at=`): that one from the first moment
      const at = inSettingsPage() ? new URLSearchParams(location.search).get('at') : null;
      if (at && isSection(at)) return at;
      const kept = localStorage.getItem(PANE_KEY);
      return kept && isSection(kept) ? kept : 'control';
    } catch {
      return 'control';
    }
  });
  const setPane = (v: SettingsSectionId) => {
    setPaneState(v);
    try {
      localStorage.setItem(PANE_KEY, v);
    } catch {
      /* storage unavailable */
    }
  };
  // two panes draw the chosen section (and keep the ones seen): all 21 at once took the first paint (1.25.6)
  const [seen, setSeen] = useState(() => new Set<string>([pane]));
  if (twoPane && !seen.has(pane)) setSeen(new Set([...seen, pane]));
  /** is a section in sight: the chosen one in two panes, an unfolded one in the accordion */
  const isOpen = (section: string) => (twoPane ? pane === section : openSections.includes(section));
  // a section asked for while the panel is already open (openSettingsAt, 1.23.0-beta.5): unfold it
  useEffect(() => {
    const onAsk = (e: Event) => {
      const section = (e as CustomEvent<string>).detail;
      if (isSection(section)) setPaneState(section);
      setOpenSectionsState((cur) => (cur.includes(section) ? cur : [...cur, section]));
    };
    window.addEventListener(OPEN_SECTION_EVENT, onAsk);
    return () => window.removeEventListener(OPEN_SECTION_EVENT, onAsk);
  }, []);

  // A picked image (1.4.1): one the browser can't read — an iPhone's HEIC in Chrome, a renamed
  // file — says so (it was dropped without a word); one the settings can't store is taken back
  // at once, so every later change still saves (the notice: useSettingsSaveNotice).
  const putImage = async (
    field: 'coverImage' | 'bgImage',
    file: File | null,
    read: (f: File) => Promise<string>,
  ) => {
    if (!file) return;
    let data: string;
    try {
      data = await read(file);
    } catch {
      notifications.show({
        color: 'red',
        title: tr('Не вдалося прочитати зображення'),
        message: tr(
          'Виберіть файл PNG, JPEG або WebP. Фото HEIC з iPhone спершу збережіть як JPEG',
        ),
      });
      return;
    }
    setAppearanceImage(field, data);
  };

  // Re-run the builder, then refresh all queries so new translations/songs appear.
  const padMax = a.padUnit === '%' ? 25 : 400;
  // Respect the link mode: all four together / vertical+horizontal pairs / independent.
  const setSide = (side: 'padTop' | 'padRight' | 'padBottom' | 'padLeft', value: number) => {
    const v = Number.isFinite(value) ? Math.max(0, value) : 0;
    if (a.padLink === 'all') set({ padTop: v, padRight: v, padBottom: v, padLeft: v });
    else if (a.padLink === 'axis') {
      if (side === 'padTop' || side === 'padBottom') set({ padTop: v, padBottom: v });
      else set({ padLeft: v, padRight: v });
    } else if (side === 'padTop') set({ padTop: v });
    else if (side === 'padRight') set({ padRight: v });
    else if (side === 'padBottom') set({ padBottom: v });
    else set({ padLeft: v });
  };
  const padInput = (side: 'padTop' | 'padRight' | 'padBottom' | 'padLeft', label: string) => (
    <NumberInput
      size="xs"
      w={72}
      min={0}
      max={padMax}
      value={a[side]}
      onChange={(v) => setSide(side, Number(v))}
      hideControls
      aria-label={label}
    />
  );

  const inSettingsWindow = inSettingsPage();
  // the desktop app's settings window: the keyboard is in its search whenever the window comes
  // forward with nothing else focused (the shell keeps it above the control window)
  useEffect(() => {
    if (!inSettingsWindow || !inDesktop()) return;
    const toSearch = () => {
      if (document.activeElement && document.activeElement !== document.body) return;
      document.querySelector<HTMLInputElement>('[data-settings-find]')?.focus();
    };
    toSearch();
    window.addEventListener('focus', toSearch);
    return () => window.removeEventListener('focus', toSearch);
  }, [inSettingsWindow]);

  const fonts = FONT_OPTIONS.map((f) => ({ ...f, label: tr(f.label) }));
  const fontLabel = fonts.find((f) => f.value === a.scriptureFont)?.label ?? tr('власний');
  const templateLabel = template ? tr(template.name) : tr('класичний');
  const alignLabel = {
    left: tr('ліворуч'),
    center: tr('по центру'),
    right: tr('праворуч'),
  }[a.textAlign];
  /** a section's one-line summary: its parts, the empty ones left out */
  const summary = (...parts: (string | false)[]) => parts.filter(Boolean).join(', ');

  return (
    <MantineThemeProvider theme={settingsSizes}>
      <Stack gap="sm" p="md" ref={rootRef} className="vo-settings">
        <SettingsHits root={rootRef} query={finding ? query : ''} sections={shown} />
        {/* the /settings window shows it in its own header (pages/Settings.tsx) */}
        {!inSettingsWindow && !inDesktop() && (
          <Text size="xs" c="dimmed">
            {versionHeading(devLabel, __APP_VERSION__)}
          </Text>
        )}
        {!inSettingsWindow && (
          <Button
            variant="default"
            size="xs"
            leftSection={<IconExternalLink size={14} />}
            onClick={(e) => {
              // the window takes the panel's place and size; the panel goes (1.1.0) — the «Вигляд»
              // tab's too, and the window opens at the section the panel shows (Mac check, 1.18)
              const panel =
                e.currentTarget.closest('[data-floating-panel]') ??
                e.currentTarget.closest('[data-settings-host]');
              void openSettingsWindow(panel?.getBoundingClientRect(), sectionInView(panel)).then(
                (w) => {
                  if (w) onDetach?.();
                },
              );
            }}
          >
            {tr('Відкрити окремим вікном')}
          </Button>
        )}
        <TextInput
          size="xs"
          value={query}
          onChange={(e) => setQuery(e.currentTarget.value)}
          placeholder={tr('Пошук у налаштуваннях')}
          aria-label={tr('Пошук у налаштуваннях')}
          leftSection={<IconSearch size={14} />}
          data-settings-find
          onKeyDown={(e) => {
            // Esc clears the field first; the panel closes on the next one
            if (e.key === 'Escape' && query) {
              e.preventDefault();
              e.stopPropagation();
              setQuery('');
            }
          }}
        />
        {finding && found.length === 0 && (
          <Text size="sm" c="dimmed">
            {tr('Нічого не знайдено. Спробуйте інше слово.')}
          </Text>
        )}
        <FindContext.Provider value={shown ?? (twoPane ? seen : null)}>
          <div
            className={twoPane ? 'vo-settings-two' : undefined}
            data-pane={twoPane && !shown ? '' : undefined}
          >
            {twoPane && (
              <SettingsNav
                pane={pane}
                found={shown}
                onPick={(id) => {
                  if (shown) setQuery('');
                  setPane(id);
                }}
              />
            )}
            <Accordion
              multiple
              // while searching, the sections open and close for the search only: the ones kept
              // open between sessions stay as they were (review)
              value={shown ? (findOpen ?? [...shown]) : twoPane ? [pane] : openSections}
              onChange={shown ? setFindOpen : twoPane ? () => undefined : setOpenSections}
              variant="default"
              chevronPosition="right"
              styles={{ content: { paddingInline: 0 }, control: { paddingInline: 0 } }}
            >
              <ThemeHeading id="general" hidden={twoPane || !!shown} />

              <Section
                value="control"
                title={tr('Вікно керування')}
                summary={summary(
                  LANG_NAMES[language],
                  placement === 'aside' ? tr('прев’ю праворуч') : tr('прев’ю внизу'),
                  simpleView && tr('простий вигляд'),
                )}
              >
                <div>
                  {/* named in both languages while it's Ukrainian: whoever reads only English finds it */}
                  <Text size="sm" fw={500} mb={4}>
                    {tr('Мова інтерфейсу')}
                    {language === 'uk' ? ' · Interface language' : ''}
                  </Text>
                  <SegmentedControl
                    fullWidth
                    value={language}
                    onChange={(v) => setLanguage(v as Lang)}
                    data={LANGS.map((l) => ({ value: l, label: LANG_NAMES[l] }))}
                  />
                </div>
                <div>
                  <Text size="sm" fw={500} mb={4}>
                    {tr('Розташування панелі прев’ю')}
                  </Text>
                  <SegmentedControl
                    fullWidth
                    value={placement}
                    onChange={(v) => setPlacement(v as 'aside' | 'bottom')}
                    data={[
                      { label: tr('Праворуч'), value: 'aside' },
                      { label: tr('Унизу центру'), value: 'bottom' },
                    ]}
                  />
                  {/* F1107-13: a narrow window never hides it */}
                  <Text size="xs" c="dimmed" mt={4}>
                    {tr('У вузькому вікні (як-от на пів екрана) панель лягає вниз.')}
                  </Text>
                </div>
                {/* 1.8.12-beta.7 (F1005-15): fewer things in sight */}
                <Switch
                  label={tr('Простий вигляд')}
                  description={tr(
                    'Сцена, вікна виводу, глядачі, пульт, довідка й тема — у меню «Ще»; праворуч лише прев’ю',
                  )}
                  checked={simpleView}
                  onChange={(e) => setSimpleView(e.currentTarget.checked)}
                />
                {/* 1.19.0-beta.4 (F1017-12): the window buttons behind one «Вікна» */}
                <Switch
                  label={tr('Вікна в одному меню')}
                  description={tr(
                    'Вікно показу, «Сцена», вікна виводу, глядачі й пульт — під однією кнопкою «Вікна» вгорі',
                  )}
                  checked={windowsMenu}
                  onChange={(e) => setWindowsMenu(e.currentTarget.checked)}
                />
                {/* 1.24.1 (the author): the settings in a window of their own — on by default in the app */}
                <Switch
                  label={tr('Налаштування — окремим вікном')}
                  description={tr(
                    'Налаштування відкриваються у своєму вікні з розділами ліворуч. Вимкнено — панеллю у вікні керування.',
                  )}
                  checked={settingsAsWindow}
                  onChange={(e) => setSettingsAsWindow(e.currentTarget.checked)}
                />
              </Section>

              <Section
                value="verses"
                title={tr('Список віршів')}
                summary={tr('розділи, підзаголовки, посилання')}
              >
                {/* 1.21.0-beta.2 (F1024-03): where the verse field sits by the chapter grid */}
                <div>
                  <Text size="sm" fw={500} mb={4}>
                    {tr('Поле «Вірш» біля розділів')}
                  </Text>
                  <SegmentedControl
                    fullWidth
                    value={verseField}
                    onChange={(v) => setVerseField(v as VerseFieldPlacement)}
                    data={[
                      { label: tr('Поруч'), value: 'beside' },
                      { label: tr('У рядку книги'), value: 'withName' },
                      { label: tr('Під низом'), value: 'below' },
                      { label: tr('Приховати'), value: 'off' },
                    ]}
                  />
                </div>
                {/* 1.21.0-beta.2 (F1024-04): the chapter buttons' size (a long book has many) */}
                <div>
                  <Text size="sm" fw={500} mb={4}>
                    {tr('Розмір розділів')}
                  </Text>
                  <SegmentedControl
                    fullWidth
                    value={chapterSize}
                    onChange={(v) => setChapterSize(v as 'sm' | 'md' | 'lg')}
                    data={[
                      { label: tr('Дрібні'), value: 'sm' },
                      { label: tr('Звичайні'), value: 'md' },
                      { label: tr('Великі'), value: 'lg' },
                    ]}
                  />
                </div>
                {/* 1.16.0-beta.2: a translation's section titles over its verses */}
                <Switch
                  label={tr('Підзаголовки над віршами')}
                  description={tr(
                    'Назви розділів тексту — у списку віршів вікна керування: з самого перекладу або з набору підзаголовків.',
                  )}
                  checked={subheadingsOn}
                  onChange={(e) => useSettings.getState().setSubheadings(e.currentTarget.checked)}
                />
                <SubheadingSetPicker />
                {/* 1.23.0-beta.6 (F1114-15): cross-references at a verse's end in the verse list */}
                <Select
                  size="xs"
                  label={tr('Перехресні посилання у списку віршів')}
                  description={tr('Клацніть посилання, щоб перейти до того місця.')}
                  data={[
                    { value: 'marker', label: tr('Позначка з кількістю в кінці вірша') },
                    { value: 'inline', label: tr('Основні посилання в кінці кожного вірша') },
                    { value: 'selected', label: tr('Лише в кінці вибраного вірша') },
                    { value: 'off', label: tr('Не показувати') },
                  ]}
                  value={crossRefsShown}
                  onChange={(v) =>
                    v && useSettings.getState().setCrossRefsShown(v as CrossRefsShown)
                  }
                  allowDeselect={false}
                  comboboxProps={{ withinPortal: true }}
                />
              </Section>

              {/* «Пошук» (1.8.12-beta.4, the author's calls): where words go first, no repeats, focus */}
              <Section
                value="search"
                title={tr('Пошук')}
                summary={summary(
                  search.scope === 'all' ? tr('спершу в усіх') : tr('спершу в поточному'),
                  search.dedupe && tr('без повторів'),
                  search.focusOnReturn && tr('курсор у пошук'),
                  search.place !== 'start' && placeName(search.place),
                )}
              >
                <Text size="xs" c="dimmed">
                  {tr(
                    'Одне поле вгорі: посилання — перехід, слова — результати під ним. Якщо в поточному перекладі нічого, застосунок шукає в інших.',
                  )}
                </Text>
                <Select
                  label={tr('Де шукати слова спершу')}
                  data={[
                    { value: 'current', label: tr('У поточному перекладі (F3)') },
                    { value: 'all', label: tr('В усіх перекладах бібліотеки (F4)') },
                  ]}
                  value={search.scope}
                  onChange={(v) => v && setSearch({ scope: v === 'all' ? 'all' : 'current' })}
                  allowDeselect={false}
                />
                {/* 1.8.12-beta.9 (A1007-01, the author's ask): where the field stands */}
                <Select
                  label={tr('Де поле пошуку')}
                  data={(['start', 'afterModes', 'center', 'verses'] as const).map((p) => ({
                    value: p,
                    label: placeName(p),
                  }))}
                  value={search.place}
                  onChange={(v) => v && setSearch({ place: v as SearchPlace })}
                  allowDeselect={false}
                />
                <Switch
                  label={tr('Той самий вірш з різних перекладів — одним рядком')}
                  checked={search.dedupe}
                  onChange={(e) => setSearch({ dedupe: e.currentTarget.checked })}
                />
                <Switch
                  label={tr('Курсор у пошук, коли повертаєтеся до вікна керування')}
                  description={tr(
                    'Поки поле порожнє, стрілки й PageUp/PageDown далі гортають вірші.',
                  )}
                  checked={search.focusOnReturn}
                  onChange={(e) => setSearch({ focusOnReturn: e.currentTarget.checked })}
                />
              </Section>

              <Section
                value="hotkeys"
                title={tr('Гарячі клавіші')}
                summary={tr('клавіші дій оператора')}
              >
                <HotkeysSettings />
              </Section>

              <ThemeHeading id="slide" hidden={twoPane || !!shown} />

              <Section value="presets" title={tr('Пресети')} summary={tr('готові набори вигляду')}>
                <PresetsSection />
                <Button
                  variant="subtle"
                  color="gray"
                  size="xs"
                  leftSection={<IconRefresh size={14} />}
                  onClick={reset}
                >
                  {tr('Скинути вигляд до типового')}
                </Button>
              </Section>

              <Section
                value="text"
                title={tr('Текст')}
                summary={summary(
                  fontLabel,
                  alignLabel,
                  a.verseNumbers === 'off' && tr('без номерів віршів'),
                  a.verseNumbers === 'always' && tr('номери віршів завжди'),
                  a.translationDivider && tr('лінія між перекладами'),
                )}
              >
                <Select
                  label={tr('Шрифт')}
                  data={fonts}
                  value={a.scriptureFont}
                  onChange={(v) => v && set({ scriptureFont: v })}
                  allowDeselect={false}
                />
                <ColorInput
                  label={tr('Колір')}
                  value={a.textColor}
                  onChange={(v) => set({ textColor: v })}
                  format="hex"
                  swatches={['#f4f4f6', '#ffffff', '#ffd966', '#a5b4fc', '#000000']}
                />
                <div>
                  <Text size="sm" fw={500} mb={4}>
                    {tr('Вирівнювання')}
                  </Text>
                  <SegmentedControl
                    fullWidth
                    value={a.textAlign}
                    onChange={(v) => set({ textAlign: v as TextAlign })}
                    data={[
                      { label: tr('Ліворуч'), value: 'left' },
                      { label: tr('Центр'), value: 'center' },
                      { label: tr('Праворуч'), value: 'right' },
                    ]}
                  />
                </div>
                <div>
                  <Text size="sm" fw={500} mb={2}>
                    {tr('Номери віршів на екрані')}
                  </Text>
                  <Text size="xs" c="dimmed" mb={6}>
                    {tr(
                      'Маленькі номери перед віршами. Один вірш має свій номер у посиланні під текстом.',
                    )}
                  </Text>
                  <SegmentedControl
                    fullWidth
                    value={a.verseNumbers}
                    onChange={(v) => set({ verseNumbers: v as VerseNumbers })}
                    data={[
                      { label: tr('Ні'), value: 'off' },
                      { label: tr('Коли віршів кілька'), value: 'multi' },
                      { label: tr('Завжди'), value: 'always' },
                    ]}
                  />
                </div>
                {/* 1.21.0-beta.6 (F1024-05): the same section title on the output screen too */}
                <Switch
                  label={tr('Підзаголовки на екрані')}
                  description={tr(
                    'Назву розділу тексту показувати й на екрані показу — над віршем, де починається розділ, з рискою-роздільником.',
                  )}
                  checked={projectSubheadingsOn}
                  onChange={(e) =>
                    useSettings.getState().setProjectSubheadings(e.currentTarget.checked)
                  }
                />
                {/* 1.22.0-beta.4 (F1107-16 / 04): a line between the translations of a parallel slide */}
                <Switch
                  label={tr('Лінія між перекладами')}
                  description={tr('Тонка лінія між перекладами, коли на слайді їх кілька')}
                  checked={a.translationDivider}
                  onChange={(e) => set({ translationDivider: e.currentTarget.checked })}
                />
                {/* 1.24.0-beta.3 (the author): the text's share of what fits — Ctrl+«+» / «−» / 0 in the app */}
                <NumberInput
                  size="xs"
                  label={tr('Розмір тексту')}
                  description={tr(
                    '100% — найбільший, що вміщається. Менше — текст дрібніший, з полями довкола. У застосунку — Ctrl+«+», Ctrl+«−», Ctrl+0.',
                  )}
                  min={50}
                  max={100}
                  step={5}
                  suffix="%"
                  value={Math.round(a.textScale * 100)}
                  onChange={(v) =>
                    typeof v === 'number' && set({ textScale: clampTextScale(v / 100) })
                  }
                  styles={{ wrapper: { maxWidth: 140 } }}
                />
              </Section>

              <Section
                value="background"
                title={tr('Фон')}
                summary={a.bgImage ? tr('зображення') : a.bgColor}
              >
                <ColorInput
                  label={tr('Колір фону')}
                  value={a.bgColor}
                  onChange={(v) => set({ bgColor: v })}
                  format="hex"
                  swatches={['#000000', '#0c0c14', '#1a1b2e', '#0b2545', '#2c2c2a']}
                />
                <div>
                  <Text size="sm" fw={500} mb={4}>
                    {tr('Фонове зображення')}
                  </Text>
                  <Group gap="xs">
                    <FileButton
                      accept="image/png,image/jpeg,image/webp,image/heic,image/heif,.heic,.heif"
                      onChange={(f) =>
                        void putImage('bgImage', f, (file) => fileToDownscaledDataUrl(file))
                      }
                    >
                      {(props) => (
                        <Button
                          {...props}
                          variant="light"
                          size="xs"
                          leftSection={<IconUpload size={16} />}
                        >
                          {a.bgImage ? tr('Замінити') : tr('Завантажити')}
                        </Button>
                      )}
                    </FileButton>
                    {a.bgImage && (
                      <ActionIcon
                        variant="subtle"
                        color="red"
                        onClick={() => set({ bgImage: null })}
                        aria-label={tr('Прибрати фон')}
                      >
                        <IconTrash size={16} />
                      </ActionIcon>
                    )}
                  </Group>
                </div>
              </Section>

              <Section
                value="layout"
                title={tr('Розкладка слайда')}
                summary={summary(
                  templateLabel,
                  tr('відступи {top}/{right}/{bottom}/{left} {unit}', {
                    top: a.padTop,
                    right: a.padRight,
                    bottom: a.padBottom,
                    left: a.padLeft,
                    unit: a.padUnit,
                  }),
                )}
              >
                <TemplateEditor />
                <div>
                  <Group justify="space-between" mb={6} wrap="nowrap">
                    <Text size="sm" fw={500}>
                      {tr('Відступи від країв')}
                    </Text>
                    <SegmentedControl
                      size="xs"
                      value={a.padUnit}
                      onChange={(v) => set({ padUnit: v as PadUnit })}
                      data={[
                        { label: '%', value: '%' },
                        { label: 'px', value: 'px' },
                      ]}
                    />
                  </Group>
                  <SegmentedControl
                    fullWidth
                    size="xs"
                    mb={8}
                    value={a.padLink}
                    onChange={(v) => set({ padLink: v as PadLink })}
                    data={[
                      { label: tr('Усі разом'), value: 'all' },
                      { label: tr('Верт./Гориз.'), value: 'axis' },
                      { label: tr('Окремо'), value: 'none' },
                    ]}
                  />
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(3, 1fr)',
                      gap: 6,
                      alignItems: 'center',
                      justifyItems: 'center',
                    }}
                  >
                    <span />
                    {padInput('padTop', tr('Відступ зверху'))}
                    <span />
                    {padInput('padLeft', tr('Відступ зліва'))}
                    <div
                      style={{
                        width: 38,
                        height: 24,
                        border: '1px dashed var(--mantine-color-default-border)',
                        borderRadius: 4,
                      }}
                    />
                    {padInput('padRight', tr('Відступ справа'))}
                    <span />
                    {padInput('padBottom', tr('Відступ знизу'))}
                    <span />
                  </div>
                </div>
              </Section>

              <Section
                value="passages"
                title={tr('Довгі уривки')}
                summary={summary(
                  a.versesPerSlide
                    ? tr('по {n} на слайд', { n: a.versesPerSlide })
                    : tr('усе на одному слайді'),
                  a.reveal && tr('поступово'),
                )}
              >
                <NumberInput
                  label={tr('Віршів на слайд')}
                  description={tr(
                    '0 = увесь уривок на одному слайді; більше — розбивка на сторінки',
                  )}
                  min={0}
                  max={20}
                  value={a.versesPerSlide}
                  onChange={(v) => set({ versesPerSlide: Math.max(0, Math.trunc(Number(v) || 0)) })}
                />
                <div>
                  <Switch
                    label={tr('Прогресивне розкриття')}
                    description={tr(
                      'Уривок з’являється по одному віршу на кожен крок клікера (накопичення)',
                    )}
                    checked={a.reveal}
                    onChange={(e) => set({ reveal: e.currentTarget.checked })}
                  />
                  {a.reveal && (
                    <Stack gap={6} mt={8} pl="md">
                      <Switch
                        size="sm"
                        label={tr('Прожектор')}
                        description={tr('Приглушувати показані вірші, яскравий лише поточний')}
                        checked={a.revealSpotlight}
                        onChange={(e) => set({ revealSpotlight: e.currentTarget.checked })}
                      />
                      <Switch
                        size="sm"
                        label={tr('Плейсхолдери')}
                        description={tr(
                          'Нерозкриті вірші видно ледь помітно (інакше — невидимі, місце збережено)',
                        )}
                        checked={a.revealPlaceholders}
                        onChange={(e) => set({ revealPlaceholders: e.currentTarget.checked })}
                      />
                    </Stack>
                  )}
                </div>
              </Section>

              <Section
                value="highlight"
                title={tr('Виділення')}
                summary={a.redLetter ? tr('слова Ісуса кольором') : tr('без виділення слів Ісуса')}
              >
                <Switch
                  label={tr('Слова Ісуса кольором')}
                  checked={a.redLetter}
                  onChange={(e) => set({ redLetter: e.currentTarget.checked })}
                />
                {a.redLetter && (
                  <ColorInput
                    label={tr('Колір слів Ісуса')}
                    value={a.jesusColor}
                    onChange={(v) => set({ jesusColor: v })}
                    format="hex"
                    swatches={['#ff6b6b', '#e03131', '#fa5252', '#ffa94d']}
                  />
                )}
                <ColorInput
                  label={tr('Колір виділеного слова (Стронг)')}
                  value={a.highlightColor}
                  onChange={(v) => set({ highlightColor: v })}
                  format="hex"
                  swatches={['#ffd43b', '#ffe066', '#a9e34b', '#74c0fc']}
                />
                <div>
                  <Text size="sm" fw={500} mb={4}>
                    {tr('Текст Стронга на показі')}
                  </Text>
                  <SegmentedControl
                    fullWidth
                    value={a.strongSubline}
                    onChange={(v) => set({ strongSubline: v as StrongSubline })}
                    data={[
                      { label: tr('Лема'), value: 'lemma' },
                      { label: tr('Повністю'), value: 'full' },
                    ]}
                  />
                </div>
              </Section>

              {/* «Переходи й анімація» (1.13.0-beta.3, users' report F1010-12 — the author's Q10a: its own
            section, so «Без анімації» is found) */}
              <Section
                value="motion"
                title={tr('Переходи й анімація')}
                summary={
                  {
                    smooth: tr('плавний перехід'),
                    fast: tr('швидкий перехід'),
                    rise: tr('наплив'),
                    none: tr('без анімації'),
                  }[a.transition]
                }
              >
                <div>
                  <Text size="sm" fw={500} mb={2}>
                    {tr('Перехід між слайдами')}
                  </Text>
                  <Text size="xs" c="dimmed" mb={6}>
                    {tr(
                      'Плавний: старий слайд згасає, новий проявляється (новий текст — за ~0,4 с). Швидкий: новий одразу, коротке проявлення. Наплив: новий текст піднімається на своє місце. Без анімації: миттєва заміна — і для рядків поступового розкриття. Вірш, доданий до показаних, з’являється сам, а показані стоять на місці.',
                    )}
                  </Text>
                  <SegmentedControl
                    fullWidth
                    value={a.transition}
                    onChange={(v) => set({ transition: v as SlideTransition })}
                    data={[
                      { label: tr('Плавний'), value: 'smooth' },
                      { label: tr('Швидкий'), value: 'fast' },
                      { label: tr('Наплив'), value: 'rise' },
                      { label: tr('Без анімації'), value: 'none' },
                    ]}
                  />
                </div>
                <Text size="xs" c="dimmed">
                  {tr(
                    'Якщо в системі ввімкнено зменшення руху, монітори у вікні керування змінюють слайд без анімації, а вікна показу лишають вибраний перехід.',
                  )}
                </Text>
                {/* the control window's own fades and rise-ins (1.18.3, F1017-04): off unless asked */}
                <Switch
                  size="xs"
                  label={tr('Анімації інтерфейсу')}
                  description={tr(
                    'Плавні появи панелей, підказок і рядків у вікні керування. Без них усе змінюється одразу.',
                  )}
                  checked={uiMotion}
                  onChange={(e) => setUiMotion(e.currentTarget.checked)}
                />
              </Section>

              <ThemeHeading id="screens" hidden={twoPane || !!shown} />

              <Section
                value="outputs"
                title={tr('Вікно показу')}
                summary={autoOutput ? tr('відкривається само') : tr('відкривається кнопкою')}
              >
                {/* 1.21.0-beta.3 (F1024-02): open the output window on a 2nd screen by itself at startup;
                1.21.1 (F1107): on by default in the app, and each platform says what it does */}
                <Switch
                  label={tr('Відкривати вікно показу автоматично')}
                  description={
                    inDesktop()
                      ? tr(
                          'Коли застосунок запускається, «Вікно показу» відкривається само на другому екрані, на весь екран. Коли екран один, не відкривається.',
                        )
                      : tr(
                          'У браузері вікно відкривається після першого кліку у вікні керування. Дозвольте спливні вікна, а щоб воно стало на другий екран — «Керування вікнами» (браузер спитає).',
                        )
                  }
                  checked={autoOutput}
                  onChange={(e) => setAutoOutput(e.currentTarget.checked)}
                />
                {/* 1.28.0-beta.1 (F1221-01): «Заставка» at the app's start instead of the last slide */}
                <Select
                  size="xs"
                  label={tr('Після запуску на екрані')}
                  description={tr(
                    'Лише коли застосунок запускається. Перезавантаження вікна посеред показу не змінює того, що на екрані. Клавіша «Заставка» повертає останній кадр.',
                  )}
                  data={[
                    { value: 'last', label: tr('Останній кадр') },
                    { value: 'cover', label: tr('Заставка') },
                  ]}
                  value={startScreen}
                  onChange={(v) => v && useSettings.getState().setStartScreen(v as StartScreen)}
                  allowDeselect={false}
                  comboboxProps={{ withinPortal: true }}
                />
                {/* 1.28.0-beta.2 (F1221-05/07): the desktop app's full-screen outputs give way to other programs */}
                {desktopOutputsOnTop() && (
                  <Select
                    size="xs"
                    label={tr('Поверх інших вікон')}
                    description={
                      outputOnTop === 'yield'
                        ? tr(
                            'Плеєр чи інша програма, відкриті на весь екран на екрані показу, лишаються поверх показу, і новий слайд їх не перекриває. Щоб повернути показ — «Вікно показу» або кнопка на панелі задач.',
                          )
                        : tr(
                            'Вікно показу на весь екран завжди поверх інших вікон. Щоб показати відео в іншій програмі — «Вікна» → «Звільнити екран».',
                          )
                    }
                    data={[
                      { value: 'always', label: tr('Завжди') },
                      { value: 'yield', label: tr('Поступатися іншим програмам') },
                    ]}
                    value={outputOnTop}
                    onChange={(v) => v && useSettings.getState().setOutputOnTop(v as OutputOnTop)}
                    allowDeselect={false}
                    comboboxProps={{ withinPortal: true }}
                  />
                )}
                {/* 1.24.0-beta.2 (the author): a 2nd screen plugged back in — the desktop app only */}
                {inDesktop() && (
                  <Select
                    size="xs"
                    label={tr('Коли другий екран під’єднано знову')}
                    description={tr(
                      'Вікно показу, яке перейшло на перший екран, повертається на другий на весь екран. Що на ньому показати:',
                    )}
                    data={[
                      { value: 'return', label: tr('Те, що й було') },
                      { value: 'black', label: tr('Чорний екран') },
                      { value: 'clear', label: tr('Нічого — очистити екран') },
                    ]}
                    value={displayBack}
                    onChange={(v) => v && useSettings.getState().setDisplayBack(v as DisplayBack)}
                    allowDeselect={false}
                    comboboxProps={{ withinPortal: true }}
                  />
                )}
              </Section>

              <Section
                value="cover"
                title={tr('Заставка')}
                summary={
                  a.coverImage || a.coverText.trim()
                    ? summary(
                        a.coverImage ? tr('логотип') : '',
                        a.coverText.trim() ? tr('текст') : '',
                      )
                    : tr('порожня — лише фон')
                }
              >
                <Text size="xs" c="dimmed">
                  {tr(
                    'Між елементами показу: логотип і рядок тексту на фоні слайда. Клавіша {key} чи кнопка «Заставка» вгорі показує її; ще раз — повертає те, що було.',
                    { key: formatCombo(keymapCover) },
                  )}
                </Text>
                <Textarea
                  label={tr('Текст заставки')}
                  placeholder={tr('Наприклад, назва події')}
                  value={a.coverText}
                  onChange={(e) => set({ coverText: e.currentTarget.value.slice(0, 300) })}
                  autosize
                  minRows={1}
                  maxRows={3}
                />
                <div>
                  <Text size="sm" fw={500} mb={2}>
                    {tr('Логотип')}
                  </Text>
                  {/* it fills a share of the slide (1.4.1), so a small file comes out soft */}
                  <Text size="xs" c="dimmed" mb={6}>
                    {tr(
                      'PNG, JPEG або WebP; для чіткого показу — від 1600 пікселів по довшому боці.',
                    )}
                  </Text>
                  <Group gap="xs">
                    <FileButton
                      accept="image/png,image/jpeg,image/webp,image/heic,image/heif,.heic,.heif"
                      onChange={(f) => void putImage('coverImage', f, fileToLogoDataUrl)}
                    >
                      {(props) => (
                        <Button
                          {...props}
                          variant="light"
                          size="xs"
                          leftSection={<IconUpload size={16} />}
                        >
                          {a.coverImage ? tr('Замінити') : tr('Завантажити')}
                        </Button>
                      )}
                    </FileButton>
                    {a.coverImage && (
                      <ActionIcon
                        variant="subtle"
                        color="red"
                        onClick={() => set({ coverImage: null })}
                        aria-label={tr('Прибрати логотип')}
                      >
                        <IconTrash size={16} />
                      </ActionIcon>
                    )}
                  </Group>
                </div>
              </Section>

              {/* «Відлік» (1.8.2): the time's colours — a warning before the end, another past it */}
              <Section
                value="countdown"
                title={tr('Відлік')}
                summary={
                  summary(
                    a.countdownWarnMinutes > 0 &&
                      tr('попередження за {n} хв', { n: a.countdownWarnMinutes }),
                    a.countdownOverOn && tr('колір після нуля'),
                    a.countdownBeeps && tr('звук'),
                    (a.countdownSize !== 'md' ||
                      a.countdownFont !== 'text' ||
                      a.countdownFormat !== 'clock' ||
                      a.countdownCaptionAt !== 'above' ||
                      a.countdownCorner !== 'tr' ||
                      a.countdownCornerSize !== 'md') &&
                      tr('свій вигляд часу'),
                  ) || tr('звичайний вигляд')
                }
              >
                <Text size="xs" c="dimmed">
                  {tr(
                    'Час відліку на екрані, у «Сцені» й на телефонах змінює колір перед кінцем і після нуля.',
                  )}
                </Text>
                <Text size="xs" c="dimmed">
                  {tr('Тут — те, що бачать глядачі. Таймер доповідача має свій розділ нижче.')}
                </Text>
                <Switch
                  label={tr('Звук останніх 5 секунд')}
                  description={tr(
                    '5, 4, 3, 2, 1 — короткий звук, на нулі — довший; грає вікно керування',
                  )}
                  checked={a.countdownBeeps}
                  onChange={(e) => {
                    set({ countdownBeeps: e.currentTarget.checked });
                    if (e.currentTarget.checked) warmAudio();
                  }}
                />
                <Select
                  label={tr('Попередження')}
                  data={WARN_MINUTES.map((n) => ({
                    value: String(n),
                    label: n === 0 ? tr('Без попередження') : tr('За {n} хв до кінця', { n }),
                  }))}
                  value={String(a.countdownWarnMinutes)}
                  onChange={(v) => v != null && set({ countdownWarnMinutes: Number(v) })}
                  allowDeselect={false}
                />
                {a.countdownWarnMinutes > 0 && (
                  <ColorInput
                    label={tr('Колір попередження')}
                    value={a.countdownWarnColor}
                    onChange={(v) => set({ countdownWarnColor: v })}
                    format="hex"
                    swatches={['#ffb020', '#ffd43b', '#ff922b', '#ffffff']}
                  />
                )}
                <Switch
                  label={tr('Інший колір після нуля')}
                  checked={a.countdownOverOn}
                  onChange={(e) => set({ countdownOverOn: e.currentTarget.checked })}
                />
                {a.countdownOverOn && (
                  <ColorInput
                    label={tr('Колір після нуля')}
                    value={a.countdownOverColor}
                    onChange={(v) => set({ countdownOverColor: v })}
                    format="hex"
                    swatches={['#ff5a5a', '#e03131', '#ff922b', '#ffffff']}
                  />
                )}
                {/* the time's look (1.8.3) */}
                <Select
                  label={tr('Розмір часу')}
                  data={[
                    { value: 'sm', label: tr('Менший') },
                    { value: 'md', label: tr('Звичайний') },
                    { value: 'lg', label: tr('Більший') },
                    { value: 'xl', label: tr('Найбільший') },
                  ]}
                  value={a.countdownSize}
                  onChange={(v) => v && set({ countdownSize: v as TimerSize })}
                  allowDeselect={false}
                />
                <Select
                  label={tr('Шрифт часу')}
                  data={[
                    { value: 'text', label: tr('Як у тексті') },
                    { value: 'sans', label: tr('Inter (без зарубок)') },
                    { value: 'mono', label: tr('Моноширинний') },
                  ]}
                  value={a.countdownFont}
                  onChange={(v) => v && set({ countdownFont: v as TimerFont })}
                  allowDeselect={false}
                />
                <Select
                  label={tr('Як писати час')}
                  data={[
                    { value: 'clock', label: '4:59' },
                    { value: 'padded', label: '04:59' },
                    { value: 'minutes', label: tr('5 хв, секунди — в останню хвилину') },
                  ]}
                  value={a.countdownFormat}
                  onChange={(v) => v && set({ countdownFormat: v as TimerFormat })}
                  allowDeselect={false}
                />
                <div>
                  <Text size="sm" fw={500} mb={4}>
                    {tr('Напис')}
                  </Text>
                  <SegmentedControl
                    fullWidth
                    value={a.countdownCaptionAt}
                    onChange={(v) => set({ countdownCaptionAt: v as CaptionAt })}
                    data={[
                      { label: tr('Над часом'), value: 'above' },
                      { label: tr('Під часом'), value: 'below' },
                      { label: tr('Без напису'), value: 'none' },
                    ]}
                  />
                </div>
                {/* «Відлік» in a corner (1.8.7): which corner and how big */}
                <Select
                  label={tr('Кут для відліку')}
                  description={tr('Коли відлік показують у кутку, поверх слайда')}
                  data={[
                    { value: 'tr', label: tr('Угорі праворуч') },
                    { value: 'tl', label: tr('Угорі ліворуч') },
                    { value: 'br', label: tr('Унизу праворуч') },
                    { value: 'bl', label: tr('Унизу ліворуч') },
                  ]}
                  value={a.countdownCorner}
                  onChange={(v) => v && set({ countdownCorner: v as CornerAt })}
                  allowDeselect={false}
                />
                <Select
                  label={tr('Розмір у кутку')}
                  data={[
                    { value: 'sm', label: tr('Менший') },
                    { value: 'md', label: tr('Звичайний') },
                    { value: 'lg', label: tr('Більший') },
                  ]}
                  value={a.countdownCornerSize}
                  onChange={(v) => v && set({ countdownCornerSize: v as CornerSize })}
                  allowDeselect={false}
                />
              </Section>

              {/* «Відео» (1.8.12-beta.3, the author's calls): its end and the phones */}
              <Section
                value="video"
                title={tr('Відео')}
                summary={summary(
                  videoEndOf(a.videoEnd) === 'next'
                    ? tr('після кінця — далі')
                    : tr('після кінця — чорний екран'),
                  videoPhonesOf(a.videoPhones) === 'text'
                    ? tr('на телефонах — напис')
                    : tr('на телефонах — кадр'),
                )}
              >
                <Text size="xs" c="dimmed">
                  {tr('Відео грає у вікні показу без звуку; звук іде з вікна керування.')}
                </Text>
                <Select
                  label={tr('Відео YouTube на екрані показу')}
                  description={tr(
                    'Поступитися — вікно показу звільняє 2-й екран (чорніє й не тримається поверх), щоб ви вивели туди власний плеєр. Відтворює — вікно показу програє відео само. Повний плеєр — вікно показу стає інтерактивним плеєром YouTube на 2-му екрані, яким ви керуєте (кнопки видно глядачам). Локальні файли завжди відтворюються.',
                  )}
                  data={[
                    { value: 'yield', label: tr('Поступитися екраном власному плеєру') },
                    { value: 'play', label: tr('Вікно показу відтворює саме') },
                    { value: 'player', label: tr('Повний плеєр YouTube у вікні показу') },
                  ]}
                  value={videoScreenOf(a.videoScreen)}
                  onChange={(v) => v && set({ videoScreen: videoScreenOf(v) })}
                  allowDeselect={false}
                />
                <Select
                  label={tr('Після кінця відео')}
                  data={[
                    { value: 'black', label: tr('Чорний екран') },
                    {
                      value: 'next',
                      label: tr('Далі: наступний пункт послідовності чи наступне відео'),
                    },
                  ]}
                  value={videoEndOf(a.videoEnd)}
                  onChange={(v) => v && set({ videoEnd: videoEndOf(v) })}
                  allowDeselect={false}
                />
                <Select
                  label={tr('Телефони глядачів під час відео')}
                  data={[
                    { value: 'poster', label: tr('Кадр з відео') },
                    { value: 'text', label: tr('Напис «Відео на екрані»') },
                  ]}
                  value={videoPhonesOf(a.videoPhones)}
                  onChange={(v) => v && set({ videoPhones: videoPhonesOf(v) })}
                  allowDeselect={false}
                />
                {/* 1.19.0-beta.11: YouTube with the browser's Google sign-in (Premium) */}
                <Switch
                  label={tr('YouTube: мій вхід у браузері (Premium)')}
                  description={tr(
                    'Плеєр YouTube бачитиме ваш вхід у Google у цьому браузері: з YouTube Premium — без реклами, а перегляди потраплять у вашу історію YouTube. Вимкнено — приватний режим YouTube. В окремому застосунку входу в Google немає.',
                  )}
                  checked={youtubeAccount}
                  onChange={(e) => setYoutubeAccount(e.currentTarget.checked)}
                />
              </Section>

              {/* «Сцена» (1.9.0-beta.11, F1005-09): the speaker's window */}
              <Section
                value="stage"
                title={tr('Сцена')}
                summary={summary(
                  st.layout === 'text' ? tr('текст') : tr('мініатюри'),
                  st.theme === 'light' && tr('світла'),
                  !st.showNext && tr('без «Далі»'),
                )}
              >
                <Text size="xs" c="dimmed">
                  {tr(
                    'Вікно для доповідача: що зараз на екрані, що далі, годинник, таймер і ваші повідомлення. Глядачі його не бачать.',
                  )}
                </Text>
                <div>
                  <Text size="sm" fw={500} mb={4}>
                    {tr('Вигляд')}
                  </Text>
                  <SegmentedControl
                    size="xs"
                    fullWidth
                    value={st.layout}
                    onChange={(v) => set({ stageLayout: v as StageLayout })}
                    aria-label={tr('Вигляд «Сцени»')}
                    data={[
                      { value: 'text', label: tr('Текст') },
                      { value: 'slides', label: tr('Мініатюри') },
                    ]}
                  />
                  <Text size="xs" c="dimmed" mt={4}>
                    {st.layout === 'text'
                      ? tr('Слова слайда великим простим шрифтом — читаються здалеку.')
                      : tr('Слайди такі, як на екрані: з фоном і кольорами.')}
                  </Text>
                </div>
                {st.layout === 'text' && (
                  <div>
                    <Text size="sm" fw={500} mb={4}>
                      {tr('Розмір тексту')}
                    </Text>
                    <SegmentedControl
                      size="xs"
                      fullWidth
                      value={st.textSize}
                      onChange={(v) => set({ stageTextSize: v as StageTextSize })}
                      aria-label={tr('Розмір тексту на «Сцені»')}
                      data={[
                        { value: 'sm', label: tr('Менший') },
                        { value: 'md', label: tr('Звичайний') },
                        { value: 'lg', label: tr('Більший') },
                        { value: 'xl', label: tr('Найбільший') },
                      ]}
                    />
                  </div>
                )}
                <div>
                  <Text size="sm" fw={500} mb={4}>
                    {tr('Тема')}
                  </Text>
                  <SegmentedControl
                    size="xs"
                    fullWidth
                    value={st.theme}
                    onChange={(v) => set({ stageTheme: v as StageTheme })}
                    aria-label={tr('Тема «Сцени»')}
                    data={[
                      { value: 'dark', label: tr('Темна') },
                      { value: 'light', label: tr('Світла') },
                    ]}
                  />
                </div>
                <Switch
                  label={tr('Показувати «Далі»')}
                  checked={st.showNext}
                  onChange={(e) => set({ stageShowNext: e.currentTarget.checked })}
                />
                <Switch
                  label={tr('Де ми: «вірш 16 з 36», «слайд 3 з 5»')}
                  checked={st.showPlace}
                  onChange={(e) => set({ stageShowPlace: e.currentTarget.checked })}
                />
                <Switch
                  label={tr('Послідовність показу внизу')}
                  checked={st.showOrder}
                  onChange={(e) => set({ stageShowOrder: e.currentTarget.checked })}
                />
                <Switch
                  label={tr('Годинник із секундами')}
                  checked={st.clockSeconds}
                  onChange={(e) => set({ stageClockSeconds: e.currentTarget.checked })}
                />
              </Section>

              {/* «Таймер доповідача» (1.8.6): its own look, apart from what the hall sees */}
              <Section
                value="stageTimer"
                title={tr('Таймер доповідача')}
                summary={
                  summary(
                    a.stageTimerWarnMinutes > 0 &&
                      tr('попередження за {n} хв', { n: a.stageTimerWarnMinutes }),
                    a.stageTimerOverOn && tr('колір після нуля'),
                    (a.stageTimerFont !== 'text' || a.stageTimerFormat !== 'clock') &&
                      tr('свій вигляд часу'),
                  ) || tr('звичайний вигляд')
                }
              >
                <Text size="xs" c="dimmed">
                  {tr(
                    'Час, який бачить лише доповідач — у вікні «Сцена» і на пульті-телефоні. Глядачів ці налаштування не стосуються.',
                  )}
                </Text>
                <Select
                  label={tr('Попередження')}
                  data={WARN_MINUTES.map((n) => ({
                    value: String(n),
                    label: n === 0 ? tr('Без попередження') : tr('За {n} хв до кінця', { n }),
                  }))}
                  value={String(a.stageTimerWarnMinutes)}
                  onChange={(v) => v != null && set({ stageTimerWarnMinutes: Number(v) })}
                  allowDeselect={false}
                />
                {a.stageTimerWarnMinutes > 0 && (
                  <ColorInput
                    label={tr('Колір попередження')}
                    value={a.stageTimerWarnColor}
                    onChange={(v) => set({ stageTimerWarnColor: v })}
                    format="hex"
                    swatches={['#ffb020', '#ffd43b', '#ff922b', '#ffffff']}
                  />
                )}
                <Switch
                  label={tr('Інший колір після нуля')}
                  checked={a.stageTimerOverOn}
                  onChange={(e) => set({ stageTimerOverOn: e.currentTarget.checked })}
                />
                {a.stageTimerOverOn && (
                  <ColorInput
                    label={tr('Колір після нуля')}
                    value={a.stageTimerOverColor}
                    onChange={(v) => set({ stageTimerOverColor: v })}
                    format="hex"
                    swatches={['#ff5a5a', '#e03131', '#ff922b', '#ffffff']}
                  />
                )}
                <Select
                  label={tr('Шрифт часу')}
                  data={[
                    { value: 'text', label: tr('Як у тексті') },
                    { value: 'sans', label: tr('Inter (без зарубок)') },
                    { value: 'mono', label: tr('Моноширинний') },
                  ]}
                  value={a.stageTimerFont}
                  onChange={(v) => v && set({ stageTimerFont: v as TimerFont })}
                  allowDeselect={false}
                />
                <Select
                  label={tr('Як писати час')}
                  data={[
                    { value: 'clock', label: '4:59' },
                    { value: 'padded', label: '04:59' },
                    { value: 'minutes', label: tr('5 хв, секунди — в останню хвилину') },
                  ]}
                  value={a.stageTimerFormat}
                  onChange={(v) => v && set({ stageTimerFormat: v as TimerFormat })}
                  allowDeselect={false}
                />
              </Section>

              <ThemeHeading id="program" hidden={twoPane || !!shown} />

              {/* «Дані» (1.15.1, the author's call): the library, where it comes from, search by meaning —
              out of «Застосунок» and «Пошук» into a place of their own */}
              <Section
                value="data"
                title={tr('Дані')}
                summary={summary(
                  dataSource === 'local' ? tr('дані в браузері') : tr('дані з сервера'),
                )}
              >
                <div>
                  <Text size="sm" fw={500} mb={2}>
                    {tr('Бібліотека модулів')}
                  </Text>
                  <Text size="xs" c="dimmed" mb={8}>
                    {tr(
                      'Перебудувати з папок modules/ і songs/ після додавання перекладу чи презентації.',
                    )}
                  </Text>
                  {/* «Модулі»: which module files the library takes */}
                  <Button
                    variant="light"
                    fullWidth
                    mb={6}
                    leftSection={<IconBooks size={16} />}
                    disabled={serverAvailable === false}
                    title={serverAvailable === false ? tr(NEEDS_SERVER) : undefined}
                    onClick={() => useModulesPanel.getState().show()}
                  >
                    {tr('Модулі: вибір для бібліотеки…')}
                  </Button>
                  <Group gap="xs" wrap="nowrap">
                    <Button
                      variant="light"
                      style={{ flex: 1 }}
                      leftSection={<IconDatabaseImport size={16} />}
                      loading={rebuilding}
                      disabled={serverAvailable === false}
                      title={serverAvailable === false ? tr(NEEDS_SERVER) : undefined}
                      onClick={() => void rebuildLibrary()}
                    >
                      {tr('Пересканувати модулі')}
                    </Button>
                    {/* the build is the server's job (1.12.4): it can be stopped, the library stays */}
                    {rebuildJob?.phase === 'running' && (
                      <Button variant="default" onClick={() => void stopRebuild()}>
                        {tr('Зупинити')}
                      </Button>
                    )}
                  </Group>
                  {rebuildJob?.phase === 'running' && (
                    <Text size="xs" c="dimmed" mt={4} aria-live="polite">
                      {rebuildProgress(rebuildJob)}
                    </Text>
                  )}
                </div>
                {/* the app has its server beside it: the browser's own library is no question there,
                unless it was switched to it already */}
                {inSettingsWindow
                  ? !inDesktop() && (
                      <Text size="xs" c="dimmed">
                        {tr('Джерело даних налаштовується в головному вікні керування.')}
                      </Text>
                    )
                  : (!inDesktop() || dataSource === 'local') && <DataSourceSection />}
                {/* «Пошук за змістом» (1.15.0-beta.2): «~ …», the model, the vectors */}
                <SemanticSection active={isOpen('data')} />
                {/* «Статистика показу» (1.18.0-beta.4): what was on screen — a page of its own */}
                <div>
                  <Text size="sm" fw={500} mb={2}>
                    {tr('Статистика показу')}
                  </Text>
                  <Text size="xs" c="dimmed" mb={8}>
                    {tr(
                      'Що, коли й скільки було на екрані, і що є в бібліотеці: переклади, слова, словники, презентації.',
                    )}
                  </Text>
                  <Button
                    variant="light"
                    fullWidth
                    leftSection={<IconChartBar size={16} />}
                    disabled={serverAvailable === false}
                    title={serverAvailable === false ? tr(NEEDS_SERVER) : undefined}
                    onClick={() => window.open('/stats', 'vo-stats')}
                  >
                    {tr('Відкрити статистику')}
                  </Button>
                </div>
                {/* «Місце на диску» (1.17.0-beta.4): what the app keeps, and «Прибрати» */}
                {/* in the app the settings are a window of their own: it had no way to the disk there */}
                {(!inSettingsWindow || inDesktop()) && <DiskSection active={isOpen('data')} />}
              </Section>

              <Section
                value="backup"
                title={tr('Резервні копії')}
                summary={tr('копія, відновлення, перенесення')}
              >
                <BackupSection />
                <CopyImportSection />
              </Section>

              <Section value="updates" title={tr('Оновлення')} summary={__APP_VERSION__}>
                <UpdateSection />
              </Section>

              <Section
                value="app"
                title={tr('Застосунок')}
                summary={tr('запуск, програма, відгук')}
              >
                <FeedbackSection />
                <StandbySection active={isOpen('app')} />
                {/* the desktop app is its own window: no browser to choose */}
                {/* a browser: the way over to the desktop app (1.18.0-beta.1) */}
                {!inDesktop() && <DesktopSection active={isOpen('app')} />}
                {!inDesktop() && <BrowserSection active={isOpen('app')} />}
                <ShortcutSection />
                <ShutdownSection />
              </Section>
            </Accordion>
          </div>
        </FindContext.Provider>
      </Stack>
    </MantineThemeProvider>
  );
}

/** The chosen section of the two panes (1.24.0-beta.1), remembered locally. */
const PANE_KEY = 'vo:settingsPane';
/** From this width (px) the sections stand on the left (the /settings window; a widened panel). */
const TWO_PANE_MIN = 640;

/** Is the element at least `min` px wide — measured as it changes. */
function useWideEnough(ref: React.RefObject<HTMLElement>, min: number): boolean {
  const [wide, setWide] = useState(false);
  // measured before the first paint: the narrow accordion flashed up first (1.25.6, the author)
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const s = getComputedStyle(el);
    setWide(el.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight) >= min);
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(([e]) => setWide(e.contentRect.width >= min));
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref, min]);
  return wide;
}

/** Marking ranges of text without touching the page (Chrome 105, Safari 17.2, Firefox 140). */
const HIGHLIGHTS =
  typeof CSS !== 'undefined' && 'highlights' in CSS && typeof Highlight === 'function';

/** The sections drawn: a search’s finds, in two panes the ones seen (null: all of them). */
const FindContext = createContext<Set<string> | null>(null);

/**
 * Marks the panel's words that hold the query (`data-vo-hit`, styles.css) and brings the first
 * into view — after the matching sections opened. Renders nothing.
 */
function SettingsHits({
  root,
  query,
  sections,
}: {
  root: React.RefObject<HTMLDivElement>;
  query: string;
  sections: Set<string> | null;
}) {
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    for (const m of el.querySelectorAll('[data-vo-hit]')) m.removeAttribute('data-vo-hit');
    if (HIGHLIGHTS) CSS.highlights.delete('vo-find');
    if (!query) return;
    let scrolled = false;
    const mark = () => {
      for (const m of el.querySelectorAll('[data-vo-hit]')) m.removeAttribute('data-vo-hit');
      let first: Element | null = null;
      const ranges: Range[] = [];
      const q = query.trim().toLocaleLowerCase();
      const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      for (let n = walk.nextNode(); n; n = walk.nextNode()) {
        const parent = n.parentElement;
        if (!parent || parent.closest('[data-settings-find]')) continue;
        const text = n.textContent ?? '';
        if (!textHolds(text, query)) continue;
        first ??= parent;
        // the words themselves where the browser can mark a range (CSS Custom Highlight); a
        // match only the folding finds (’ for ') marks its element
        const at = text.toLocaleLowerCase().indexOf(q);
        if (HIGHLIGHTS && at >= 0) {
          const r = document.createRange();
          r.setStart(n, at);
          r.setEnd(n, at + q.length);
          ranges.push(r);
        } else parent.setAttribute('data-vo-hit', '');
      }
      if (HIGHLIGHTS) CSS.highlights.set('vo-find', new Highlight(...ranges));
      // the first match comes into view once, not again with every change under the marks
      if (!scrolled && first) {
        first.scrollIntoView({ block: 'nearest' });
        scrolled = true;
      }
    };
    // the sections open over a short collapse: their words are in the page from its start
    let t = window.setTimeout(mark, 60);
    // the words change under the marks (a summary after a setting, a section that loads): again
    const seen = new MutationObserver(() => {
      window.clearTimeout(t);
      t = window.setTimeout(mark, 120);
    });
    seen.observe(el, { childList: true, subtree: true, characterData: true });
    return () => {
      window.clearTimeout(t);
      seen.disconnect();
      if (HIGHLIGHTS) CSS.highlights.delete('vo-find');
      for (const m of el.querySelectorAll('[data-vo-hit]')) m.removeAttribute('data-vo-hit');
    };
  }, [root, query, sections]);
  return null;
}

/** One collapsible settings group: title + a dimmed one-line summary of current values. */
/** The section at the top of the panel's view: the separate window opens at it. */
function sectionInView(panel: Element | null): string | undefined {
  if (!panel) return undefined;
  const top = panel.getBoundingClientRect().top;
  const items = [...panel.querySelectorAll<HTMLElement>('[data-settings-section]')];
  // the last one whose top is above the view's top (+ a header's height), else the first
  const seen = items.filter((el) => el.getBoundingClientRect().top <= top + 48);
  return (seen[seen.length - 1] ?? items[0])?.dataset.settingsSection;
}

function Section({
  value,
  title,
  summary,
  children,
}: {
  value: string;
  title: string;
  summary: string;
  children: ReactNode;
}) {
  const shown = useContext(FindContext);
  if (shown && !shown.has(value)) return null;
  return (
    <Accordion.Item value={value} data-settings-section={value}>
      <Accordion.Control>
        <Text size="sm" fw={600}>
          {title}
        </Text>
        <Text size="xs" c="dimmed" truncate>
          {summary}
        </Text>
      </Accordion.Control>
      <Accordion.Panel>
        <Stack gap="md" pb="xs">
          {children}
        </Stack>
      </Accordion.Panel>
    </Accordion.Item>
  );
}

/** Where the search field stands (1.8.12-beta.9), as the settings name it. */
function placeName(p: SearchPlace): string {
  return p === 'afterModes'
    ? tr('Угорі, після режимів')
    : p === 'center'
      ? tr('Угорі, посередині')
      : p === 'verses'
        ? tr('Над віршами (у «Біблії»)')
        : tr('Угорі, перед режимами');
}
