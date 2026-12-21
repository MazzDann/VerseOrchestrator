import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { N_ } from '../i18n';

/**
 * «Де шукати» (1.27.0-beta.3, F1205-14; kept since 1.28.0-beta.3, F1221-02: «зробити щоб пошук був лише по цій книзі?
 * Або тільки нз/сз» — it was there, unfound, and it went back to the whole Bible with every search). The choice now
 * stays while the app runs (sessionStorage: a reload keeps it, the next start is the whole Bible again) and the
 * header's field shows it (SearchField's chip), so a narrowed search is never unnoticed. A prefix in the query —
 * «нз: любов», «сз:», «єв:» (or «nt:», «ot:», «gos:») — narrows that one query.
 */
export type Where = 'all' | 'ot' | 'nt' | 'gospels' | 'book' | 'chosen';

export const WHERE: { id: Where; label: string }[] = [
  { id: 'all', label: N_('Уся Біблія') },
  { id: 'ot', label: N_('Старий Заповіт') },
  { id: 'nt', label: N_('Новий Заповіт') },
  { id: 'gospels', label: N_('Євангелія') },
  { id: 'book', label: N_('Ця книга') },
  { id: 'chosen', label: N_('Вибрані книги…') },
];

/** MyBible's book numbers: the Old Testament (with its other books) below 470, Matthew…John 470–500. */
export function booksOf(where: Where, book: number | null, chosen: number[]): [number, number][] {
  if (where === 'ot') return [[1, 469]];
  if (where === 'nt') return [[470, 999]];
  if (where === 'gospels') return [[470, 500]];
  if (where === 'book') return book != null ? [[book, book]] : [];
  if (where === 'chosen') return chosen.map((n) => [n, n]);
  return [];
}

const PREFIX: Record<string, Where> = {
  нз: 'nt', // i18n-ignore: the query's own prefix
  сз: 'ot', // i18n-ignore: the query's own prefix
  єв: 'gospels', // i18n-ignore: the query's own prefix
  nt: 'nt',
  ot: 'ot',
  gos: 'gospels',
};

/**
 * A scope typed at the query's start: «нз: любов» → { where: 'nt', rest: 'любов' }. Letters and a colon — never a
 * reference (those have a number before the colon). Null when there is none.
 */
export function wherePrefix(q: string): { where: Where; rest: string } | null {
  const m = /^\s*([^\s\d:]{2,3}):\s*(.*)$/su.exec(q);
  const where = m ? PREFIX[m[1].toLowerCase()] : undefined;
  return where && m ? { where, rest: m[2] } : null;
}

interface WhereState {
  where: Where;
  chosen: number[];
  setWhere: (where: Where) => void;
  setChosen: (chosen: number[]) => void;
}

export const useSearchWhere = create<WhereState>()(
  persist(
    (set) => ({
      where: 'all',
      chosen: [],
      setWhere: (where) => set({ where }),
      setChosen: (chosen) => set({ chosen }),
    }),
    {
      name: 'vo:searchWhere',
      storage: createJSONStorage(() => sessionStorage),
      merge: (persisted, current) => {
        const p = (persisted ?? {}) as Partial<WhereState>;
        return {
          ...current,
          where: WHERE.some((w) => w.id === p.where) ? p.where! : 'all',
          chosen: Array.isArray(p.chosen) ? p.chosen.filter((n) => Number.isInteger(n)) : [],
        };
      },
    },
  ),
);

/** Where a query is looked for: its prefix first; «Ця книга» with no book open is the whole Bible (the choice stays). */
export function lookedIn(where: Where, book: number | null, typed?: Where): Where {
  return typed ?? (where === 'book' && book == null ? 'all' : where);
}

/**
 * The query without its prefix and the books it is looked for in — the results panel and the field's Enter share it
 * (the review of 1.28.0-beta.3: Enter searched «нз: любов» as those very words, in the whole Bible).
 */
export function scopedQuery(
  q: string,
  book: number | null,
): { rest: string; books: [number, number][] } {
  const prefix = wherePrefix(q);
  const { where, chosen } = useSearchWhere.getState();
  return {
    rest: prefix ? prefix.rest : q,
    books: booksOf(lookedIn(where, book, prefix?.where), book, chosen),
  };
}

/** The short name the header's chip shows for a narrowed search ('' = the whole Bible). */
export function whereShort(where: Where, chosen: number): string {
  if (where === 'ot') return N_('СЗ');
  if (where === 'nt') return N_('НЗ');
  if (where === 'gospels') return N_('Євангелія');
  if (where === 'book') return N_('Ця книга');
  if (where === 'chosen') return chosen ? N_('Вибрані книги') : '';
  return '';
}
