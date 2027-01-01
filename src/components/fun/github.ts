import type {
  Contribution,
  ownPrs,
  PrType,
} from '../../constant/contributions';

const gh = (path: string) =>
  fetch(`https://api.github.com${path}`, {
    headers: { accept: 'application/vnd.github+json' },
    signal: AbortSignal.timeout(5000),
  });

export type SearchedPr = {
  number: number;
  title: string;
  repository_url: string;
  closed_at: string;
};
/** Whether someone else's PR names me, or only closes my issue. */
type ReportLabel = 'credited' | 'reported';
export type ContributionRow = {
  repo: string;
  /** 0 for a repo listed only for a PR that fixes what I reported. */
  merged: number;
  /** Set when `merged` is 0: how many PRs fix what I reported, and "reported" when one of them does not name me. */
  reports?: number;
  label?: ReportLabel;
  title: string;
  /** My pull requests and issues in the repo, or the PR that fixes what I reported. */
  url: string;
};

/** "fix(restore): keep rows (#12)" reads as "keep rows". */
const plainTitle = (title: string) =>
  title.replace(/^[a-z]+(\([^)]*\))?!?: /, '').replace(/ \(#\d+\)$/, '');

export type PullRequestRow = {
  repo: string;
  number: number;
  title: string;
  type: PrType;
  url: string;
  /** YYYY-MM-DD */
  mergedAt: string;
  /** Set when someone else wrote it from my report. */
  label?: ReportLabel;
};

/** From the commit prefix. A title without one is a fix, unless the repo's entry says it makes something faster. */
function prType(pr: SearchedPr, repo?: Contribution): PrType {
  if (pr.title.startsWith('perf') || repo?.performance?.includes(pr.number))
    return 'performance';
  if (pr.title.startsWith('feat')) return 'feature';
  return /^(?!fix)[a-z]+(\([^)]*\))?!?: /.test(pr.title) ? 'other' : 'fix';
}

/** Every merged PR in the listed repos, the ones from my reports and the picked ones of my own, newest first. */
export function pullRequestRows(
  list: Contribution[],
  prs: SearchedPr[],
  own: typeof ownPrs,
): PullRequestRow[] {
  const url = (repo: string, number: number) =>
    `https://github.com/${repo}/pull/${number}`;
  return [
    ...prs.map((pr) => {
      const repo = pr.repository_url.split('/repos/')[1];
      return {
        repo,
        number: pr.number,
        title: plainTitle(pr.title),
        type: prType(
          pr,
          list.find((c) => c.repo === repo),
        ),
        url: url(repo, pr.number),
        mergedAt: pr.closed_at.slice(0, 10),
      };
    }),
    ...list.flatMap(({ repo, credited = [] }) =>
      credited.map((pr) => ({
        label: 'credited' as const,
        ...pr,
        repo,
        number: Number(pr.url.split('/').pop()),
      })),
    ),
    ...own.map((pr) => ({ ...pr, url: url(pr.repo, pr.number) })),
  ].toSorted((a, b) => b.mergedAt.localeCompare(a.mergedAt));
}

/** One row per listed repo that has a merged PR, most merged first, then those with only my reports. */
export function contributionRows(
  list: Contribution[],
  prs: SearchedPr[],
): ContributionRow[] {
  return list
    .flatMap(({ repo, highlight, credited }) => {
      const merged = prs
        .filter((pr) =>
          pr.repository_url
            .toLowerCase()
            .endsWith(`/repos/${repo}`.toLowerCase()),
        )
        .toSorted((a, b) => b.closed_at.localeCompare(a.closed_at));
      const shown = merged.find((pr) => pr.number === highlight) ?? merged[0];
      if (!shown)
        return (credited ?? []).slice(0, 1).map(({ title, url }) => ({
          repo,
          merged: 0,
          reports: credited!.length,
          label: credited!.some((pr) => pr.label)
            ? ('reported' as const)
            : ('credited' as const),
          title,
          url,
        }));
      const title = plainTitle(shown.title);
      // GitHub's issues page lists pull requests too when the search has no `is:`.
      const url = `https://github.com/${repo}/issues?q=author%3AChandraprakash-Darji`;
      return [{ repo, merged: merged.length, title, url }];
    })
    .toSorted((a, b) => b.merged - a.merged);
}

/** Merged PRs in the listed repos, read once per build. Empty when GitHub does not answer. */
export async function loadMergedPrs(
  list: Contribution[],
): Promise<SearchedPr[]> {
  const q = [
    'is:pr is:merged author:Chandraprakash-Darji',
    ...list.map((c) => `repo:${c.repo}`),
  ].join(' ');
  try {
    const res = await gh(
      `/search/issues?per_page=100&q=${encodeURIComponent(q)}`,
    );
    if (res.ok) return (await res.json()).items;
    console.warn(`open source section left out: GitHub said ${res.status}`);
  } catch (error) {
    console.warn('open source section left out:', error);
  }
  return [];
}

type Repo = { stars: number };
const stars = new Map<string, Promise<Repo | null>>();
export function repoStars(url?: string): Promise<Repo | null> {
  const name = url?.match(/github\.com\/([^/]+\/[^/#?]+)/)?.[1];
  if (!name) return Promise.resolve(null);
  if (!stars.has(name)) stars.set(name, loadStars(name));
  return stars.get(name)!;
}

async function loadStars(name: string): Promise<Repo | null> {
  try {
    const res = await gh(`/repos/${name}`);
    return res.ok ? { stars: (await res.json()).stargazers_count } : null;
  } catch {
    return null;
  }
}

export async function npmDownloads(pkg?: string): Promise<number | null> {
  if (!pkg) return null;
  try {
    const res = await fetch(
      `https://api.npmjs.org/downloads/point/last-month/${pkg}`,
    );
    return res.ok ? (await res.json()).downloads : null;
  } catch {
    return null;
  }
}
