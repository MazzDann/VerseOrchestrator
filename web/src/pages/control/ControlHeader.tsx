import {
  useEffect,
  useRef,
  type Dispatch,
  type MutableRefObject,
  type SetStateAction,
} from 'react';
import { type ReactNode } from 'react';
import { Box, Burger, Divider, Group, Text } from '@mantine/core';
import {
  IconAdjustments,
  IconAppWindow,
  IconBell,
  IconBellRinging,
  IconDeviceMobile,
  IconHelp,
  IconLayoutDashboard,
  IconBook2,
  IconLayoutSidebarRight,
  IconLibraryPhoto,
  IconFileText,
  IconMoonStars,
  IconMusic,
  IconQrcode,
  IconScreenShare,
  IconScreenShareOff,
  IconSearch,
  IconStack2,
  IconSun,
} from '@tabler/icons-react';
import { type CodeState, type UpdateState } from '../../api';
import { useSettings, type PanelPlacement } from '../../settingsStore';
import { type Workspace } from '../Control';
import { NEEDS_SERVER } from '../../serverStore';
import { formatCombo, type Keymap } from '../../hotkeys';
import { type SearchScope } from '../../components/SearchPanel';
import {
  ToolButton,
  ToolIcon,
  ToolMore,
  ToolZone,
  type ToolProps,
  type ToolSection,
} from '../../components/Toolbar';
import { type FoldZone } from '../../lib/headerFold';
import type { useHeaderFold } from '../../lib/headerFold';
import { type TrackedOutput } from '../../lib/outputs';
import { docsUrl } from '../../lib/docs';
import { unseenCount, useNoticeHistory } from '../../lib/noticeHistory';
import { NoticeHistoryPopover } from '../../components/NoticeHistory';
import { notifications } from '@mantine/notifications';
import { tr, trn, useLang } from '../../i18n';
import { openPresenter, openStage } from './outputWindows';
import { SearchField } from './SearchField';
import { openSettingsAt } from './useAppSettingsOpener';
import { BackgroundWork } from '../../components/BackgroundWork';
import { inDesktop, settingsWindowOn, desktopOutputsAside } from '../../lib/desktop';
import { LiveZone, type LiveZoneProps } from './LiveZone';

type Toggle = Dispatch<SetStateAction<boolean>>;

/**
 * The control window's header: navigate · sources | windows · live output (`LiveZone`) · app,
 * folding into «Ще» as the window narrows (lib/headerFold.ts).
 */
