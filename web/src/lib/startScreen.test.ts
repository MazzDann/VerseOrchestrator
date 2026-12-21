import { describe, expect, it } from 'vitest';
import { firstAfterStart, KEY_STARTED_BOOT } from './startScreen';

function store(): Pick<Storage, 'getItem' | 'setItem'> & { data: Map<string, string> } {
  const data = new Map<string, string>();
  return {
    data,
    getItem: (k) => data.get(k) ?? null,
    setItem: (k, v) => void data.set(k, v),
  };
}

describe('firstAfterStart', () => {
  it('a server start counts once: a reload or a second window in the same run does not', () => {
    const local = store();
    expect(firstAfterStart('a1', local, store())).toBe(true);
    expect(firstAfterStart('a1', local, store())).toBe(false);
    expect(local.data.get(KEY_STARTED_BOOT)).toBe('a1');
    // the app started again
    expect(firstAfterStart('b2', local, store())).toBe(true);
  });

  it('a tab that led already is no start, even under a new boot (a restart mid-show reloads it)', () => {
    const local = store();
    const tab = store();
    expect(firstAfterStart('a1', local, tab)).toBe(true);
    expect(firstAfterStart('b2', local, tab)).toBe(false);
    expect(local.data.get(KEY_STARTED_BOOT)).toBe('b2');
  });

  it('without a server, a tab counts once', () => {
    const session = store();
    expect(firstAfterStart(null, store(), session)).toBe(true);
    expect(firstAfterStart(null, store(), session)).toBe(false);
  });

  it('a storage that throws keeps what is on screen', () => {
    const broken = {
      getItem: () => {
        throw new Error('denied');
      },
      setItem: () => {},
    };
    expect(firstAfterStart('a1', broken, broken)).toBe(false);
  });
});
