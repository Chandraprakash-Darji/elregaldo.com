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
