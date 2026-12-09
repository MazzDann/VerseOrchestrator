import { useState } from 'react';
import {
  Box,
  Anchor,
  Button,
  Group,
  Popover,
  Progress,
  SegmentedControl,
  Select,
  Switch,
  Text,
} from '@mantine/core';
import { IconArrowBackUp, IconDownload, IconRefresh, IconReload } from '@tabler/icons-react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { notifications } from '@mantine/notifications';
import { api, type CodeState, type GitSync, type UpdateState } from '../api';
import { useServer, NEEDS_SERVER, shownVersion } from '../serverStore';
import { currentLocale, fmtDateTime, N_, tr, trn, useLang } from '../i18n';
import { WhatsNewList } from './WhatsNew';
import { usePlaylist, type SeqItem } from '../playlistStore';
import {
  compareVersions,
  kindsBreaking,
  useCodeState,
  useFreshUpdate,
  useUpdateState,
  waitForRelaunch,
  waitForRestart,
} from '../lib/updates';
import { useOutputWindows } from '../lib/outputs';
import { inDesktop } from '../lib/desktop';
import { storeForOlderVersion } from '../presenterBus';

const mb = (bytes: number) => String(Math.max(1, Math.round(bytes / 1048576)));

const KIND_NAMES: Partial<Record<SeqItem['kind'], string>> = {
  image: N_('пункти із зображеннями'),
  album: N_('альбоми'),
  video: N_('відео'),
  cover: N_('пункти «Заставка»'),
  countdown: N_('пункти «Відлік»'),
  loop: N_('цикли слайдів'),
  foreign: N_('пункти новішої версії'),
};

/**
 * Going to `version` (1.9.1): the kinds of item it would fail on, named — empty when none. Before
 * 1.9.1 a control window doesn't open while its running order or a saved program holds one.
 */
function useBreaking(version: string | null): string {
  const items = usePlaylist((s) => s.items);
  const saved = usePlaylist((s) => s.saved);
  if (!version) return '';
  const names = kindsBreaking(version, [items, ...saved.map((p) => p.items)])
    .map((k) => (KIND_NAMES[k] ? tr(KIND_NAMES[k]) : ''))
    .filter(Boolean);
  try {
    // «альбоми і відео» / “albums and videos”
    return new Intl.ListFormat(currentLocale(), { type: 'conjunction' }).format(names);
  } catch {
    return names.join(', ');
  }
}

/** The orange line about `breaking` (useBreaking): what to take out before going to `version`. */
function BreakingNote({ version, breaking }: { version: string; breaking: string }) {
  if (!breaking) return null;
  return (
    <Text size="xs" c="orange" mb="xs">
      {tr(
        'Увага: версія {version} не відкриє вікно керування, поки в послідовності показу чи в збережених програмах є {what}. Перш ніж перейти, приберіть їх; програму відкрийте, приберіть пункти й збережіть її знову.',
        { version, what: breaking },
      )}
    </Text>
  );
}

/**
 * «Оновлення» (1.0.0): is there a newer version on GitHub? The server asks every hour, and when
 * this section comes into sight on an answer over ten minutes old (1.12.3; twice a day before);
 * «Перевірити зараз» asks at once. A copy from a release archive installs it on request:
 * download → check → unpack next to the running one (the show goes on), then «Перезапустити й
 * оновити» swaps the folders and comes back as the new version — or as the old one, if the new
 * one doesn't start (server/src/installer.ts, swap.ts).
 */