export function ControlHeader({
  header,
  navOpened,
  toggleNav,
  navBreakpoint,
  keymap,
  openSearch,
  goToValue,
  setGoToValue,
  goTo,
  clearSearch,
  searchFieldRef,
  searchKeysRef,
  focusOnReturn,
  fieldInCentre,
  keysBusy,
  workspace,
  setWorkspace,
  outputWindows,
  outputsOpen,
  setOutputsOpen,
  followAlong,
  viewers,
  serverAvailable,
  followOpen,
  setFollowOpen,
  remoteOpen,
  setRemoteOpen,
  update,
  code,
  settingsOpen,
  setSettingsOpen,
  colorScheme,
  toggleColorScheme,
  asideOpened,
  toggleAside,
  asideToggle,
  moreShown,
  windowsShown,
  setWindowsOpen,
  setMoreOpen,
  noticesOpen,
  setNoticesOpen,
  panelPlacement,
  live,
}: {
  header: ReturnType<typeof useHeaderFold>;
  navOpened: boolean;
  toggleNav: () => void;
  navBreakpoint: boolean | undefined;
  keymap: Keymap;
  openSearch: (scope?: SearchScope) => void;
  goToValue: string;
  setGoToValue: (value: string) => void;
  goTo: (q: string) => Promise<void>;
  /** done with a query: it goes, the results close, the scope is the settings' again */
  clearSearch: () => void;
  /** the one search field (1.8.12-beta.4) and the results panel's keys it hands over first */
  searchFieldRef: MutableRefObject<HTMLInputElement | null>;
  searchKeysRef: MutableRefObject<((e: React.KeyboardEvent) => boolean) | null>;
  /** the setting: the cursor back in the field when the window comes back */
  focusOnReturn: boolean;
  /** the field stands above the verses now («Над віршами» in «Біблія», 1.8.12-beta.9): not here */
  fieldInCentre: boolean;
  /** the palette, «Ще» or a tool owns the keyboard now */
  keysBusy: boolean;
  /** «Біблія / Презентації / Медіа» (1.8.12-beta.7; «Пісні» until 1.19.0-beta.1) */
  workspace: Workspace;
  setWorkspace: (ws: Workspace) => void;
  outputWindows: TrackedOutput[];
  outputsOpen: boolean;
  setOutputsOpen: Toggle;
  followAlong: boolean;
  viewers: number;
  serverAvailable: boolean | null;
  followOpen: boolean;
  setFollowOpen: Toggle;
  remoteOpen: boolean;
  setRemoteOpen: Toggle;
  update: UpdateState | undefined;
  code: CodeState | null;
  settingsOpen: boolean;
  setSettingsOpen: Toggle;
  colorScheme: 'light' | 'dark';
  toggleColorScheme: () => void;
  asideOpened: boolean;
  toggleAside: () => void;
  /** the aside's burger exists (below `md`): «Панель показу» is an item in «Ще» */
  asideToggle: boolean;
  moreShown: boolean;
  /** the «Вікна» menu (1.19.0-beta.4) open */
  windowsShown: boolean;
  setWindowsOpen: (opened: boolean) => void;
  setMoreOpen: (opened: boolean) => void;
  /** «Сповіщення» (the session's notices) open: its own keys, like the tools' (Control's toolOpen) */
  noticesOpen: boolean;
  setNoticesOpen: Toggle;
  panelPlacement: PanelPlacement;
  /** the go-live zone's own props, passed through to `LiveZone` */
  live: LiveZoneProps;
}) {
  const lang = useLang();
  const fold = header.fold;
  const folded = (zone: FoldZone) => fold.folded.includes(zone);
  // F1005-11 (the setting, off by default): the window coming back puts the cursor in the
  // field — only when nothing else holds it, and not over the palette or a tool
  const busy = useRef(keysBusy);
  busy.current = keysBusy;
  useEffect(() => {
    if (!focusOnReturn) return;
    const back = () => {
      const field = searchFieldRef.current;
      const held = document.activeElement;
      if (!field || field.offsetParent === null || busy.current) return;
      // already there (alt-tab while typing): nothing — a select would make the next key replace it
      if (held === field) return;
      if (held && held !== document.body) return;
      field.focus();
      field.select();
    };
    const visible = () => {
      if (document.visibilityState === 'visible') back();
    };
    window.addEventListener('focus', back);
    document.addEventListener('visibilitychange', visible);
    return () => {
      window.removeEventListener('focus', back);
      document.removeEventListener('visibilitychange', visible);
    };
  }, [focusOnReturn, searchFieldRef]);

  // The header's foldable tools, each defined once: the toolbar draws them as buttons, «Ще» as
  // menu items — the same names, icons, hotkeys and states (vo-design §2).
  const rowGap = fold.tight ? 'xs' : 'sm';
  // where the field stands (1.8.12-beta.9, A1007-01): the settings say; above the verses it is
  // Control's, in «Презентації» / «Медіа» it comes back here at the start
  const place = useSettings((st) => st.search.place);
  const fieldAt = fieldInCentre ? null : place === 'verses' ? 'start' : place;
  const searchField = (width: number | string) => (
    <SearchField
      fieldRef={searchFieldRef}
      value={goToValue}
      setValue={setGoToValue}
      goTo={goTo}
      clearSearch={clearSearch}
      keysRef={searchKeysRef}
      focusKey={keymap.searchFocus}
      width={width}
      hidden={fold.noGoTo}
    />
  );
  // the modes (1.8.12-beta.7, F1005-12 / 15): one workspace at a time — the left column and the
  // centre change with it; they stand where the panels «Пісні», «Власний текст» and «Зображення» stood
  const modeTool = (
    ws: Workspace,
    label: string,
    hint: string,
    icon: ReactNode,
    combo: string,
  ): ToolProps => ({
    label,
    hint,
    icon,
    combo,
    active: workspace === ws,
    onClick: () => setWorkspace(ws),
  });
  const modeTools = [
    modeTool(
      'bible',
      tr('Біблія'),
      tr('Переклади, книги й вірші'),
      <IconBook2 size={18} stroke={1.5} />,
      keymap.modeBible,
    ),
    modeTool(
      'songs',
      tr('Презентації'),
      tr('Список презентацій ліворуч, презентація посередині'),
      <IconMusic size={18} stroke={1.5} />,
      keymap.modeSongs,
    ),
    modeTool(
      'docs',
      tr('Документи'),
      tr('Документи з папки: абзац за абзацом'),
      <IconFileText size={18} stroke={1.5} />,
      keymap.modeDocs,
    ),
    modeTool(
      'media',
      tr('Медіа'),
      tr('Зображення, альбоми, відео й власний текст'),
      <IconLibraryPhoto size={18} stroke={1.5} />,
      keymap.modeMedia,
    ),
  ];
  // «Простий вигляд» (1.8.12-beta.7, F1005-15): the rarely used tools wait in «Ще»
  const simple = useSettings((s) => s.simpleView);
  // «Вікна в одному меню» (1.19.0-beta.4, F1017-12 — the window buttons up here, one menu; its open
  // state is Control's, which pauses the window's own keys while it is open)
  const windowsMenu = useSettings((s) => s.windowsMenu);
  const presenterTool: ToolProps = {
    label: tr('Відкрити вікно показу'),
    hint: tr('Вихідне вікно для другого монітора чи проєктора'),
    icon: <IconScreenShare size={18} stroke={1.5} />,
    onClick: () => void openPresenter(),
  };
  // «Звільнити екран» (1.27.0-beta.7, F1205-02): only the app can move its windows aside
  const asideTool: ToolProps = {
    label: tr('Звільнити екран'),
    hint: tr(
      'Вікна показу відступають, щоб на екрані показу було видно іншу програму — плеєр на весь екран. Повертаються з наступним слайдом чи кнопкою «Вікно показу».',
    ),
    icon: <IconScreenShareOff size={18} stroke={1.5} />,
    onClick: () => {
      if (!desktopOutputsAside())
        notifications.show({
          message: tr('Це вміє застосунок, не браузер'),
          color: 'gray',
          autoClose: 2500,
        });
    },
  };
  const stageTool: ToolProps = {
    label: tr('Сцена'),
    hint: tr('Монітор доповідача: зараз, далі, годинник'),
    icon: <IconLayoutDashboard size={18} stroke={1.5} />,
    onClick: () => void openStage(),
  };
  const outputsTool: ToolProps = {
    label: outputWindows.length
      ? tr('Вікна виводу: відкрито {n}', { n: outputWindows.length })
      : tr('Вікна виводу'),
    hint: tr('Екрани, відкриті вікна показу й сцени, розкладка'),
    icon: <IconAppWindow size={18} stroke={1.5} />,
    active: outputsOpen,
    onClick: () => setOutputsOpen((o) => !o),
  };
  const viewersTool: ToolProps = {
    label: followAlong
      ? tr('Глядачі: трансляція увімкнена, на зв’язку {n}', { n: viewers })
      : tr('Глядачі'),
    hint:
      serverAvailable === false
        ? tr(NEEDS_SERVER)
        : tr('QR, щоб глядачі стежили за текстом з телефона'),
    icon: <IconQrcode size={18} stroke={1.5} />,
    disabled: serverAvailable === false,
    active: followOpen,
    color: followAlong ? 'live' : undefined,
    onClick: () => setFollowOpen((o) => !o),
  };
  const remoteTool: ToolProps = {
    label: tr('Пульт доповідача'),
    hint:
      serverAvailable === false
        ? tr(NEEDS_SERVER)
        : tr('Телефон-пульт за QR: гортати показ без доступу до налаштувань'),
    icon: <IconDeviceMobile size={18} stroke={1.5} />,
    disabled: serverAvailable === false,
    active: remoteOpen,
    onClick: () => setRemoteOpen((o) => !o),
  };
  // a newer version to remind of — not one an older version was chosen over (1.6.3)
  const newer = update?.available && !update.pinned ? (update.latest?.version ?? null) : null;
  const settingsTool: ToolProps = {
    label: tr('Налаштування вигляду'),
    hint: code?.changed
      ? tr('Код застосунку змінився — див. «Програма» → «Оновлення»')
      : newer
        ? tr('Доступна версія {version} — див. «Програма» → «Оновлення»', {
            version: newer,
          })
        : // the settings can be searched now (1.13.0-beta.3, F1010-11/12)
          tr('Шрифт, кольори, переходи, шаблон слайда, пресети, клавіші — з пошуком угорі'),
    icon: <IconAdjustments size={18} stroke={1.5} />,
    dot: !!newer || !!code?.changed,
    active: settingsOpen,
    // a window of their own (1.24.1: by default in the app) comes forward; the panel toggles
    // (an open panel — also the one a refused window fell back to — closes)
    onClick: () =>
      !settingsOpen && settingsWindowOn(useSettings.getState().settingsWindow)
        ? openSettingsAt(setSettingsOpen)
        : setSettingsOpen((o) => !o),
  };
  // «Сповіщення» (the user's ask, 2026-10-09): the notices of this session, a dot for new ones
  const unseen = useNoticeHistory(unseenCount);
  const noticesTool: ToolProps = {
    label: tr('Сповіщення'),
    ariaLabel: unseen
      ? trn(unseen, 'Сповіщення: {n} нове|Сповіщення: {n} нові|Сповіщення: {n} нових')
      : undefined,
    hint: tr('Що застосунок повідомляв за цей сеанс — якщо щось промайнуло'),
    icon: unseen ? <IconBellRinging size={18} stroke={1.5} /> : <IconBell size={18} stroke={1.5} />,
    dot: unseen > 0,
    active: noticesOpen,
    popup: true,
    onClick: () => setNoticesOpen((o) => !o),
  };
  // «Ще» opening over the list it anchors (the app zone folded): the list makes way
  useEffect(() => {
    if (moreShown) setNoticesOpen(false);
  }, [moreShown, setNoticesOpen]);
  const helpTool: ToolProps = {
    label: tr('Довідка'),
    hint: tr('Посібник користувача — відкривається на GitHub'),
    icon: <IconHelp size={18} stroke={1.5} />,
    onClick: () => window.open(docsUrl(lang), '_blank', 'noopener'),
  };
  const themeTool: ToolProps = {
    label: colorScheme === 'dark' ? tr('Світла тема') : tr('Темна тема'),
    icon:
      colorScheme === 'dark' ? (
        <IconSun size={18} stroke={1.5} />
      ) : (
        <IconMoonStars size={18} stroke={1.5} />
      ),
    onClick: () => toggleColorScheme(),
  };
  // the aside's toggle (a Burger in the bar below `md`) is an item of its own in «Ще»
  const panelTool: ToolProps = {
    label: tr('Панель показу'),
    icon: <IconLayoutSidebarRight size={18} stroke={1.5} />,
    active: asideOpened,
    onClick: toggleAside,
  };
  const zoneTools: Record<FoldZone, ToolSection> = {
    sources: { label: tr('Режим'), tools: modeTools },
    windows: {
      label: tr('Вікна'),
      tools: [
        presenterTool,
        ...(inDesktop() ? [asideTool] : []),
        stageTool,
        outputsTool,
        viewersTool,
        remoteTool,
      ],
    },
    app: {
      label: tr('Застосунок'),
      tools: [settingsTool, noticesTool, helpTool, themeTool, ...(asideToggle ? [panelTool] : [])],
    },
  };
  const hiddenWindows = [
    ...(inDesktop() ? [asideTool] : []),
    stageTool,
    outputsTool,
    viewersTool,
    remoteTool,
  ];
  const hiddenApp = [helpTool, themeTool];
  const moreSections = [
    ...fold.folded.map((zone) => zoneTools[zone]),
    ...(simple && !folded('windows') && !windowsMenu
      ? [{ label: tr('Вікна'), tools: hiddenWindows }]
      : []),
    ...(simple && !folded('app') ? [{ label: tr('Застосунок'), tools: hiddenApp }] : []),
  ];
  const moreButton = (
    <ToolMore
      label={tr('Ще')}
      hint={tr('Кнопки, які не вмістилися у вікні')}
      sections={moreSections}
      opened={moreShown}
      onChange={setMoreOpen}
    />
  );
  // the app zone folded: «Сповіщення» is an item in «Ще», and its list opens under «Ще»
  const moreAnchor = folded('app') ? (
    <NoticeHistoryPopover opened={noticesOpen} onChange={setNoticesOpen}>
      {moreButton}
    </NoticeHistoryPopover>
  ) : (
    moreButton
  );
  // even the last step is too wide (a very large root font in a small window): what runs off
  // the right edge must not be «Ще», the only way to the folded tools — it goes before the
  // go-live zone, whose buttons have their hotkeys, and the row shows that it scrolls
  const moreFirst = header.overflow && fold.folded.includes('app');

  // Zones, left → right: navigate · sources | windows · live output · app. A narrow window
  // folds them step by step, zones into «Ще» (lib/headerFold.ts); the row scrolls sideways
  // only if even the last step doesn't fit (a huge root font), with «Ще» moved before the
  // go-live zone and a thin scrollbar.
  return (
    <Group
      ref={header.ref}
      data-fold={header.step}
      h="100%"
      px={fold.tight ? 'xs' : 'md'}
      justify="space-between"
      wrap="nowrap"
      gap={rowGap}
      style={{ overflowX: 'auto', scrollbarWidth: header.overflow ? 'thin' : 'none' }}
    >
      <Group gap={rowGap} wrap="nowrap" style={{ flexShrink: 0 }}>
        <Burger
          opened={navOpened}
          onClick={toggleNav}
          hiddenFrom="sm"
          size="sm"
          aria-label={tr('Навігація')}
        />
        {/* the app’s own window has the name (and the version) in its title (1.25.2, the author) */}
        {!fold.noTitle && !inDesktop() && (
          <Text fw={600} size="sm" style={{ whiteSpace: 'nowrap' }}>
            VerseOrchestrator
          </Text>
        )}
        {/* a rule after the title or the burger, not at the window's edge */}
        <ToolZone
          label={tr('Навігація')}
          divider={(!fold.noTitle && !inDesktop()) || !navBreakpoint}
        >
          <ToolIcon
            label={tr('Пошук')}
            hint={tr('У поточному перекладі; {combo} — в усіх', {
              combo: formatCombo(keymap.searchAll),
            })}
            combo={keymap.searchCurrent}
            icon={<IconSearch size={18} stroke={1.5} />}
            onClick={() => openSearch('current')}
          />
          {fieldAt === 'start' && searchField(230)}
        </ToolZone>
        {!folded('sources') && (
          <ToolZone label={tr('Режим')}>
            {/* icons, like every other tool up here (the author: text read as filler); the one
                on is lit, its name is in the tooltip */}
            {modeTools.map((t) => (
              <ToolIcon key={t.label} {...t} />
            ))}
          </ToolZone>
        )}
        {fieldAt === 'afterModes' && searchField(230)}
      </Group>
      {/* «Посередині» (1.8.12-beta.9): between the two groups, centred in the room they leave */}
      {/* up to 20rem where there is room, down to 12.5rem where there isn't — never less: the fold
          measures the children, and a field squeezed to nothing looked as if it fit */}
      {fieldAt === 'center' && !fold.noGoTo && (
        <Box style={{ flex: '0 1 20rem', minWidth: '12.5rem' }}>{searchField('100%')}</Box>
      )}

      <Group gap={rowGap} wrap="nowrap" style={{ flexShrink: 0 }}>
        {!folded('windows') && (
          <ToolZone label={tr('Вікна')} divider={false}>
            {windowsMenu ? (
              <ToolMore
                label={tr('Вікна')}
                hint={tr('Вікно показу, «Сцена», вікна виводу, глядачі й пульт')}
                icon={<IconStack2 size={18} stroke={1.5} />}
                position="bottom"
                sections={[zoneTools.windows]}
                opened={windowsShown}
                onChange={setWindowsOpen}
              />
            ) : (
              <>
                <ToolButton {...presenterTool} text={tr('Вікно показу')} compact={fold.iconsOnly} />
                {!simple && hiddenWindows.map((t) => <ToolIcon key={t.label} {...t} />)}
              </>
            )}
          </ToolZone>
        )}
        {moreFirst && moreAnchor}
        <LiveZone {...live} divider={!folded('windows') || moreFirst} fold={fold} keymap={keymap} />
        {/* the server working on its own (1.25.0-beta.1): a quiet ring, a click to «Дані» */}
        <BackgroundWork onOpen={() => openSettingsAt(setSettingsOpen, 'data')} />
        {folded('app') ? (
          !moreFirst && (
            <>
              <Divider orientation="vertical" h={24} style={{ alignSelf: 'center' }} />
              {moreAnchor}
            </>
          )
        ) : (
          <>
            <ToolZone label={tr('Застосунок')}>
              <ToolIcon {...settingsTool} />
              <NoticeHistoryPopover opened={noticesOpen} onChange={setNoticesOpen}>
                <ToolIcon {...noticesTool} tipOff={noticesOpen} />
              </NoticeHistoryPopover>
              {!simple && hiddenApp.map((t) => <ToolIcon key={t.label} {...t} />)}
              {simple && !moreFirst && moreButton}
            </ToolZone>
            {panelPlacement === 'aside' && (
              <Burger
                opened={asideOpened}
                onClick={toggleAside}
                hiddenFrom="md"
                size="sm"
                aria-label={tr('Панель показу')}
              />
            )}
          </>
        )}
      </Group>
    </Group>
  );
}
