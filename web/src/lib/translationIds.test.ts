import { describe, expect, it } from 'vitest';
import { idRemap } from './translationIds';

describe('a library numbered anew (1.27.0-beta.1, F1205-09)', () => {
  it('maps an old id to the new id of the same name', () => {
    const now = [
      { id: 62, abbr: 'UKRK' },
      { id: 24, abbr: 'NIV' },
      { id: 3, abbr: 'KJV' },
    ];
    const m = idRemap({ '24': 'UKRK', '3': 'KJV', '7': 'GONE' }, now);
    expect([...m]).toEqual([
      [7, null],
      [24, 62],
    ]);
    expect(idRemap({}, now).size).toBe(0);
  });
});
