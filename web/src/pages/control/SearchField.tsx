import { type MutableRefObject } from 'react';
import { ActionIcon, Badge, TextInput, Tooltip } from '@mantine/core';
import { IconSearch, IconX } from '@tabler/icons-react';
import { formatCombo } from '../../hotkeys';
import { byMeaning, searchEnter } from '../../lib/quickRef';
import { useSettings } from '../../settingsStore';
import { tr, useLang } from '../../i18n';
import { lookedIn, useSearchWhere, whereShort } from '../../lib/searchWhere';
import { useStore } from '../../store';

/**
 * The one search field (1.8.12-beta.4): references go, words show results under it. Its own
 * component since 1.8.12-beta.9 (A1007-01 — the author's ask): the settings put it in the header
 * (before or after the modes, or in the middle) or above the verses in «Біблія».
 */
export function SearchField({
  fieldRef,
  value,
  setValue,
  goTo,
  clearSearch,
  keysRef,
  focusKey,
  width,
  hidden,
}: {
  fieldRef: MutableRefObject<HTMLInputElement | null>;
  value: string;
  setValue: (value: string) => void;
  /** `show`: and put the place gone to on screen (⌘↩ / Ctrl+Enter) */
  goTo: (q: string, opts?: { show?: boolean }) => Promise<void>;
  clearSearch: () => void;
  /** the results panel's keys (↑ ↓ Enter Esc) — the field hands them over first */
  keysRef: MutableRefObject<((e: React.KeyboardEvent) => boolean) | null>;
  /** the key that puts the cursor here (`keymap.searchFocus`), shown in the placeholder */
  focusKey: string;
  width: number | string;
  hidden?: boolean;
}) {
  useLang();
  // a narrowed search said in the field itself (1.28.0-beta.3, F1221-02): «НЗ ×» — × looks in the whole Bible again
  const where = useSearchWhere((s) => s.where);
  const chosen = useSearchWhere((s) => s.chosen.length);
  const book = useStore((s) => s.bookNumber);
  // «Ця книга» with no book open searches the whole Bible — the chip says nothing then
  const narrowed = whereShort(lookedIn(where, book), chosen);
  /**
   * The field's keys: the results panel's first (↑ ↓ Enter Esc); Enter else goes (a reference,
   * numbers in the open book, the first hit); Esc clears; in an EMPTY field the arrows and
   * PageUp / PageDown keep stepping the show — the field lets go and hands the key on.
   */
  const onKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    // Shift+Enter: the same words by meaning — the field shows «~ …», the results follow
    // (1.23.0-beta.2, F1114-11: «~» is hard to reach on a Ukrainian layout)
    const meaning = byMeaning(e, value);
    if (meaning) {
      e.preventDefault();
      e.stopPropagation();
      setValue(meaning);
      return;
    }
    // the field owns Enter (Mac check of 1.9.0): ⌘↩ also reached the page's «На екран», which put
    // the old selection on screen — with ⌘ / Ctrl it now goes and shows the place gone to
    const enter = searchEnter(e, useSettings.getState().keymap.project);
    if (enter) e.stopPropagation();
    if (keysRef.current?.(e)) return;
    const field = e.currentTarget;
    if (enter) {
      e.preventDefault();
      void goTo(value, enter);
    } else if (e.key === 'Escape' && value) {
      e.preventDefault();
      e.stopPropagation();
      clearSearch();
    } else if (
      value === '' &&
      !e.ctrlKey &&
      !e.altKey &&
      !e.metaKey &&
      ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'PageUp', 'PageDown'].includes(e.key)
    ) {
      e.preventDefault();
      field.blur();
      document.body.dispatchEvent(
        new KeyboardEvent('keydown', {
          key: e.key,
          code: e.code,
          // Shift+PageDown: the running order's next item (1.8.12-beta.6)
          shiftKey: e.shiftKey,
          bubbles: true,
          cancelable: true,
        }),
      );
    }
  };
  return (
    <TextInput
      ref={fieldRef}
      size="sm"
      w={width}
      display={hidden ? 'none' : undefined}
      placeholder={
        focusKey
          ? tr('Пошук: Ів 3:16, любов ({key})', { key: formatCombo(focusKey) })
          : tr('Пошук: Ів 3:16, любов')
      }
      value={value}
      onChange={(e) => setValue(e.currentTarget.value)}
      onKeyDown={onKey}
      leftSection={<IconSearch size={14} />}
      rightSectionWidth={narrowed ? 96 : undefined}
      rightSectionPointerEvents="all"
      rightSection={
        narrowed ? (
          <Badge
            size="sm"
            variant="light"
            mr={4}
            data-search-where
            rightSection={
              <Tooltip label={tr('Шукати в усій Біблії')} withinPortal>
                <ActionIcon
                  size="xs"
                  variant="transparent"
                  color="gray"
                  aria-label={tr('Шукати в усій Біблії')}
                  onClick={() => useSearchWhere.getState().setWhere('all')}
                >
                  <IconX size={12} />
                </ActionIcon>
              </Tooltip>
            }
          >
            {tr(narrowed)}
          </Badge>
        ) : undefined
      }
      aria-label={tr('Пошук або посилання')}
    />
  );
}
