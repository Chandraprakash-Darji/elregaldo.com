import mdx from '@astrojs/mdx';
import { unified } from '@astrojs/markdown-remark';
import sitemap from '@astrojs/sitemap';
import tailwind from '@astrojs/tailwind';
import cloudflare from '@astrojs/cloudflare';
import umami from '@yeskunall/astro-umami';
import { defineConfig, fontProviders, sessionDrivers } from 'astro/config';
import rehypeAutolinkHeadings from 'rehype-autolink-headings';
import rehypeSlug from 'rehype-slug';
import remarkGfm from 'remark-gfm';
import githubDarkTheme from 'shiki/themes/github-dark.mjs';

import {
  contributionRows,
  loadMergedPrs,
  pullRequestRows,
} from './src/components/fun/github';
import { contributions, ownPrs } from './src/constant/contributions';
import { canonicalRedirectsIntegration } from './src/lib/canonical-redirects';
import { applyLastmod, contentLastmod } from './src/lib/sitemap-lastmod';
import { siteConfig } from './src/site.config';

// Comments in github-dark are too dim to read (WCAG AA needs 4.5:1), so lift that one grey.
const githubDark = JSON.parse(
  JSON.stringify(githubDarkTheme).replaceAll(/#6a737d/gi, '#8b949e'),
);

const lastmodByPath = contentLastmod();
// The merged PRs are baked in here so on-demand pages (the homepage) show the build, not the request.
const merged = await loadMergedPrs(contributions);
const build = {
  // Without an answer from GitHub, the home page leaves the whole section out.
  contributions: merged.length ? contributionRows(contributions, merged) : [],
  pullRequests: pullRequestRows(contributions, merged, ownPrs),
};

export default defineConfig({
  site: siteConfig.url,
  trailingSlash: 'never',
  // One 15 KB stylesheet, inlined: saves the first paint a round trip.
  build: { inlineStylesheets: 'always' },
  redirects: {
    '/snippet': '/writing',
    '/snippet/[slug]': '/writing/[slug]',
  },

  // Astro 7's default processor (satteri) skips remark/rehype plugins, so the blog keeps unified.
  markdown: {
    shikiConfig: { theme: githubDark },
    processor: unified({
      remarkPlugins: [remarkGfm],
      rehypePlugins: [
        rehypeSlug,
        [rehypeAutolinkHeadings, { behavior: 'append' }],
      ],
    }),
  },

  fonts: [
    {
      provider: fontProviders.fontsource(),
      name: 'Geist',
      cssVariable: '--font-geist',
    },
    {
      provider: fontProviders.fontsource(),
      name: 'Geist Mono',
      cssVariable: '--font-geist-mono',
    },
    {
      provider: fontProviders.fontsource(),
      name: 'DM Sans',
      cssVariable: '--font-dm-sans',
      weights: ['100 1000'],
    },
    {
      provider: fontProviders.fontsource(),
      name: 'Caveat',
      cssVariable: '--font-caveat',
      weights: [600],
      styles: ['normal'],
      subsets: ['latin'],
      fallbacks: ['cursive'],
    },
    // The next two are only downloaded once the pixel theme is on.
    {
      provider: fontProviders.fontsource(),
      name: 'Press Start 2P',
      cssVariable: '--font-press-start',
      weights: [400],
      styles: ['normal'],
      subsets: ['latin'],
      fallbacks: ['monospace'],
    },
    {
      provider: fontProviders.fontsource(),
      name: 'Noto Sans',
      cssVariable: '--font-noto-sans',
      weights: [400, 600, 700],
      styles: ['normal'],
      subsets: ['latin'],
      fallbacks: ['sans-serif'],
    },
    // Display face of the haldi skin (/next).
    {
      provider: fontProviders.fontsource(),
      name: 'Anek Latin',
      cssVariable: '--font-anek',
      weights: ['100 800'],
      styles: ['normal'],
      subsets: ['latin'],
      fallbacks: ['sans-serif'],
    },
  ],

  integrations: [
    mdx({
      shikiConfig: {
        themes: { light: 'github-light', dark: githubDark },
        defaultColor: false,
      },
    }),
    sitemap({
      filter: (page) => !page.endsWith('.md') && !page.endsWith('/next'),
      serialize(item) {
        return applyLastmod(item, lastmodByPath);
      },
    }),
    tailwind({
      applyBaseStyles: false,
    }),
    umami({
      id: '20fc61c2-6c23-40a3-9a46-5c215e1ca9f0',
      endpointUrl: 'https://unami.rega.run',
      hostUrl: 'https://unami.rega.run',
      // Previews of pull requests are not visits.
      domains: ['www.elregaldo.com', 'elregaldo.com'],
    }),
    canonicalRedirectsIntegration(),
  ],
  adapter: cloudflare({
    prerenderEnvironment: 'node',
    imageService: 'compile',
  }),
  // The site has no sessions; a non-KV driver stops the adapter from requiring a SESSION KV namespace.
  session: { driver: sessionDrivers.memory() },
  vite: { define: { __BUILD__: JSON.stringify(build) } },
});
