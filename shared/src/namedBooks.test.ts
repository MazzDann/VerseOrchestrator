import { describe, expect, it } from 'vitest';
import { namedBooks } from './reference';

describe('namedBooks (1.28.0-beta.4, F1221-03)', () => {
  it('a name and «!» / «~»: by meaning; «:» — the words', () => {
    expect(namedBooks('1ів! Останній час')).toEqual({
      names: ['1ів'],
      tokens: ['1 ів'],
      meaning: true,
      rest: 'Останній час',
    });
    expect(namedBooks('1 Ів ~ останній час')).toMatchObject({ tokens: ['1 ів'], meaning: true });
    expect(namedBooks('Рим: любов')).toMatchObject({
      names: ['Рим'],
      meaning: false,
      rest: 'любов',
    });
  });
  it('a few books with commas', () => {
    expect(namedBooks('Ів, 1Ів! світло')).toMatchObject({ tokens: ['ів', '1 ів'], rest: 'світло' });
  });
  it('not a reference, not a bare sign, not two words, not one letter', () => {
    for (const q of ['Ів 3:16', '~ любов', 'Слава Богу! Амінь', 'Я! світло', 'Рим:'])
      expect(namedBooks(q)).toBeNull();
  });
});
