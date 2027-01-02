import type { AstroIntegration } from 'astro';
import fs from 'node:fs';
import path from 'node:path';

const HOMEPAGE_LOC = '<loc>https://www.elregaldo.com</loc>';
const HOMEPAGE_CANONICAL_LOC = '<loc>https://www.elregaldo.com/</loc>';

// @astrojs/sitemap removes the homepage slash when trailingSlash is "never".
// The canonical tag keeps it, so put that slash back after the sitemap is written.
function restoreHomepageSlash(file: string): void {
  if (!fs.existsSync(file)) return;
  const text = fs.readFileSync(file, 'utf8');
  const next = text.replaceAll(HOMEPAGE_LOC, HOMEPAGE_CANONICAL_LOC);
  if (next !== text) fs.writeFileSync(file, next);
}

// Cloudflare static-assets `_redirects`, first match wins. Slash variants come first so each URL
// reaches its final path in one hop. The legacy host (apex -> www) is a zone Redirect Rule in the
// dashboard (see README), and the last rule drops any other trailing slash.
export const CLOUDFLARE_REDIRECTS = [
  '/sitemap.xml /sitemap-index.xml 308',
  '/sitemap.xml/ /sitemap-index.xml 308',
  '/snippet /writing 308',
  '/snippet/ /writing 308',
  '/snippet/:slug /writing/:slug 308',
  '/snippet/:slug/ /writing/:slug 308',
  '/opensource /sponsor 308',
  '/opensource/ /sponsor 308',
  '/projects/uptime-kit /projects/wakebird 308',
  '/projects/uptime-kit/ /projects/wakebird 308',
  '/projects/uptime-kit.mp4 /projects/wakebird.mp4 308',
  '/projects/uptime-kit/* /projects/wakebird/:splat 308',
  '/*/ /:splat 308',
  '',
].join('\n');

export function canonicalRedirectsIntegration(): AstroIntegration {
  return {
    name: 'canonical-redirects',
    hooks: {
      'astro:build:done': () => {
        const clientDir = path.join(process.cwd(), 'dist/client');
        fs.writeFileSync(
          path.join(clientDir, '_redirects'),
          CLOUDFLARE_REDIRECTS,
        );
        restoreHomepageSlash(path.join(clientDir, 'sitemap-0.xml'));
      },
    },
  };
}
