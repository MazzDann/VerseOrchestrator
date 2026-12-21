import { describe, expect, it } from 'vitest';
import { booksOf, lookedIn, scopedQuery, useSearchWhere, wherePrefix } from './searchWhere';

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

describe('scopedQuery (the review of 1.28.0-beta.3)', () => {
  it('strips the prefix and narrows to its books', () => {
    useSearchWhere.setState({ where: 'all', chosen: [] });
    expect(scopedQuery('нз: любов', 500)).toEqual({ rest: 'любов', books: [[470, 999]] });
  });
  it('uses the kept choice without a prefix; «Ця книга» with no book is the whole Bible', () => {
    useSearchWhere.setState({ where: 'book', chosen: [] });
    expect(scopedQuery('любов', 500)).toEqual({ rest: 'любов', books: [[500, 500]] });
    expect(scopedQuery('любов', null).books).toEqual([]);
    expect(lookedIn('book', null)).toBe('all');
  });
});
