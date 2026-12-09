import { describe, expect, it } from 'vitest';
import { releaseNotes } from './updates';

describe('a release page’s points (1.27.0-beta.4, F1205-04)', () => {
  it('takes the bullets under «Що нового» and «What’s new», nothing else', () => {
    const body = [
      '**1.27.0-beta.1 — Виправлення**',
      '',
      '#### Що нового',
      '',
      '- Приспів більше не дрібніший.',
      '- Переклади за назвою.',
      '',
      "#### What's new",
      '',
      '- The chorus is no longer smaller.',
      '* Translations by name.',
      '',
      'Бета-версія: застосунок пропонує її лише на каналі «Бета».',
      '',
      '### Завантажте для своєї системи',
      '- not a point',
    ].join('\r\n');
    expect(releaseNotes(body)).toEqual({
      uk: ['Приспів більше не дрібніший.', 'Переклади за назвою.'],
      en: ['The chorus is no longer smaller.', 'Translations by name.'],
    });
    expect(
      releaseNotes(
        [
          '#### Що нового',
          '- Перший пункт,',
          '  що йде далі.',
          '  - і вкладений.',
          '- Другий.',
        ].join('\n'),
      ).uk,
    ).toEqual(['Перший пункт, що йде далі. — і вкладений.', 'Другий.']);
    expect(releaseNotes(undefined)).toEqual({ uk: [], en: [] });
    expect(releaseNotes('just words')).toEqual({ uk: [], en: [] });
  });
});