export function UpdateSection() {
  useLang();
  const serverAvailable = useServer((s) => s.available);
  // a git checkout: «у вас dev 1.4.2.try7, mac-test · 20dd850» rather than the release it grew from
  const devLabel = useServer((s) => s.devLabel);
  const queryClient = useQueryClient();
  const state = useUpdateState();
  const freshRef = useFreshUpdate();
  // a copy of the repository whose code changed under it (upd2, 1.6.0)
  const code = useCodeState();
  const outputs = useOutputWindows();
  const [restarting, setRestarting] = useState<string | null>(null);
  const settings = useQuery({
    queryKey: ['server-settings'],
    queryFn: api.serverSettings,
    enabled: serverAvailable === true,
  });
  const fail = (e: unknown) => notifications.show({ message: (e as Error).message, color: 'red' });
  const check = useMutation({
    mutationFn: api.checkUpdate,
    onSuccess: ({ git, ...s }) => {
      queryClient.setQueryData(['update'], s);
      // a copy of the repository looked at its upstream too (1.6.1)
      void queryClient.invalidateQueries({ queryKey: ['update-code'] });
      // new commits upstream are news too: never «the latest» above «N new changes»
      if (git && git.behind > 0 && git.upstream)
        notifications.show({
          message: trn(
            git.behind,
            'Гілка {branch}: на {upstream} є {n} нова зміна|Гілка {branch}: на {upstream} є {n} нові зміни|Гілка {branch}: на {upstream} є {n} нових змін',
            { branch: git.branch ?? '', upstream: git.upstream },
          ),
          color: 'green',
          autoClose: 3000,
        });
      else if (!s.available && !s.error && !git?.error)
        notifications.show({
          message: tr('У вас остання версія'),
          color: 'green',
          autoClose: 2000,
        });
    },
    onError: fail,
  });
  const download = useMutation({
    mutationFn: (version?: string) => api.downloadUpdate(version),
    onSuccess: (s) => queryClient.setQueryData(['update'], s),
    onError: fail,
  });
  const afterRestart = async ({ to }: { to: string }) => {
    setRestarting(to);
    if (await waitForRestart(to)) window.location.reload();
    else {
      setRestarting(null);
      notifications.show({
        message: tr(
          'Застосунок не відповідає після оновлення. Запустіть його знову файлом запуску; що сталося — у data/updates/swap.log.',
        ),
        color: 'red',
      });
    }
  };
  // «Повернути попередню версію» (1.4.0): the same restart, into what the last update replaced
  const rollback = useMutation({
    mutationFn: api.rollbackUpdate,
    onSuccess: (to) => {
      // «Заставка» on screen: its logo as that version reads it (1.4.2, lib/bus.ts)
      storeForOlderVersion();
      return afterRestart(to);
    },
    onError: fail,
  });
  const restart = useMutation({
    mutationFn: api.restartForUpdate,
    onSuccess: (r) => {
      // an older version picked in the dropdown (1.6.2): «Заставка» as that version reads it,
      // as before «Повернути версію»
      if (state && compareVersions(r.to, state.current) < 0) storeForOlderVersion();
      return afterRestart(r);
    },
    onError: fail,
  });
  // «Перезапустити» (1.6.0): the launcher starts again with the new code; this page waits for it
  const relaunch = useMutation({
    mutationFn: api.relaunch,
    onSuccess: async ({ boot }) => {
      setRestarting('code');
      if (await waitForRelaunch(boot)) window.location.reload();
      else {
        setRestarting(null);
        notifications.show({
          message: tr(
            'Застосунок не відповідає після перезапуску. Запустіть його файлом запуску; що сталося — у data/standby.log.',
          ),
          color: 'red',
        });
      }
    },
    onError: fail,
  });
  // «Отримати оновлення» (1.6.1): git pull from the app; then «Перезапустити»
  const pull = useMutation({
    mutationFn: api.pullUpdates,
    onSuccess: ({ pulled, code: next }) => {
      if (next) queryClient.setQueryData(['update-code'], next);
      notifications.show({
        message:
          pulled > 0
            ? `${trn(pulled, 'Отримано {n} зміну|Отримано {n} зміни|Отримано {n} змін')}. ${tr('Перезапустіть застосунок, щоб вони запрацювали.')}`
            : tr('Нових змін немає.'),
        color: 'green',
        autoClose: pulled > 0 ? 4000 : 2000,
      });
    },
    onError: (e) => {
      fail(e);
      void queryClient.invalidateQueries({ queryKey: ['update-code'] });
    },
  });
  const toggle = useMutation({
    mutationFn: (on: boolean) => api.updateServerSettings({ updates: { check: on } }),
    onSuccess: (s) => {
      queryClient.setQueryData(['server-settings'], s);
      void queryClient.invalidateQueries({ queryKey: ['update'] });
    },
  });
  const enabled = settings.data?.updates.check ?? true;
  // «Канал» (1.8.11): the server's answer says which one it follows — the choice, or by the version
  const setChannel = useMutation({
    mutationFn: (channel: 'stable' | 'beta') => api.updateServerSettings({ updates: { channel } }),
    onSuccess: (s) => {
      queryClient.setQueryData(['server-settings'], s);
      void queryClient.invalidateQueries({ queryKey: ['update'] });
    },
    onError: fail,
  });
  // a choice saved wins at once; unchosen, the one the server follows (by the version installed)
  const channel = settings.data?.updates.channel ?? state?.channel ?? 'stable';

  let status: string;
  if (restarting === 'code') status = tr('Перезапускаю застосунок з новим кодом…');
  else if (restarting)
    status = tr('Перезапускаю застосунок з версією {version}…', { version: restarting });
  else if (serverAvailable === false) status = tr(NEEDS_SERVER);
  else if (!state) status = tr('Перевіряю…');
  // an older version chosen over the newest (1.6.3): said plainly, no reminder
  else if (state.available && state.latest && state.pinned) {
    const vars = { current: state.current, version: state.latest.version };
    // a check that failed: no time it was checked, and why
    status =
      state.error || state.checkedAt === null
        ? [tr('Ви вибрали версію {current}; поточний реліз — {version}.', vars), failedCheck(state)]
            .filter(Boolean)
            .join(' ')
        : tr('Ви вибрали версію {current}; поточний реліз — {version}. Перевірено {when}.', {
            ...vars,
            when: fmtDateTime(state.checkedAt),
          });
  } else if (state.available && state.latest)
    status = tr('Доступна версія {version} (у вас {current}).', {
      version: state.latest.version,
      current: shownVersion(devLabel, state.current),
    });
  else if (state.error) status = failedCheck(state);
  else if (state.checkedAt === null) status = tr('Ще не перевіряли.');
  // a copy of the repository: about releases only — its branch has a line of its own (1.6.1)
  else if (state.install === 'source' && code?.git?.upstream)
    status = tr('Нових релізів немає ({current}). Перевірено {when}.', {
      current: shownVersion(devLabel, state.current),
      when: fmtDateTime(state.checkedAt),
    });
  else
    status = tr('У вас остання версія ({current}). Перевірено {when}.', {
      current: shownVersion(devLabel, state.current),
      when: fmtDateTime(state.checkedAt),
    });

  return (
    <div ref={freshRef} id="vo-update-section">
      <Text size="sm" fw={500} mb={2}>
        {tr('Оновлення')}
      </Text>
      <Text
        size="xs"
        c={(state?.available && !state.pinned) || restarting ? undefined : 'dimmed'}
        mb={4}
      >
        {status}
      </Text>
      {!restarting && state?.lastUpdate && <LastUpdate last={state.lastUpdate} />}
      {/* what came with it (1.27.0-beta.4): the release's own points, not only a link */}
      {!restarting && state?.whatsNew?.length ? (
        <Box mb={6}>
          <WhatsNewList notes={state.whatsNew} max={20} />
        </Box>
      ) : null}
      {!restarting && state?.available && state.latest && (
        <Text size="xs" c="dimmed" mb={4}>
          <Anchor href={state.latest.url} target="_blank" rel="noreferrer" size="xs">
            {tr('Що нового')}
          </Anchor>
          {state.install === 'source' &&
            !code?.git?.upstream &&
            ` · ${tr('Щоб оновити копію репозиторію, виконайте git pull і запустіть застосунок.')}`}
        </Text>
      )}
      {!restarting && state?.install === 'source' && state.available && state.latest && (
        // a copy of the code has no button for a release: said, not left to be looked for (1.25.1)
        <Text size="xs" mb={4}>
          {tr('Це копія з кодом (гілка {branch}): сама вона до релізу не оновлюється.', {
            branch: code?.git?.branch ?? '—',
          })}{' '}
          <Anchor href={state.latest.url} target="_blank" rel="noreferrer" size="xs">
            {tr('Завантажте реліз {version}', { version: state.latest.version })}
          </Anchor>{' '}
          {tr('і запускайте його — далі він оновлюється кнопкою.')}
        </Text>
      )}
      {!restarting && code?.git && (
        <GitSyncLine git={code.git} pending={pull.isPending} onPull={() => pull.mutate()} />
      )}
      {!restarting && code?.changed && (
        <CodeChanged
          code={code}
          outputsOpen={outputs.length}
          pending={relaunch.isPending || code.restarting}
          onRelaunch={() => relaunch.mutate()}
        />
      )}
      {!restarting &&
        state?.install === 'release' &&
        (state.available ||
          (state.versions?.length ?? 0) > 1 ||
          (state.installer?.phase ?? 'idle') !== 'idle') && (
          <Install
            // another channel, another list: a version picked in the last one goes (review of 1.8.11)
            key={state.channel}
            state={state}
            outputsOpen={outputs.length}
            downloading={download.isPending}
            onDownload={(version) => download.mutate(version)}
            restartPending={restart.isPending}
            onRestart={() => restart.mutate()}
          />
        )}
      {!restarting && state?.install === 'release' && state.previous && (
        <Rollback
          version={state.previous}
          current={state.current}
          selfReturn={state.previousHasRollback !== false}
          updatesBack={state.previousUpdatesBack !== false}
          phase={state.installer?.phase ?? 'idle'}
          outputsOpen={outputs.length}
          pending={rollback.isPending}
          onRollback={() => rollback.mutate()}
        />
      )}
      {restarting && (
        <Text size="xs" c="dimmed" mb={4}>
          {tr(
            'Сторінка оновиться сама, щойно застосунок відповість. Телефони під’єднаються знову.',
          )}
        </Text>
      )}
      <Group gap="xs" wrap="nowrap" mt={6}>
        <Button
          size="xs"
          variant="default"
          leftSection={<IconRefresh size={14} />}
          loading={check.isPending}
          disabled={serverAvailable !== true || !!restarting}
          onClick={() => check.mutate()}
        >
          {tr('Перевірити зараз')}
        </Button>
        <Switch
          size="xs"
          checked={enabled}
          disabled={serverAvailable !== true || toggle.isPending}
          onChange={(e) => toggle.mutate(e.currentTarget.checked)}
          label={tr('Перевіряти оновлення')}
        />
      </Group>
      <Group gap="xs" wrap="nowrap" mt={6}>
        <Text size="xs">{tr('Канал')}</Text>
        <SegmentedControl
          size="xs"
          aria-label={tr('Канал оновлень')}
          value={channel}
          disabled={serverAvailable !== true || !state || setChannel.isPending || !!restarting}
          onChange={(v) => setChannel.mutate(v === 'beta' ? 'beta' : 'stable')}
          data={[
            { value: 'stable', label: tr('Стабільний') },
            { value: 'beta', label: tr('Бета') },
          ]}
        />
      </Group>
      <Text size="xs" c="dimmed" mt={4}>
        {channel === 'beta'
          ? tr(
              'Бета-версії приносять нове раніше, але в них можуть бути вади. Повернутися можна будь-коли: перемкніть на «Стабільний» і виберіть стабільну версію в списку.',
            )
          : tr('Лише стабільні версії: кожна збирає кілька перевірених бета-версій.')}
      </Text>
      <Text size="xs" c="dimmed" mt={6}>
        {tr(
          'Щогодини й щоразу, як ви відкриваєте цей розділ, застосунок питає GitHub про нові версії. Завантажує й установлює лише тоді, коли ви натиснете кнопку.',
        )}
      </Text>
    </div>
  );
}

