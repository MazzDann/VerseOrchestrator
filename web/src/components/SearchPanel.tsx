import {
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type MutableRefObject,
  type ReactNode,
} from 'react';
import {
  Paper,
  TextInput,
  SegmentedControl,
  ScrollArea,
  Stack,
  Text,
  Box,
  Group,
  ActionIcon,
  Badge,
  Loader,
  Button,
  Switch,
  Tooltip,
  Select,
  MultiSelect,
} from '@mantine/core';
import { useQuery } from '@tanstack/react-query';
import { useDocOpen } from '../lib/documents';
import { useDebouncedValue } from '@mantine/hooks';
import { IconSearch, IconX } from '@tabler/icons-react';
import { api, type SearchResult } from '../api';
import { MEANING_PREFIX, namedBooks } from '@vo/shared';
import { byMeaning, searchEnter } from '../lib/quickRef';
import { splitPlaces } from '../lib/places';
import { isScrolling } from '../lib/scrolling';
import { useSearchRows } from '../lib/useSearchRows';
import { searchWide } from '../lib/searchWide';
import { useSettings } from '../settingsStore';
import { N_, tr, useLang } from '../i18n';
import {
  booksOf,
  lookedIn,
  useSearchWhere,
  WHERE,
  wherePrefix,
  type Where,
} from '../lib/searchWhere';

export type SearchScope = 'current' | 'all';

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Search folds accents (й→и, ї→і, ё→е), so a bare-letter query can match an accented
// verse word. Mirror that when highlighting: a base letter also matches its variant.
const FOLD_VARIANTS: Record<string, string> = { и: 'й', і: 'ї', е: 'ё' }; // i18n-ignore: letters
/** Build a regex source for a term where foldable base letters also match their variant. */
function termPattern(term: string): string {
  return [...term]
    .map((ch) => {
      const extra = FOLD_VARIANTS[ch.toLowerCase()];
      return extra ? `[${escapeRe(ch)}${extra}]` : escapeRe(ch);
    })
    .join('');
}

/** Bold the matched query words inside a result snippet (case-insensitive). */
function highlightTerms(text: string, terms: string[]): ReactNode {
  if (terms.length === 0) return text;
  const re = new RegExp(`(${terms.map(termPattern).join('|')})`, 'giu');
  const parts = text.split(re);
  return parts.map((p, i) =>
    i % 2 === 1 ? (
      <Text span key={i} fw={700} c="brand">
        {p}
      </Text>
    ) : (
      p
    ),
  );
}

interface Props {
  open: boolean;
  onClose: () => void;
  primaryId: number | null;
  scope: SearchScope;
  onScopeChange: (scope: SearchScope) => void;
  /**
   * `show`: picked with ⌘↩ / Ctrl+Enter — and put on screen (Mac check of 1.9.0); `words`: a hit
   * of the words searched (not a reference, not a «Можливо» guess) — it may open in its own
   * translation (1.13.0-beta.2)
   */
  /** `lead`: open it in the hit's own translation (1.23.0-beta.3, F1114-17 — a click on its name) */
  onPick: (result: SearchResult, opts?: { show: boolean; words?: boolean; lead?: boolean }) => void;
  /** the query — the header's field and this panel share it (1.8.12-beta.4) */
  query: string;
  setQuery: (q: string) => void;
  /** the header's field is hidden (a narrow window): the panel shows a field of its own */
  ownField: boolean;
  /** the header's field hands its ↑ ↓ Enter Esc here first */
  keysRef: MutableRefObject<((e: React.KeyboardEvent) => boolean) | null>;
  /** the translations' short names, for the rows that stand for several */
  translations: readonly { id: number; abbr: string }[];
  /** one row per place found in several translations (Налаштування вигляду → Пошук) */
  dedupe: boolean;
  /** Enter with nothing to pick (typing still, numbers in the open book): go as the header does */
  onEnter: (q: string, opts: { show: boolean }) => void;
  /** a pick or a jump: the query goes, the scope is the settings' again */
  onDone: () => void;
  /** the open book («Ця книга») */
  bookNumber: number | null;
}

