import { expect, test } from 'vitest';
import {
  contributionRows,
  pullRequestRows,
  type SearchedPr,
} from '../src/components/fun/github';

const pr = (repo: string, number: number, title: string): SearchedPr => ({
  number,
  title,
  repository_url: `https://api.github.com/repos/${repo}`,
  closed_at: `2026-12-0${number}T00:00:00Z`,
});

test('lists repos with merged PRs, most merged first, without the commit prefix', () => {
  const rows = contributionRows(
    [{ repo: 'a/one' }, { repo: 'b/none' }, { repo: 'C/two', highlight: 1 }],
    [
      pr('a/one', 3, 'fix(db): keep rows'),
      pr('c/two', 1, 'Command bar: paste'),
      pr('c/two', 2, 'newer'),
    ],
  );
  expect(rows).toEqual([
    {
      repo: 'C/two',
      merged: 2,
      title: 'Command bar: paste',
      url: 'https://github.com/C/two/issues?q=author%3AChandraprakash-Darji',
    },
    {
      repo: 'a/one',
      merged: 1,
      title: 'keep rows',
      url: 'https://github.com/a/one/issues?q=author%3AChandraprakash-Darji',
    },
  ]);
});

test('lists a repo that only credits me last, until I have a merged PR there', () => {
  const credited = {
    title: 'reported it',
    url: 'https://github.com/d/hex/pull/5',
    type: 'performance' as const,
    mergedAt: '2026-12-04',
  };
  const list = [{ repo: 'd/hex', credited: [credited] }, { repo: 'a/one' }];
  const one = pr('a/one', 1, 'mine');
  expect(contributionRows(list, [one])[1]).toEqual({
    repo: 'd/hex',
    merged: 0,
    reports: 1,
    label: 'credited',
    title: credited.title,
    url: credited.url,
  });
  const reported = { ...credited, label: 'reported' as const };
  expect(
    contributionRows(
      [{ repo: 'd/hex', credited: [credited, reported] }],
      [],
    )[0],
  ).toMatchObject({ reports: 2, label: 'reported' });
  const rows = contributionRows(list, [one, pr('d/hex', 2, 'mine too')]);
  expect(rows.find((r) => r.repo === 'd/hex')).toMatchObject({
    merged: 1,
    title: 'mine too',
  });
});

test('shows the newest PR when the highlighted one is not merged', () => {
  const rows = contributionRows(
    [{ repo: 'a/one', highlight: 9 }],
    [pr('a/one', 1, 'old'), pr('a/one', 2, 'new')],
  );
  expect(rows[0].title).toBe('new');
});

test('lists single pull requests newest first, with their type, credited and own ones', () => {
  const rows = pullRequestRows(
    [
      { repo: 'a/one', performance: [3] },
      {
        repo: 'd/hex',
        credited: [
          {
            title: 'reported it',
            url: 'https://github.com/d/hex/pull/50',
            type: 'performance',
            mergedAt: '2026-12-04',
          },
          {
            title: 'reported this too',
            url: 'https://github.com/d/hex/pull/51',
            type: 'fix',
            mergedAt: '2026-12-03',
            label: 'reported',
          },
        ],
      },
    ],
    [
      pr('a/one', 1, 'feat: add it'),
      pr('a/one', 2, 'fix(db): keep rows (#12)'),
      pr('a/one', 3, 'Paste without a freeze'),
      pr('b/two', 5, 'perf(x): skip it'),
      pr('b/two', 6, 'docs(x): say it'),
    ],
    [
      {
        repo: 'me/own',
        number: 7,
        title: 'faster',
        type: 'performance',
        mergedAt: '2026-12-09',
      },
    ],
  );
  expect(rows.map((r) => [r.url, r.title, r.type, r.label])).toEqual([
    ['https://github.com/me/own/pull/7', 'faster', 'performance', undefined],
    ['https://github.com/b/two/pull/6', 'say it', 'other', undefined],
    ['https://github.com/b/two/pull/5', 'skip it', 'performance', undefined],
    [
      'https://github.com/d/hex/pull/50',
      'reported it',
      'performance',
      'credited',
    ],
    [
      'https://github.com/a/one/pull/3',
      'Paste without a freeze',
      'performance',
      undefined,
    ],
    [
      'https://github.com/d/hex/pull/51',
      'reported this too',
      'fix',
      'reported',
    ],
    ['https://github.com/a/one/pull/2', 'keep rows', 'fix', undefined],
    ['https://github.com/a/one/pull/1', 'add it', 'feature', undefined],
  ]);
});
