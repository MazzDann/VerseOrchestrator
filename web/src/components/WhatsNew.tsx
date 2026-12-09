import { useEffect } from 'react';
import { Button, List, Stack, Text } from '@mantine/core';
import { notifications } from '@mantine/notifications';
import type { UpdateState } from '../api';
import { useUpdateState } from '../lib/updates';
import { tr, useLang } from '../i18n';

type Notes = NonNullable<UpdateState['whatsNew']>;

/** One release's points in the interface language (the other one when it has none). */
export function WhatsNewList({ notes, max = 8 }: { notes: Notes; max?: number }) {
  const lang = useLang();
  let left = max;
  return (
    <Stack gap={6}>
      {notes.map((n) => {
        const points = (lang === 'en' ? n.en : n.uk).length
          ? lang === 'en'
            ? n.en
            : n.uk
          : n.en.length
            ? n.en
            : n.uk;
        const shown = points.slice(0, Math.max(0, left));
        left -= shown.length;
        if (!shown.length) return null;
        return (
          <div key={n.version}>
            {notes.length > 1 && (
              <Text size="xs" fw={600} mb={2}>
                {n.version}
              </Text>
            )}
            <List size="xs" spacing={2}>
              {shown.map((p, i) => (
                <List.Item key={i}>{p}</List.Item>
              ))}
            </List>
          </div>
        );
      })}
    </Stack>
  );
}

const NOTICE_ID = 'vo-whats-new';
/** this run's own memory too: a window with no storage says it once per start, not at every poll */
let shownFor: string | null = null;
const SEEN_KEY = 'vo:whatsNewSeen';
const seen = (): string | null => {
  try {
    return localStorage.getItem(SEEN_KEY);
  } catch {
    return null;
  }
};
const markSeen = (v: string) => {
  try {
    localStorage.setItem(SEEN_KEY, v);
  } catch {
    /* no storage: said again at the next start, within the day the result is kept */
  }
};

/**
 * Once after an update (1.27.0-beta.4, the users' F1205-04: «після оновлення було б добре щоб виводило довідку які баги
 * виправлено і які функції додано»): what came with it, in the interface language — the releases' own points, kept
 * when the download began. Only the control window in charge; never for a way back.
 */
export function WhatsNewNotice({ enabled }: { enabled: boolean }) {
  useLang();
  const state = useUpdateState();
  useEffect(() => {
    const last = state?.lastUpdate;
    const notes = state?.whatsNew;
    if (!enabled || !last?.ok || last.kind === 'rollback' || !notes?.length) return;
    // this update, not its version: A → B, back, and B again says it again
    const key = `${last.to}@${last.at}`;
    if (last.to !== state?.current || seen() === key || shownFor === key) return;
    shownFor = key;
    markSeen(key);
    notifications.show({
      id: NOTICE_ID,
      autoClose: false,
      title: tr('Оновлено до {version}: що нового', { version: last.to }),
      message: (
        <>
          <WhatsNewList notes={notes} max={8} />
          <Button size="xs" variant="subtle" mt={6} onClick={() => notifications.hide(NOTICE_ID)}>
            {tr('Зрозуміло')}
          </Button>
        </>
      ),
    });
  }, [enabled, state]);
  return null;
}