/**
 * The results of the one search (1.8.12-beta.4, the author's calls; F3 / Ctrl+F = the main
 * translation, F4 = all): under the header's field while typing — references («бут 2 3», «Ів
 * 3:16-18») and words alike, the server decides which. The main translation first; with nothing
 * there, the others («У поточному нічого — знайдено в інших»). A verse found in several
 * translations is one row. Rendered inline (no Modal/portal) for reliability.
 */
export function SearchPanel({
  open,
  onClose,
  primaryId,
  scope,
  onScopeChange,
  onPick,
  query,
  setQuery,
  ownField,
  keysRef,
  translations,
  dedupe,
  onEnter,
  onDone,
  bookNumber,
}: Props) {
  useLang();
  const [typed] = useDebouncedValue(query, 200);
  // «нз: любов» (1.28.0-beta.3): a scope for this query; the words searched are the rest
  const prefix = wherePrefix(typed);
  const debounced = prefix ? prefix.rest : typed;
  const [highlight, setHighlight] = useState(0);
  const keyed = useRef(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const current = scope === 'current' && primaryId != null;
  // «По порядку» (1.23.0-beta.4, F1114-14): the words in the order typed — remembered
  const inOrder = useSettings((s) => s.search.inOrder);
  const setSearchPrefs = useSettings((s) => s.setSearch);
  const archived = useSettings((s) => s.archivedTranslations);
  const order = useSettings((s) => s.search.order);
  /** where to look (F1205-14): kept while the app runs, shown in the header's field (1.28.0-beta.3, F1221-02) */
  const where = useSearchWhere((s) => s.where);
  const setWhere = useSearchWhere((s) => s.setWhere);
  const chosen = useSearchWhere((s) => s.chosen);
  const setChosen = useSearchWhere((s) => s.setChosen);
  const chosenBooks = useMemo(() => chosen.map(String), [chosen]);
  // «Ця книга» with no book open looks in the whole Bible (the choice stays for the next book); a prefix wins
  const looked = lookedIn(where, bookNumber, prefix?.where);
  const bookList = useQuery({
    queryKey: ['books', primaryId],
    queryFn: () => api.books(primaryId!),
    enabled: open && primaryId != null && (where === 'chosen' || where === 'book'),
  });
  const books = useMemo(() => booksOf(looked, bookNumber, chosen), [looked, bookNumber, chosen]);
  const { data, isFetching, error, refetch } = useQuery({
    queryKey: ['search', debounced, scope, primaryId, inOrder, archived, books],
    // nothing in the main translation: the others (the author's call), then the archived
    queryFn: () =>
      searchWide(debounced, current ? [primaryId] : [], { inOrder, skip: archived, books }),
    // «Ів 3:16; Рим 5:8» (1.23.0-beta.7, F1114-07): no search — Enter puts the places on one slide
    enabled: open && debounced.trim().length >= 2 && !splitPlaces(debounced),
  });
  const placesTyped = splitPlaces(prefix ? prefix.rest : query);
  // words found in the documents too (1.17.0-beta.2) — a few rows under the verses; a click
  // opens the document at that paragraph
  // «1Ів! …», «Рим: …» (1.28.0-beta.4, F1221-03): the words without the books the library found
  // «~ 1Ів: …» (Shift+Enter): the sign first, then the names — the library reads it so too (the review)
  const sign = MEANING_PREFIX.exec(debounced);
  const said = data?.inBooks
    ? (namedBooks(sign ? debounced.slice(sign[0].length) : debounced)?.rest ?? debounced)
    : debounced;
  const words = data?.kind === 'text' ? said.trim() : '';
  const docHits = useQuery({
    queryKey: ['document-search', words],
    queryFn: () => api.searchDocuments(words),
    enabled: open && words.length >= 3,
  });
  const docRows = words.length >= 3 ? (docHits.data ?? []).slice(0, 5) : [];
  const abbr = useMemo(() => new Map(translations.map((t) => [t.id, t.abbr])), [translations]);
  // several translations found: their chapter lengths align the numberings (1.8.12-beta.5), so
  // Ps 22 of one and Ps 23 of another — the same psalm — are one row; until they come, places
  // as given
  const grouped = useSearchRows(data?.results, primaryId, dedupe);
  // the translations' names worked out once per result list: fresh arrays each render made every
  // memoized row render again on each highlight move (review; the 0.6.5 rule)
  // in the Bible's order (F1205-13): book, chapter, verse — words only; a reference is in order already
  const ordered = useMemo(
    () =>
      order === 'bible' && data?.kind !== 'reference'
        ? [...grouped].sort(
            (a, b) =>
              a.r.bookNumber - b.r.bookNumber || a.r.chapter - b.r.chapter || a.r.verse - b.r.verse,
          )
        : grouped,
    [grouped, order, data?.kind],
  );
  const rows = useMemo(
    () =>
      ordered.slice(0, 80).map((row) => {
        // all of them named (F1114-16: «+1 … то най буде перелік»), each opens the place in that
        // translation (F1114-17); the main one's own name only says which it is
        const also = row.alsoHits
          .map((hit) => ({ abbr: abbr.get(hit.translationId) ?? '', hit }))
          .filter((x) => x.abbr);
        const ownAbbr =
          row.also.length > 0 || row.r.translationId !== primaryId
            ? (abbr.get(row.r.translationId) ?? '')
            : '';
        return {
          ...row,
          alsoNamed: also,
          own: ownAbbr
            ? {
                abbr: ownAbbr,
                hit: row.r,
                other: primaryId != null && row.r.translationId !== primaryId,
              }
            : null,
        };
      }),
    [ordered, primaryId, abbr],
  );
  const suggestions = data?.suggestions ?? [];
  // Words to highlight in text results (strip operators/quotes; ≥2 chars).
  const terms = useMemo(
    () =>
      data?.kind === 'text'
        ? said
            .replace(/["!-]/g, ' ')
            .split(/\s+/)
            .filter((w) => w.length >= 2)
        : [],
    [said, data?.kind],
  );

  useEffect(() => {
    if (open && ownField) {
      setHighlight(0);
      const t = setTimeout(() => inputRef.current?.focus(), 30);
      return () => clearTimeout(t);
    }
  }, [open, ownField]);

  useEffect(() => setHighlight(0), [debounced, scope]);

  // a stable handler for the memoized rows (the props change every render)
  const pickRef = useRef<(r: SearchResult) => void>(() => undefined);
  const onRowPick = useCallback((r: SearchResult) => pickRef.current(r), []);

  const pick = (r: SearchResult, opts?: { show: boolean; lead?: boolean }) => {
    onPick(r, opts && { ...opts, words: data?.kind === 'text' });
    onDone();
  };
  pickRef.current = pick;
  const openInRef = useRef<(r: SearchResult) => void>(() => undefined);
  openInRef.current = (r) => pick(r, { show: false, lead: true });
  const onOpenIn = useCallback((r: SearchResult) => openInRef.current(r), []);

  /** ↑ ↓ through the rows, Enter picks, Esc closes — from this panel's field or the header's */
  const onKey = (e: React.KeyboardEvent): boolean => {
    if (!open) return false;
    if (e.key === 'Enter' && placesTyped) return false; // the field's goTo takes it
    if (e.key === 'ArrowDown' && rows.length > 0) {
      e.preventDefault();
      keyed.current = true;
      setHighlight((h) => Math.min(rows.length - 1, h + 1));
      return true;
    }
    if (e.key === 'ArrowUp' && rows.length > 0) {
      e.preventDefault();
      keyed.current = true;
      setHighlight((h) => Math.max(0, h - 1));
      return true;
    }
    // the results of what is typed now (not of a query the debounce hasn't caught up with);
    // ⌘↩ / Ctrl+Enter: the hit on screen too (Mac check of 1.9.0)
    const enter = searchEnter(e, useSettings.getState().keymap.project);
    // Ctrl+Enter on a reference: the field's goTo takes it — it adds to the verses on screen
    // (1.24.0-beta.2)
    if (enter?.show && data?.kind === 'reference') return false;
    if (enter && rows[highlight] && typed === query) {
      e.preventDefault();
      pick(rows[highlight].r, enter);
      return true;
    }
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      onClose();
      return true;
    }
    return false;
  };
  keysRef.current = open ? onKey : null;
  useEffect(
    () => () => {
      keysRef.current = null;
    },
    [keysRef],
  );

  if (!open) return null;

  return (
    <Paper withBorder shadow="sm" p="sm" m="sm">
      <Group gap="xs" wrap="nowrap">
        {ownField ? (
          <TextInput
            ref={inputRef}
            flex={1}
            value={query}
            onChange={(e) => setQuery(e.currentTarget.value)}
            onKeyDown={(e) => {
              // Shift+Enter: the same words by meaning (1.23.0-beta.2, F1114-11)
              const meaning = byMeaning(e, query);
              if (meaning) {
                e.preventDefault();
                e.stopPropagation();
                setQuery(meaning);
                return;
              }
              // the field owns Enter, as the header's does (Mac check of 1.9.0)
              const enter = searchEnter(e, useSettings.getState().keymap.project);
              if (enter) e.stopPropagation();
              if (!onKey(e) && enter) {
                e.preventDefault();
                onEnter(query, enter);
              }
            }}
            placeholder={tr('Пошук: «любов», «Ів 3:16», «"світло життя"», «-темрява», «G2424»')}
            leftSection={<IconSearch size={18} />}
            rightSection={isFetching ? <Loader size="xs" /> : null}
            aria-label={tr('Пошук або посилання')}
          />
        ) : (
          <Group gap={6} wrap="nowrap" style={{ flex: 1, minWidth: 0 }}>
            <IconSearch size={16} />
            <Text size="sm" fw={500} truncate>
              {debounced.trim().length < 2
                ? tr('Пошук')
                : data?.kind === 'meaning'
                  ? tr('За змістом: «{query}»', {
                      query: said.replace(MEANING_PREFIX, '').trim(),
                    })
                  : tr('Знайдено для «{query}»', { query: said.trim() })}
            </Text>
            {data?.inBooks && (
              <Badge size="sm" variant="light" style={{ flexShrink: 0 }} data-search-books>
                {data.inBooks.join(', ')}
              </Badge>
            )}
            {isFetching && <Loader size="xs" />}
          </Group>
        )}
        <Tooltip
          label={tr(
            'Слова — у тому самому порядку, між ними можуть бути інші. Точна фраза — у "лапках"',
          )}
          multiline
          w={260}
          withArrow
          openDelay={300}
        >
          <Switch
            size="xs"
            label={tr('По порядку')}
            checked={inOrder}
            onChange={(e) => setSearchPrefs({ inOrder: e.currentTarget.checked })}
            styles={{ label: { whiteSpace: 'nowrap', paddingInlineStart: 4 } }}
          />
        </Tooltip>
        <SegmentedControl
          size="xs"
          value={scope}
          onChange={(v) => onScopeChange(v as SearchScope)}
          data={[
            { label: tr('Поточний (F3)'), value: 'current' },
            { label: tr('Усі (F4)'), value: 'all' },
          ]}
        />
        <ActionIcon
          variant="subtle"
          color="gray"
          onClick={onClose}
          aria-label={tr('Закрити пошук')}
        >
          <IconX size={18} />
        </ActionIcon>
      </Group>
      <Group gap="xs" mt={6} wrap="wrap">
        <Select
          size="xs"
          w={170}
          aria-label={tr('Де шукати')}
          data={WHERE.map((w) => ({ value: w.id, label: tr(w.label) })).filter(
            (w) => w.value !== 'book' || bookNumber != null,
          )}
          value={lookedIn(where, bookNumber)}
          onChange={(v) => setWhere((v as Where) ?? 'all')}
          allowDeselect={false}
          comboboxProps={{ withinPortal: true }}
        />
        {where === 'chosen' && (
          <MultiSelect
            size="xs"
            flex={1}
            miw={200}
            aria-label={tr('Книги')}
            placeholder={chosenBooks.length ? undefined : tr('Виберіть книги')}
            data={(bookList.data ?? []).map((b) => ({
              value: String(b.bookNumber),
              label: b.longName,
            }))}
            value={chosenBooks}
            onChange={(v) => setChosen(v.map(Number))}
            searchable
            clearable
            comboboxProps={{ withinPortal: true }}
          />
        )}
        {data?.kind !== 'reference' && (
          <SegmentedControl
            size="xs"
            ml="auto"
            aria-label={tr('Порядок знайденого')}
            value={order}
            onChange={(v) => setSearchPrefs({ order: v as 'match' | 'bible' })}
            data={[
              { label: tr('За збігом'), value: 'match' },
              { label: tr('За Біблією'), value: 'bible' },
            ]}
          />
        )}
      </Group>
      {data?.fallback && (
        <Text size="xs" c="dimmed" mt={6}>
          {data.archive
            ? tr('У ваших перекладах нічого — знайдено в архіві.')
            : data.kind === 'meaning'
              ? // one translation's vectors serve every other (1.15.1): the place opens in the main one
                tr(
                  'Для поточного перекладу векторів немає — знайдено за іншим перекладом. Enter відкриє це місце в поточному.',
                )
              : tr('У поточному перекладі нічого — знайдено в інших.')}
        </Text>
      )}
      {suggestions.length > 0 && (
        <Group gap={6} mt="xs" wrap="wrap">
          <Text size="xs" c="dimmed">
            {tr('Можливо:')}
          </Text>
          {suggestions.map((s) => (
            <Button
              key={`sug-${s.bookNumber}-${s.chapter}-${s.verse}`}
              size="compact-xs"
              variant="light"
              color="brand"
              onClick={() => pick(s)}
            >
              {s.shortName || s.longName} {s.chapter}:{s.verse}
            </Button>
          ))}
        </Group>
      )}
      {placesTyped && (
        <Text size="sm" c="dimmed" mt="xs">
          {tr('Кілька місць на одному слайді: {list}. Натисніть Enter.', {
            list: placesTyped.join('; '),
          })}
        </Text>
      )}
      {data?.notBook && (
        <Text size="xs" c="dimmed" mt={6} data-search-not-book>
          {tr('Книги «{name}» не знайдено — шукаю, як написано', { name: data.notBook })}
        </Text>
      )}
      {!placesTyped && (debounced.trim().length >= 2 || rows.length > 0) && (
        <ScrollArea.Autosize mah="min(320px, 30vh)" mt="xs">
          <Stack gap={0}>
            {rows.map((row, i) => (
              <ResultRow
                key={row.key}
                r={row.r}
                also={row.alsoNamed}
                own={row.own}
                index={i}
                active={i === highlight}
                keyed={keyed}
                terms={terms}
                onPick={onRowPick}
                onOpenIn={onOpenIn}
                onPoint={(n) => {
                  keyed.current = false;
                  setHighlight(n);
                }}
              />
            ))}
            {docRows.length > 0 && (
              <>
                <Text size="xs" c="dimmed" fw={500} mt="xs" px={6}>
                  {tr('У документах')}
                </Text>
                {docRows.map((h) => (
                  <Box
                    key={`doc-${h.docId}-${h.ord}`}
                    className="vo-list-item"
                    role="button"
                    tabIndex={0}
                    onClick={() => {
                      useDocOpen.getState().open(h.docId, h.ord);
                      onClose();
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        useDocOpen.getState().open(h.docId, h.ord);
                        onClose();
                      }
                    }}
                  >
                    <Text size="xs" c="dimmed" truncate>
                      {h.title} · {h.ord + 1}
                    </Text>
                    <Text size="sm" lineClamp={2}>
                      {h.text}
                    </Text>
                  </Box>
                ))}
              </>
            )}
            {debounced.trim().length >= 2 && rows.length === 0 && !isFetching && error && (
              // a failed search says so — «Нічого не знайдено» sent users to other words (F1010-02)
              <Group gap="xs" p="sm" wrap="nowrap">
                <Text size="sm" c="red" style={{ flex: 1, minWidth: 0 }}>
                  {tr('Пошук не вдався: {error}', { error: error.message })}
                </Text>
                <Button
                  size="compact-xs"
                  variant="light"
                  // the keyboard stays in the field: the button goes as the search starts again (review)
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => void refetch()}
                >
                  {tr('Спробувати ще раз')}
                </Button>
              </Group>
            )}
            {debounced.trim().length >= 2 &&
              rows.length === 0 &&
              docRows.length === 0 &&
              !isFetching &&
              !error && (
                <Text size="sm" c="dimmed" p="sm">
                  {/* «~ …» needs a model and vectors (1.15.0-beta.2): where to get them */}
                  {data?.missing === 'model'
                    ? tr(
                        'Пошук за змістом ще не налаштовано: виберіть і завантажте модель у «Налаштування вигляду → Дані → Пошук за змістом».',
                      )
                    : data?.missing === 'vectors'
                      ? tr(
                          'Для цих перекладів ще немає векторів: обчисліть їх у «Налаштування вигляду → Дані → Пошук за змістом».',
                        )
                      : tr('Нічого не знайдено')}
                </Text>
              )}
          </Stack>
        </ScrollArea.Autosize>
      )}
    </Paper>
  );
}