/** Why the last look failed; till when, if GitHub asked to wait (its limit of questions an hour). */
function failedCheck(state: UpdateState): string {
  if (!state.error) return '';
  return state.waitUntil && state.waitUntil > Date.now()
    ? tr('GitHub просить зачекати до {time}: з цієї мережі забагато перевірок за годину.', {
        time: new Date(state.waitUntil).toLocaleTimeString(currentLocale(), {
          hour: '2-digit',
          minute: '2-digit',
        }),
      })
    : tr(state.error);
}

/**
 * How the last update went: once, for a day. An older version picked in the dropdown comes as a
 * way back (1.6.2, installer.prepareSwap): the older version it lands on words it so too.
 */
function LastUpdate({ last }: { last: NonNullable<UpdateState['lastUpdate']> }) {
  const vars = { from: last.from, to: last.to, when: fmtDateTime(last.at) };
  const back = last.kind === 'rollback';
  return last.ok ? (
    <Text size="xs" c="dimmed" mb={4}>
      {back
        ? tr('Повернуто версію {to} замість {from} ({when}).', vars)
        : tr('Оновлено з {from} до {to} ({when}).', vars)}
    </Text>
  ) : (
    <Text size="xs" c="red" mb={4}>
      {back
        ? tr('Повернути версію {to} не вдалося.', vars)
        : tr('Оновлення до {to} не вдалося.', vars)}{' '}
      {last.error && `${tr(last.error)}. `}
      {tr('Подробиці — у data/updates/swap.log.')}
    </Text>
  );
}

