import { describe, expect, it } from 'vitest';

import { CLOUDFLARE_REDIRECTS } from '../src/lib/canonical-redirects';

// First-match-wins resolver for the static-assets `_redirects` syntax used here (:name and trailing /*).
function resolve(pathname: string): string | null {
  for (const line of CLOUDFLARE_REDIRECTS.split('\n').filter(Boolean)) {
    const [from, to, status] = line.split(' ');
    const names: string[] = [];
    const pattern = from
      .replace(/:(\w+)/g, (_, name) => (names.push(name), '([^/]+)'))
      .replace('*', '(.*)');
    const match = new RegExp(`^${pattern}$`).exec(pathname);
    if (!match) continue;
    expect(status).toBe('308');
    const values = [...names, 'splat'];
    return to.replace(/:(\w+)/g, (_, name) => match[values.indexOf(name) + 1]);
  }
  return null;
}

describe('cloudflare canonical redirects', () => {
  it.each([
    ['/sitemap.xml', '/sitemap-index.xml'],
    ['/sitemap.xml/', '/sitemap-index.xml'],
    ['/snippet', '/writing'],
    ['/snippet/', '/writing'],
    ['/snippet/x', '/writing/x'],
    ['/snippet/x/', '/writing/x'],
    ['/opensource', '/sponsor'],
    ['/opensource/', '/sponsor'],
    ['/writing/vim-motions/', '/writing/vim-motions'],
    ['/about/', '/about'],
  ])('%s -> %s in one hop', (from, to) => {
    expect(resolve(from)).toBe(to);
  });

  it.each(['/', '/writing', '/writing/vim-motions', '/sitemap-index.xml'])(
    'leaves %s alone',
    (path) => {
      expect(resolve(path)).toBeNull();
    },
  );
});