const CLOSENESS = [N_('Споріднене'), N_('Близько'), N_('Дуже близько')];

/** «~ …»: how close a place is to the best one — three dots (1.16.0-beta.4, the author's ask). */
export function Closeness({ level }: { level: 1 | 2 | 3 }) {
  const label = tr(CLOSENESS[level - 1]);
  return (
    <span className="vo-closeness" title={label} aria-label={label} role="img">
      {[1, 2, 3].map((i) => (
        <span key={i} data-on={i <= level ? 'true' : undefined} />
      ))}
    </span>
  );
}

/**
 * One result. Memoized: moving the highlight re-renders the two rows that change, not all
 * of them (with their term highlighting). The highlight follows the pointer only when it
 * really MOVES — rows scrolling under a still pointer used to take it one after another
 * (20 flashes and 44 renders of the list in 20 wheel steps, 0.6.5).
 */
const ResultRow = memo(function ResultRow({
  r,
  also,
  own,
  index,
  active,
  terms,
  onPick,
  onOpenIn,
  onPoint,
  keyed,
}: {
  r: SearchResult;
  /** the other translations that have this verse (one row for all), named, each with its hit */
  also: { abbr: string; hit: SearchResult }[];
  /** this row's own translation, named when it isn't the main one alone; `other`: not the main one */
  own: { abbr: string; hit: SearchResult; other: boolean } | null;
  index: number;
  active: boolean;
  terms: string[];
  onPick: (r: SearchResult) => void;
  /** open the place in that translation (it leads) — F1114-17 */
  onOpenIn: (r: SearchResult) => void;
  onPoint: (index: number) => void;
  /** the highlight was moved by the keys (not the pointer): the row comes into sight */
  keyed: MutableRefObject<boolean>;
}) {
  const named = (abbr: string, hit: SearchResult) => (
    <span
      key={hit.translationId}
      className="vo-tr-link"
      role="button"
      tabIndex={-1}
      title={tr('Відкрити в перекладі {abbr} (Ctrl+Enter — і на екран)', { abbr })}
      aria-label={tr('Відкрити в перекладі {abbr}', { abbr })}
      onClick={(e) => {
        e.stopPropagation();
        onOpenIn(hit);
      }}
      onKeyDown={(e) => {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        e.preventDefault();
        e.stopPropagation();
        onOpenIn(hit);
      }}
    >
      {abbr}
    </span>
  );
  // ↓ / ↑ past the rows in sight: the list follows (F1205-10: «стрілками прогорнути вниз… не відповідає»);
  // a row under the pointer is in sight already
  const rowRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (active && keyed.current) rowRef.current?.scrollIntoView({ block: 'nearest' });
  }, [active, keyed]);
  return (
    <Box
      ref={rowRef}
      onClick={() => onPick(r)}
      onMouseMove={() => {
        if (!active && !isScrolling()) onPoint(index);
      }}
      style={{
        cursor: 'pointer',
        borderRadius: 6,
        padding: '6px 8px',
        background: active ? 'var(--mantine-color-brand-light)' : undefined,
      }}
    >
      <Text size="xs" c="dimmed">
        {r.closeness && <Closeness level={r.closeness} />}
        {r.longName || r.shortName} {r.chapter}:{r.verse}
        {own && (
          <>
            {' · '}
            {own.other ? named(own.abbr, own.hit) : own.abbr}
          </>
        )}
        {also.length > 0 && (
          <>
            {' · '}
            {tr('також:')}{' '}
            {also.map((a, i) => (
              <span key={a.hit.translationId}>
                {i > 0 && ', '}
                {named(a.abbr, a.hit)}
              </span>
            ))}
          </>
        )}
      </Text>
      <Text size="sm" lineClamp={1}>
        {highlightTerms(r.text, terms)}
      </Text>
    </Box>
  );
});