/**
 * «Повернути попередню версію» (1.4.0): the version the last update replaced is kept next to the
 * app (`app.previous/`); a confirmation, then the same restart as an update — and back to this
 * one by itself if that one doesn't start. Not during a show, nor while an update unpacks; a
 * download under way stops, and the confirmation says so (1.4.1). A version before 1.4.0 can't
 * come back here by itself: the confirmation says how (1.4.1).
 */
function Rollback({
  version,
  current,
  selfReturn,
  updatesBack,
  phase,
  outputsOpen,
  pending,
  onRollback,
}: {
  version: string;
  current: string;
  /** `version` has «Повернути версію» of its own (1.4.0 or later) */
  selfReturn: boolean;
  /** `version` can update back by itself here (Windows: 1.8.8 or later) */
  updatesBack: boolean;
  /** the installer's phase */
  phase: string;
  outputsOpen: number;
  pending: boolean;
  onRollback: () => void;
}) {
  const [confirm, setConfirm] = useState(false);
  const breaking = useBreaking(version);
  const wait =
    phase === 'restarting'
      ? tr('Застосунок уже перезапускається')
      : phase === 'unpack'
        ? tr('Зачекайте, доки оновлення розпакується')
        : null;
  const downloading = phase === 'download' || phase === 'verify';
  // the desktop app restarts with its windows open; a browser blocks (its outputs don't return)
  const desktop = inDesktop();
  return (
    <div>
      <Text size="xs" c="dimmed" mb={4}>
        {tr('Попередня версія {version} лишилася в папці застосунку.', { version })}
      </Text>
      <Popover opened={confirm} onChange={setConfirm} position="bottom-start" withArrow shadow="md">
        <Popover.Target>
          <Button
            size="xs"
            variant="default"
            leftSection={<IconArrowBackUp size={14} />}
            loading={pending}
            disabled={(outputsOpen > 0 && !desktop) || !!wait}
            onClick={() => setConfirm((o) => !o)}
          >
            {tr('Повернути версію {version}', { version })}
          </Button>
        </Popover.Target>
        <Popover.Dropdown maw={300}>
          <Text size="xs" mb="xs">
            {selfReturn
              ? tr(
                  'Застосунок перезапуститься з версією {version}: це займе до хвилини. Версія {current} лишиться поруч — до неї можна повернутися тут само.',
                  { version, current },
                )
              : tr(
                  'Застосунок перезапуститься з версією {version}: це займе до хвилини. Версія {version} ще не вміє повертати версії: щоб знову перейти на {current}, оновіться в «Оновлення» — потрібен інтернет.',
                  { version, current },
                )}
            {downloading && ` ${tr('Завантаження оновлення зупиниться.')}`}
          </Text>
          {!updatesBack && (
            // Windows before 1.8.8 (review of the user's report, 2026-10-07): its own browser keeps app\
            <Text size="xs" c="orange" mb="xs">
              {tr(
                'Увага: версія {version} на Windows не зможе оновитися назад, поки відкритий браузер, який вона запустить. Коли знадобиться оновитися з неї, закрийте браузер повністю.',
                { version },
              )}
            </Text>
          )}
          <BreakingNote version={version} breaking={breaking} />
          <Group gap="xs" justify="flex-end">
            <Button size="xs" variant="default" onClick={() => setConfirm(false)}>
              {tr('Скасувати')}
            </Button>
            <Button
              size="xs"
              onClick={() => {
                setConfirm(false);
                onRollback();
              }}
            >
              {tr('Повернути')}
            </Button>
          </Group>
        </Popover.Dropdown>
      </Popover>
      {wait ? (
        <Text size="xs" c="dimmed" mt={4}>
          {`${wait}.`}
        </Text>
      ) : (
        outputsOpen > 0 && (
          <Text size="xs" c="dimmed" mt={4}>
            {desktop
              ? tr('Вікна показу згаснуть на час перезапуску (до хвилини) і повернуться самі.')
              : tr('Спершу закрийте вікна виводу — під час показу застосунок не перезапускається.')}
          </Text>
        )
      )}
    </div>
  );
}

