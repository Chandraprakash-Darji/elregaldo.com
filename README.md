# elregaldo.com

The personal site of Chandraprakash Darji: writing, projects, photo frames, and **JS Recap**, an interactive JavaScript guide.

Live at [elregaldo.com](https://www.elregaldo.com).

## What's inside

| Section  | Path                | Source                        |
| -------- | ------------------- | ----------------------------- |
| Blog     | `/writing`          | `src/content/blog/*.mdx`      |
| Projects | `/projects`         | `src/content/projects`        |
| Frames   | `/frames`           | `src/constant/frames`         |
| JS Recap | `/learn/javascript` | `src/content/javascript/*.md` |

Every post is also served as plain Markdown (`/writing/<slug>.md`), and `/llms.txt` describes the site for AI agents.

## JS Recap

A JavaScript guide built from my [js-recap](https://github.com/Chandraprakash-Darji/js-recap) notes, which follow Jonas Schmedtmann's [Complete JavaScript Course](https://www.udemy.com/course/the-complete-javascript-course/).

- **Chapters and sections.** `src/data/javascript-lessons.ts` groups the notes into 7 chapters. Pages are numbered like `3.2 Arrays`.
- **Runnable examples.** At build time each code block is run in an isolated sandbox. Blocks that print without errors get Run and Reset buttons, and visitors can edit them and see the console output in the browser.
- **Interactive demos** for the event loop, closures, references, events and prototypes (`src/components/learn/Playground.astro`).
- **Glossary.** Terms get popover definitions in the text and a searchable list on the guide page.

The notes live in this repo now; edit them in `src/content/javascript/` and the chapter list in `src/data/javascript-lessons.ts`.

## Stack

- [Astro 6](https://astro.build), statically generated, deployed on Vercel (default) or Cloudflare Workers
- Astro components with small plain scripts for interactivity, Tailwind for styling
- MDX with Shiki, `remark-gfm` and heading anchors
- Umami analytics, RSS, sitemap and generated OG images

## Development

Requires [Bun](https://bun.sh).

```sh
bun install
bun run dev        # http://localhost:4321
bun run build      # production build
bun test           # vitest
bun run lint       # astro check + oxlint
bun run typecheck
```

## Deploy targets

`bun run build` builds for Vercel. `DEPLOY_TARGET=cloudflare` builds for Cloudflare Workers (`bun run build:cloudflare`, `bun run deploy:cloudflare`). Path redirects for both targets live in `src/lib/canonical-redirects.ts`; the Cloudflare build writes them to `dist/client/_redirects`. Sessions are off, so no KV namespace is needed, and no bindings or secrets are required.

Workers Builds settings: root directory `/`, build command `bun run build:cloudflare`, deploy command `bunx wrangler deploy`, variable `DEPLOY_TARGET=cloudflare` (also set it for the build). Node 22 or newer.

### Cloudflare redirect rules

Vercel redirects the legacy host in its routes. On Cloudflare, create one zone Redirect Rule (Rules > Redirect Rules > Create rule > Custom filter expression) for `elregaldo.com`:

- When: `(http.host eq "elregaldo.com")`
- Then: Dynamic, expression `concat("https://www.elregaldo.com", http.request.uri.path)`, status 308, preserve query string on.

A legacy `/snippet/x` or `/sitemap.xml` takes two hops (apex, then the Worker's `_redirects`). The `chandraprakash.vercel.app` host stays on Vercel. Trailing slashes and `/snippet`, `/sitemap.xml` are handled by the Worker's `_redirects`, all with 308.
