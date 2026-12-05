import { useSettings } from '../settingsStore';
import { usePlaylist, type SeqItem } from '../playlistStore';
import { useStore } from '../store';

/**
 * A translation's id is the library's: a library built anew — another pack copied in, «Пересканувати»
 * with modules added — numbers them anew (users' F1205-09: «вибраний переклад змінився»; UKRK was 24,
 * then 62). The control window keeps the names it saw for each id (`translationNames`) and, when an id now
 * names another translation, moves everything that points at it — the translations chosen, the running
 * order and its saved programmes, «Історія», «Збережене» — to that translation's new id.
 */

/** old id → the new id of the same short name, or null when the library no longer has it. */
export function idRemap(
  names: Readonly<Record<string, string>>,
  list: readonly { id: number; abbr: string }[],
): Map<number, number | null> {
  const byId = new Map(list.map((t) => [t.id, t.abbr]));
  const byName = new Map(list.map((t) => [t.abbr, t.id]));
  const out = new Map<number, number | null>();
  for (const [id, abbr] of Object.entries(names)) {
    const n = Number(id);
    if (byId.get(n) === abbr) continue;
    out.set(n, byName.get(abbr) ?? null);
  }
  return out;
}

const moveIds = (ids: number[], remap: Map<number, number | null>): number[] => {
  const out: number[] = [];
  for (const id of ids) {
    const to = remap.has(id) ? remap.get(id) : id;
    if (to != null && !out.includes(to)) out.push(to);
  }
  return out;
};

const moveItems = (items: SeqItem[], remap: Map<number, number | null>): SeqItem[] =>
  items.map((it) =>
    it.kind === 'passage' && it.translationIds.some((id) => remap.has(id))
      ? { ...it, translationIds: moveIds(it.translationIds, remap) }
      : it,
  );

/**
 * The translations the library has now: what points at an id renumbered follows it (once per change), and
 * the names are kept for next time. Returns how many ids moved.
 */
export function followRenumbering(list: readonly { id: number; abbr: string }[]): number {
  if (!list.length) return 0;
  const settings = useSettings.getState();
  const remap = idRemap(settings.translationNames, list);
  const moved = [...remap.values()].filter((v) => v != null).length;
  if (remap.size) {
    const sel = useStore.getState().selectedTranslationIds;
    if (sel.some((id) => remap.has(id)))
      useStore.setState({ selectedTranslationIds: moveIds(sel, remap) });
    const p = usePlaylist.getState();
    usePlaylist.setState({
      items: moveItems(p.items, remap),
      saved: p.saved.map((s) => ({ ...s, items: moveItems(s.items, remap) })),
    });
    const refs = <T extends { translationId: number }>(xs: T[]): T[] =>
      xs.flatMap((x) => {
        if (!remap.has(x.translationId)) return [x];
        const to = remap.get(x.translationId);
        return to == null ? [] : [{ ...x, translationId: to }];
      });
    useSettings.setState({ history: refs(settings.history), bookmarks: refs(settings.bookmarks) });
  }
  const names = Object.fromEntries(list.map((t) => [String(t.id), t.abbr]));
  if (JSON.stringify(names) !== JSON.stringify(settings.translationNames))
    useSettings.setState({ translationNames: names });
  return moved;
}