/**
 * upd2 (1.6.1): where a copy of the repository stands against its upstream (as of the last
 * fetch — «Перевірити зараз», or twice a day) and «Отримати оновлення» when it is behind and git
 * can go on by itself; otherwise why not, in words.
 */
function GitSyncLine({
  git,
  pending,
  onPull,
}: {
  git: GitSync;
  pending: boolean;
  onPull: () => void;
}) {
  const vars = { branch: git.branch ?? '', upstream: git.upstream ?? '' };
  // no branch, or no upstream (a local branch; one deleted after its merge): why, and nothing else
  if (!git.branch || !git.upstream)
    return git.why ? (
      <Text size="xs" c="dimmed" mb={4}>
        {tr(git.why, vars)}.
      </Text>
    ) : null;
  // before our own fetch the upstream may be known already (GitHub Desktop fetches by itself):
  // say it when something is there, keep quiet otherwise
  if (git.fetchedAt === null && !git.error && git.behind === 0) return null;
  return (
    <div>
      {git.error ? (
        <Text size="xs" c="red" mb={4}>
          {tr(git.error)}
          {git.detail ? `: ${git.detail}` : '.'}
        </Text>
      ) : (
        <Text size="xs" mb={4}>
          {git.behind > 0
            ? trn(
                git.behind,
                'Гілка {branch}: на {upstream} є {n} нова зміна|Гілка {branch}: на {upstream} є {n} нові зміни|Гілка {branch}: на {upstream} є {n} нових змін',
                vars,
              )
            : tr('Гілка {branch}: нових змін на {upstream} немає.', vars)}
        </Text>
      )}
      {git.behind > 0 &&
        (git.why ? (
          <Text size="xs" c="dimmed" mb={4}>
            {tr(git.why, vars)}.
          </Text>
        ) : (
          <Button
            size="xs"
            variant="light"
            leftSection={<IconDownload size={14} />}
            loading={pending}
            onClick={onPull}
            mb={4}
          >
            {tr('Отримати оновлення')}
          </Button>
        ))}
    </div>
  );
}

