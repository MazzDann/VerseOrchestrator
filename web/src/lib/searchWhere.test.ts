import { describe, expect, it } from 'vitest';
import { booksOf, wherePrefix } from './searchWhere';

describe('wherePrefix', () => {
  it('a scope at the query’s start, the words after it', () => {
    expect(wherePrefix('нз: любов')).toEqual({ where: 'nt', rest: 'любов' });
    expect(wherePrefix('СЗ:світло')).toEqual({ where: 'ot', rest: 'світло' });
    expect(wherePrefix('єв: ~ прощення')).toEqual({ where: 'gospels', rest: '~ прощення' });
    expect(wherePrefix('NT: love')).toEqual({ where: 'nt', rest: 'love' });
  });

  it('references and plain words are no prefix', () => {
    expect(wherePrefix('Ів 3:16')).toBeNull();
    expect(wherePrefix('3:16')).toBeNull();
    expect(wherePrefix('любов')).toBeNull();
    expect(wherePrefix('бут: 1')).toBeNull();
  });
});

describe('booksOf', () => {
  it('ranges of MyBible book numbers', () => {
    expect(booksOf('nt', null, [])).toEqual([[470, 999]]);
    expect(booksOf('book', 500, [])).toEqual([[500, 500]]);
    expect(booksOf('book', null, [])).toEqual([]);
    expect(booksOf('chosen', null, [10, 20])).toEqual([
      [10, 10],
      [20, 20],
    ]);
  });
});
