# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```
bun run dev          # Astro dev server with HMR
bun run build        # Production build (Cloudflare adapter)
bun run deploy       # Build, then wrangler deploy
bun run preview      # Preview production build locally
bun run typecheck    # tsgo --noEmit
bun run lint         # astro check + oxlint
bun run lint:fix     # oxlint --fix + oxfmt
bun run format       # oxfmt --check (only checks)
bun run format:fix   # oxfmt (writes)
bun run test         # vitest (not `bun test`, which is Bun's own runner)
```

## Architecture

Astro site deployed on Cloudflare Workers. Pages are prerendered at build time, except the home page and a few endpoints that set `prerender = false` and render on each request. There is no UI framework: every component is an `.astro` file, and interactive pieces add a plain `<script>` (bundled by Astro) with vanilla DOM code. The layout uses `<ClientRouter />`, so scripts that touch page elements run on `astro:page-load` (and bind once per element), while window-level listeners are registered once per session and look up the current page's elements when they fire.

### Content layer

Content collections are defined in `src/content.config.ts` using the content layer API — `glob` loaders for `blog`, `projects` and `javascript`. Posts live in `src/content/blog/*.mdx`.

The `writing/[slug].astro` page renders blog posts; `/snippet` and `/snippet/:slug` only exist as redirects.

### Routing

- `/writing` — writings listing (nav label "writings"); `/writing/:slug` — individual post
- `/snippet` and `/snippet/:slug` — permanent redirects (301/308) to `/writing` and `/writing/:slug`, set in `astro.config.mjs` and `src/lib/canonical-redirects.ts`
- `/opensource` — permanent redirect to `/sponsor`, set in the same two files
- `writing/[slug].md.ts` — serves raw `.md` content via `Content-Type: text/markdown` (used by the PostHeader "Copy Page" button)
- `og/[...route].ts` — dynamic OG image generation via `astro-og-canvas`

### Component architecture

```
Astro (.astro)       → layout shell, pages, nav/footer, everything else
  interactive (.astro + <script>):
                       CommandBar (⌘K search, every page), PostHeader, TableOfContents,
                       ReadingProgress, FramesLightbox, learn/Playground
  MDX override:        Pre (code blocks), CustomLink (links, via UnstyledLink),
                       MdxImage (images)
  Icons:               Icon.astro + icons.ts (SVG data for the lucide/tabler/brand icons in use)
```

The `PostHeader` toolbar (copy, view-options dropdown, share dropdown, prev/next navigation) is adapted from fumadocs patterns. It references the raw `.md` endpoint for copying; the copy button swaps its icon for a check or an x. Dropdowns are rendered hidden at build time and toggled by the script.

`CommandBar` is a native `<dialog>` that fetches `/search.json` on first open and ranks with `src/lib/command-score.ts` (cmdk's fuzzy scorer, vendored). `learn/Playground` renders through one function (`learn/playground.ts`) used both at build time and in the browser; its tests are plain jsdom (`tests/javascript-playground.test.ts`).

### Dark/light mode

CSS custom properties in `globals.css` — `:root` holds light values, `.dark` holds dark values. Tailwind uses `darkMode: 'class'`. The `<html>` element starts with `class="dark"` (dark by default). An inline script in `BaseLayout.astro` reads `localStorage.theme` before paint to prevent flash. The toggle is a minimal button in `Navbar.astro` that flips the `dark` class and persists to localStorage.

`prose-invert` is toggled via Tailwind's `dark:prose-invert` rather than hardcoded.

### Styling

All colors are `hsl(var(--...))` CSS custom properties defined in `globals.css`. The `cn()` utility from `src/lib/utils.ts` merges Tailwind classes with `clsx` + `tailwind-merge`. Prose/content styles for rendered MDX live in `prosemirror.css` (despite the name — it covers code blocks, blockquotes, heading anchors, etc., not just ProseMirror).

### Assets

Blog post assets follow the pattern `/public/writing/{slug}/...`. Each post's SVGs, images, etc. live in its own directory under that path.

### MDX processing

`astro.config.mjs` configures: `remark-gfm` (tables, strikethrough), `rehype-slug` + `rehype-autolink-headings` (heading IDs and anchors), and Shiki with the `github-light` and `github-dark` themes for syntax highlighting. The `<Content />` component is rendered with custom overrides: `{ pre: Pre, a: CustomLink, img: MdxImage }`.

### Integrations

- **Umami analytics**: Custom tracking via inline `window.umami?.track()` calls in component scripts (e.g. `Navbar.astro`). Links track through `data-umami-event` attributes.
- **RSS**: Blog posts only, sorted by `publishedAt` desc. Linked in `<head>` and footer.
- **Sitemap**: Custom pages include `.md` endpoint URLs for all blog posts for SEO.
- **OG images**: Generated at build time for every page and post via `astro-og-canvas`.

### Site config

`src/site.config.ts` exports `siteConfig` with url, title, description, and author info. The URL is `https://www.elregaldo.com`.
