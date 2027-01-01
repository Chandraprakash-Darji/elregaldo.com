import type { Contribution } from '../../constant/contributions';

// Latest public push on GitHub, read once per build. Push events carry only the head sha, so one more call reads its message.
type PushEvent = {
  type: string;
  repo: { name: string };
  created_at: string;
  payload: { head?: string };
};
const gh = (path: string) =>
  fetch(`https://api.github.com${path}`, {
    headers: { accept: 'application/vnd.github+json' },
    signal: AbortSignal.timeout(5000),
  });

export type Shipped = {
  repo: string;
  message: string;
  url: string;
  at: string;
};

async function load(): Promise<Shipped | null> {
  try {
    const res = await gh(
      '/users/Chandraprakash-Darji/events/public?per_page=30',
    );
    const events: PushEvent[] = res.ok ? await res.json() : [];
    const push = events.find((e) => e.type === 'PushEvent' && e.payload.head);
    const commit =
      push &&
      (await gh(`/repos/${push.repo.name}/commits/${push.payload.head}`));
    if (push && commit?.ok) {
      const { commit: c, html_url } = await commit.json();
      return {
        repo: push.repo.name.split('/')[1],
        message: c.message.split('\n')[0].slice(0, 60),
        url: html_url,
        at: push.created_at,
      };
    }
  } catch {}
  return null;
}

export const lastShipped = load;

export type SearchedPr = {
  number: number;
  title: string;
  repository_url: string;
  closed_at: string;
};
export type ContributionRow = {
  repo: string;
  /** 0 for a repo listed only for a PR that credits me. */
  merged: number;
  title: string;
  /** My pull requests and issues in the repo, or the PR that credits me. */
  url: string;
};

/** One row per listed repo that has a merged PR, most merged first, then those that only credit me. */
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
      if (!shown) return credited ? [{ repo, merged: 0, ...credited }] : [];
      // "fix(restore): keep rows" reads as "keep rows".
      const title = shown.title.replace(/^[a-z]+(\([^)]*\))?!?: /, '');
      // GitHub's issues page lists pull requests too when the search has no `is:`.
      const url = `https://github.com/${repo}/issues?q=author%3AChandraprakash-Darji`;
      return [{ repo, merged: merged.length, title, url }];
    })
    .toSorted((a, b) => b.merged - a.merged);
}

/** Merged PRs in the listed repos, read once per build. Empty when GitHub does not answer. */
export async function loadContributions(
  list: Contribution[],
): Promise<ContributionRow[]> {
  const q = [
    'is:pr is:merged author:Chandraprakash-Darji',
    ...list.map((c) => `repo:${c.repo}`),
  ].join(' ');
  try {
    const res = await gh(
      `/search/issues?per_page=100&q=${encodeURIComponent(q)}`,
    );
    if (res.ok) return contributionRows(list, (await res.json()).items);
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
