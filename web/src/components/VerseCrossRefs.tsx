import { memo, useState, type ReactElement } from 'react';
import { Badge, Group, HoverCard, Loader, Popover, Text } from '@mantine/core';
import { useQuery } from '@tanstack/react-query';
import { api } from '../api';
import type { CrossRefsShown } from '../settingsStore';
import type { ChapterXref } from '../lib/crossRefs';
import { tr, useLang } from '../i18n';

/** How many references stand written at a verse's end before «+N» (the main ones). */
const MAIN = 3;

const label = (x: ChapterXref, bookName: (n: number) => string) =>
  `${bookName(x.bookNumber)} ${x.chapter}:${x.verseStart}${x.verseEnd > x.verseStart ? `-${x.verseEnd}` : ''}`;

/** The most verses a preview shows of a range. */
const PREVIEW = 3;

/**
 * A reference's words on hover (1.27.0-beta.2, F1205-07: «на посиланнях перехресних мож передперегляд додати?»):
 * its verses in the main translation, the first three of a range. Asked only when the card opens; the
 * chapter comes from the same cache the verse list uses.
 */
function Preview({
  x,
  translationId,
  place,
  children,
}: {
  x: ChapterXref;
  translationId: number | null;
  place: string;
  children: ReactElement;
}) {
  const [opened, setOpened] = useState(false);
  const verses = useQuery({
    queryKey: ['verses', translationId, x.bookNumber, x.chapter],
    queryFn: () => api.verses(translationId!, x.bookNumber, x.chapter),
    enabled: opened && translationId != null,
    staleTime: 5 * 60_000,
  });
  if (translationId == null) return children;
  const picked = (verses.data ?? []).filter(
    (v) => v.verse >= x.verseStart && v.verse <= x.verseEnd,
  );
  return (
    <HoverCard
      openDelay={350}
      closeDelay={80}
      width={340}
      shadow="md"
      withinPortal
      position="top"
      onOpen={() => setOpened(true)}
    >
      <HoverCard.Target>{children}</HoverCard.Target>
      <HoverCard.Dropdown {...keepFromRow}>
        <Text size="xs" fw={600} mb={4}>
          {place}
        </Text>
        {verses.isPending ? (
          <Loader size="xs" />
        ) : picked.length === 0 ? (
          <Text size="xs" c="dimmed">
            {tr('У цьому перекладі цього місця немає')}
          </Text>
        ) : (
          <>
            {picked.slice(0, PREVIEW).map((v) => (
              <Text key={v.verse} size="sm" mb={2}>
                <Text span size="xs" c="dimmed" mr={4}>
                  {v.verse}
                </Text>
                {v.text}
              </Text>
            ))}
            {picked.length > PREVIEW && (
              <Text size="xs" c="dimmed">
                {tr('…і ще {n}', { n: picked.length - PREVIEW })}
              </Text>
            )}
          </>
        )}
      </HoverCard.Dropdown>
    </HoverCard>
  );
}

/**
 * A click inside a verse's row must neither pick the verse nor start a drag — the popover's too:
 * React carries its events through the portal to the row (it picked the verse again after a jump)
 */
const keepFromRow = {
  onPointerDown: (e: React.PointerEvent) => e.stopPropagation(),
  onKeyDown: (e: React.KeyboardEvent) => e.stopPropagation(),
  onClick: (e: React.MouseEvent) => e.stopPropagation(),
};

/**
 * A verse's cross-references at its end (1.23.0-beta.6, F1114-15; the author: a marker by default,
 * the main ones written or only at the selected verse in the settings). Each opens its place.
 */
export const VerseCrossRefs = memo(function VerseCrossRefs({
  refs,
  shown,
  selected,
  bookName,
  onOpen,
  translationId,
}: {
  /** the main translation: the previews are in it */
  translationId: number | null;
  refs: ChapterXref[] | undefined;
  shown: CrossRefsShown;
  selected: boolean;
  bookName: (n: number) => string;
  onOpen: (x: ChapterXref) => void;
}) {
  useLang();
  const [open, setOpen] = useState(false);
  if (!refs?.length || shown === 'off' || (shown === 'selected' && !selected)) return null;
  const written = shown === 'marker' ? [] : refs.slice(0, MAIN);
  const rest = refs.length - written.length;
  const all = (
    <Popover
      opened={open}
      onChange={setOpen}
      position="bottom-end"
      withArrow
      shadow="md"
      withinPortal
    >
      <Popover.Target>
        <button
          type="button"
          className="vo-xref-mark"
          aria-label={tr('Перехресні посилання: {n}', { n: refs.length })}
          title={tr('Перехресні посилання: {n}', { n: refs.length })}
          {...keepFromRow}
          onClick={(e) => {
            e.stopPropagation();
            setOpen((o) => !o);
          }}
        >
          {written.length ? `+${rest}` : `↗${refs.length}`}
        </button>
      </Popover.Target>
      <Popover.Dropdown maw={360} {...keepFromRow}>
        <Group gap={6}>
          {refs.map((x, i) => (
            <Preview key={i} x={x} translationId={translationId} place={label(x, bookName)}>
              <Badge
                variant="light"
                color="brand"
                style={{ cursor: 'pointer', textTransform: 'none' }}
                onClick={() => {
                  setOpen(false);
                  onOpen(x);
                }}
              >
                {label(x, bookName)}
              </Badge>
            </Preview>
          ))}
        </Group>
      </Popover.Dropdown>
    </Popover>
  );
  return (
    <span className="vo-xrefs">
      {written.map((x, i) => (
        <Preview key={i} x={x} translationId={translationId} place={label(x, bookName)}>
          <button
            type="button"
            className="vo-xref"
            aria-label={tr('Відкрити {place}', { place: label(x, bookName) })}
            {...keepFromRow}
            onClick={(e) => {
              e.stopPropagation();
              onOpen(x);
            }}
          >
            {label(x, bookName)}
          </button>
        </Preview>
      ))}
      {(written.length === 0 || rest > 0) && all}
    </span>
  );
});
