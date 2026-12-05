import { describe, expect, it } from 'vitest';
import { idRemap } from './translationIds';

describe('a library numbered anew (1.27.0-beta.1, F1205-09)', () => {
  it('maps an old id to the new id of the same name', () => {
    const now = [
      { id: 62, abbr: 'UKRK' },
      { id: 24, abbr: 'NIV' },
      { id: 3, abbr: 'KJV' },
    ];
    // GONE isn't in this library: left as it is; NIV's id was KJV1611's
    const m = idRemap({ '24': 'UKRK', '3': 'KJV', '7': 'GONE', '62': 'KJV1611' }, now);
    expect([...m]).toEqual([
      [24, 62],
      [62, null],
    ]);
    expect(idRemap({}, now).size).toBe(0);
  });
});