/**
 * upd2 (1.6.0): a copy of the repository whose code changed under it (`git pull`, another branch)
 * starts again on request — the launcher does what the start file does, in the background.
 */
function CodeChanged({
  code,
  outputsOpen,
  pending,
  onRelaunch,
}: {
  code: CodeState;
  outputsOpen: number;
  pending: boolean;
  onRelaunch: () => void;
}) {
  return (
    <div>
      <Text size="xs" mb={4}>
        {tr('Код застосунку змінився: {from} → {to}.', { from: code.from, to: code.to })}
      </Text>
      <Button
        size="xs"
        leftSection={<IconReload size={14} />}
        loading={pending}
        disabled={outputsOpen > 0}
        onClick={onRelaunch}
      >
        {tr('Перезапустити')}
      </Button>
      <Text size="xs" c="dimmed" mt={4} mb={4}>
        {outputsOpen > 0
          ? tr('Спершу закрийте вікна виводу — під час показу застосунок не перезапускається.')
          : tr(
              'Застосунок перебудує інтерфейс і запуститься знову у фоні — вікно запуску закриється. Сторінка оновиться сама.',
            )}
      </Text>
    </div>
  );
}

/**
 * Download → check → unpack → «Перезапустити й оновити». Since 1.6.2 any release of the channel,
 * picked in a dropdown — newer or older (big projects let you stay on a version): an older one is
 * said to be older, and one before 1.4.0 can't come back by itself. A version already downloaded
 * can still give way to another one picked (its download replaces it).
 */
function Install({
  state,
  outputsOpen,
  downloading,
  onDownload,
  restartPending,
  onRestart,
}: {
  state: UpdateState;
  outputsOpen: number;
  downloading: boolean;
  onDownload: (version?: string) => void;
  restartPending: boolean;
  onRestart: () => void;
}) {
  const versions = state.versions ?? [];
  const newest = versions[0]?.version ?? state.latest?.version ?? null;
  const [pick, setPick] = useState<string | null>(null);
  const inst = state.installer;
  const phase = inst?.phase ?? 'idle';
  // the desktop app keeps its own output windows across a restart (they go dark a minute, then
  // reconnect), so it needn't block the restart on a show — its startup update prompt restarts
  // regardless (A1024, the user: «немає кнопки «Перезапустити»»). A browser's output popups don't
  // come back, so there the block stays.
  const desktop = inDesktop();
  // the version waiting in app.next: downloaded now or by an earlier run
  const ready =
    (phase === 'ready' || phase === 'restarting') && inst?.version ? inst.version : null;
  // the dropdown shows the version picked; else the one waiting, the one whose download failed
  // (to try again), or the newest when it is newer than this one; else nothing yet
  // a version chosen over the newest (1.6.3): nothing picked for you — «Поточний реліз» is there
  // only what this channel lists can be downloaded (1.8.11): a beta picked, or one whose
  // download failed, isn't offered once the channel is «Стабільний»
  const listed = new Set(versions.map((v) => v.version));
  const target =
    (pick && listed.has(pick) ? pick : null) ??
    ready ??
    (phase === 'error' && inst?.version && listed.has(inst.version)
      ? inst.version
      : state.available && !state.pinned
        ? newest
        : null);
  const chosen = versions.find((v) => v.version === target) ?? null;
  const older = !!target && compareVersions(target, state.current) < 0;
  // before 1.9.1 an item kind it doesn't know keeps the control window shut (a hook: above the return)
  const breaking = useBreaking(older ? target : null);
  // «Поточний реліз» (1.6.3, the user's ask): back to the newest from a version chosen over it
  const current =
    !target && state.pinned && state.available && newest && newest !== state.current
      ? (versions.find((v) => v.version === newest) ?? null)
      : null;
  // the button says what the download really takes: an update in parts brings only what changed
  // (the user's ask on the Mac: 215 МБ on the button, 46 downloaded)
  const asked = current?.version ?? (target !== ready && target !== state.current ? target : null);
  const real = useQuery({
    queryKey: ['update-size', state.current, asked],
    queryFn: async () =>
      (
        (await (
          await fetch(`/api/update/size?version=${encodeURIComponent(asked ?? '')}`)
        ).json()) as {
          size?: number | null;
        }
      ).size ?? null,
    enabled: !!asked && phase !== 'download' && phase !== 'verify' && phase !== 'unpack',
    staleTime: 10 * 60_000,
    retry: false,
  }).data;
  const size = real ?? (current ?? chosen)?.size ?? state.latest?.asset?.size ?? 0;
  if (phase === 'download' || phase === 'verify' || phase === 'unpack') {
    const total = inst?.total || chosen?.size || state.latest?.asset?.size || 0;
    const label =
      phase === 'download'
        ? tr('Завантажую: {got} з {total} МБ', { got: mb(inst?.received ?? 0), total: mb(total) })
        : phase === 'verify'
          ? tr('Перевіряю контрольну суму…')
          : tr('Розпаковую…');
    return (
      <div>
        <Progress
          size="sm"
          value={phase === 'download' && total ? ((inst?.received ?? 0) / total) * 100 : 100}
          animated={phase !== 'download'}
          mb={4}
          aria-label={label}
        />
        <Text size="xs" c="dimmed" mb={4}>
          {label}
        </Text>
      </div>
    );
  }
  const options = versions.map((v) => ({
    value: v.version,
    label:
      v.version === state.current
        ? tr('{version} · встановлена', { version: v.version })
        : v.version === newest
          ? tr('{version} · найновіша', { version: v.version })
          : v.version,
    // the one installed is there to show where you are, not to be picked; one that couldn't
    // update back here (Windows before 1.8.8) neither — said under the list
    disabled: v.version === state.current || v.updatesBack === false,
  }));
  const stranded = versions.some((v) => v.updatesBack === false);
  // a version downloaded on another channel still waits to be installed: shown as it is
  if (ready && !listed.has(ready)) options.unshift({ value: ready, label: ready, disabled: false });
  const restart = !!ready && target === ready;
  return (
    <div>
      {phase === 'error' && inst?.error && (
        <Text size="xs" c="red" mb={4}>
          {tr(inst.error, inst.vars)}
        </Text>
      )}
      {ready && (
        <Text size="xs" mb={4}>
          {tr(
            'Версію {version} завантажено. Перезапустіть застосунок, щоб перейти на неї: це займе до хвилини.',
            { version: ready },
          )}
        </Text>
      )}
      {/* wraps: a long button goes under the dropdown rather than lose its end */}
      <Group gap="xs" mb={4}>
        {options.length > 1 && (
          <Select
            size="xs"
            w={210} // «1.8.12-beta.1 · найновіша» whole (1.8.11)
            aria-label={tr('Версія')}
            placeholder={tr('Інша версія…')}
            data={options}
            value={target}
            onChange={setPick}
            allowDeselect={false}
            // also while the restart waits for its automatic backup (1.12.0-beta.3)
            disabled={phase === 'restarting' || restartPending}
            comboboxProps={{ withinPortal: true }}
          />
        )}
        {restart ? (
          <Button
            size="xs"
            leftSection={<IconReload size={14} />}
            loading={restartPending || phase === 'restarting'}
            disabled={outputsOpen > 0 && !desktop}
            onClick={onRestart}
          >
            {older
              ? tr('Перезапустити з версією {version}', { version: ready })
              : tr('Перезапустити й оновити')}
          </Button>
        ) : current ? (
          <Button
            size="xs"
            variant="light"
            leftSection={<IconDownload size={14} />}
            loading={downloading}
            disabled={!current.installable}
            onClick={() => onDownload(current.version)}
          >
            {tr('Поточний реліз {version} ({mb} МБ)', {
              version: current.version,
              mb: mb(size),
            })}
          </Button>
        ) : (
          // a version other than this one is picked (or the newest is newer)
          target &&
          target !== state.current && (
            <Button
              size="xs"
              variant="light"
              leftSection={<IconDownload size={14} />}
              loading={downloading}
              disabled={!!chosen && !chosen.installable}
              onClick={() => onDownload(target)}
            >
              {phase === 'error' && inst?.version === target
                ? tr('Спробувати ще раз')
                : target !== newest || older
                  ? tr('Завантажити версію {version} ({mb} МБ)', { version: target, mb: mb(size) })
                  : tr('Завантажити оновлення ({mb} МБ)', { mb: mb(size) })}
            </Button>
          )
        )}
      </Group>
      {restart && outputsOpen > 0 && (
        <Text size="xs" c="dimmed" mb={4}>
          {desktop
            ? tr('Вікна показу згаснуть на час перезапуску (до хвилини) і повернуться самі.')
            : tr('Спершу закрийте вікна виводу — під час показу застосунок не перезапускається.')}
        </Text>
      )}
      {chosen && !chosen.installable && (
        <Text size="xs" c="dimmed" mb={4}>
          {tr('Для цієї системи в релізі немає архіву: завантажте застосунок зі сторінки релізу.')}
        </Text>
      )}
      {stranded && (
        <Text size="xs" c="dimmed" mb={4}>
          {tr(
            'Версії, старіші за 1.8.8, на Windows недоступні для вибору: з них не вдається оновитися назад, поки відкритий браузер, який вони запустили.',
          )}
        </Text>
      )}
      {older && target && <BreakingNote version={target} breaking={breaking} />}
      {older && (
        <Text size="xs" c="dimmed" mb={4}>
          {tr(
            'Старіша версія не знає того, що з’явилося пізніше: частину налаштувань вона може скинути до типових. Перш ніж перейти, збережіть резервну копію.',
          )}
          {/* not among the releases listed (none listed offline): nothing said of the way back */}
          {chosen &&
            (chosen.selfReturn
              ? ` ${tr('Повернутися на {current} можна буде тут само.', { current: state.current })}`
              : ` ${tr('У версії {version} ще немає «Повернути версію»: з неї можна лише оновитися до найновішої версії, потрібен інтернет.', { version: chosen.version })}`)}
        </Text>
      )}
    </div>
  );
}
