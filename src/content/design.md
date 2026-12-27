# Design System

How this portfolio looks and why. Single source of truth for colors,
typography, themes, the pixel artwork, components, and prose styling.

Files: `src/styles/globals.css` (tokens, themes, utilities),
`src/styles/prosemirror.css` (prose/MDX styles),
`tailwind.config.ts` (fonts, animations), `src/layouts/BaseLayout.astro`
(theme bootstrap), `src/components/hero/HeroSky.astro` and
`src/components/FooterScene.astro` (pixel artwork).

## Principles

1. **Dark first.** The site boots dark; light is opt-in. Both use blue-tinted
   neutrals; real color comes from the art and the logos.
2. **Soft, rounded surfaces.** 1px borders everywhere; rows, cards and
   buttons are rounded (`rounded-lg` controls, `rounded-xl` rows and cards,
   `rounded-2xl` banners and frames). Hover is a `muted/50` fill.
3. **Type-led hierarchy.** Geist for prose/UI, Geist Mono for code,
   labels, and status chrome. Pixel font is reserved for the easter-egg theme.
4. **Chandra means moon.** The hero is a pixel night sky with a moon; the
   footer is the same night over a lake. In light mode both turn to morning
   with a sun. Color comes from the artwork and from brand logos, not from UI
   chrome.
5. **A human hand.** Section headings carry a short handwritten note in Caveat
   (`.hand-note`) with a drawn arrow pointing back at the heading.

## Color tokens

All colors are `hsl(var(--…))` custom properties. Tailwind maps them 1:1
(`background`, `foreground`, `primary`, `secondary`, `muted`, `accent`,
`popover`, `card`, `border`, `input`, `ring`, plus `destructive`).

### Light (`:root` in `globals.css`)

Neutrals with a light blue tint (hue 216-225, the blue of the pixel night sky), stored as HSL triplets.

| Token | Value |
| --- | --- |
| `--background` / `--card` / `--primary-foreground` | `216 45% 98%` |
| `--popover` | `216 50% 99%` |
| `--foreground` / `--card-foreground` / `--popover-foreground` | `224 32% 9%` |
| `--primary` / `--secondary-foreground` / `--accent-foreground` | `224 30% 12%` |
| `--secondary` / `--muted` / `--accent` | `216 35% 94%` |
| `--muted-foreground` | `220 13% 44%` |
| `--destructive` | `0 72% 51%` |
| `--border` / `--input` | `216 28% 88%` |
| `--ring` | `220 16% 62%` |
| `--radius` | `0.625rem` |

### Dark (`.dark`, the default)

| Token | Value |
| --- | --- |
| `--background` / `--card` | `225 30% 5.5%` |
| `--foreground` / `--card-foreground` / `--popover-foreground` / `--secondary-foreground` / `--accent-foreground` | `216 33% 96%` |
| `--popover` | `225 27% 9%` |
| `--primary` | `216 28% 88%` |
| `--primary-foreground` | `225 30% 9%` |
| `--secondary` / `--muted` / `--accent` | `225 22% 13%` |
| `--border` | `225 20% 15%` |
| `--muted-foreground` | `220 14% 64%` |
| `--input` | `225 20% 17%` |
| `--ring` | `220 15% 45%` |
| `--destructive` | `0 91% 71%` |
| `--radius` | `0.625rem` |

### Status (both themes)

| Token | Light | Dark | Use |
| --- | --- | --- | --- |
| `--success` | `114 58% 40%` | `115 54% 76%` | Green status ("open to work", project status dots) |

## Typography

| Role | Font | Source |
| --- | --- | --- |
| UI / prose (`font-sans`, `font-primary`) | Geist (`--font-geist`) | Astro font provider (fontsource) in `astro.config.mjs` |
| Code / mono (`font-mono`) | Geist Mono (`--font-geist-mono`) | Astro font provider (fontsource) in `astro.config.mjs` |
| Pixel theme body | Noto Sans (`--font-body`) | self-hosted, `fonts` in `astro.config.mjs` |
| Pixel theme headings | Press Start 2P (`--font-pixel`) | self-hosted, `fonts` in `astro.config.mjs` |

Scale (`globals.css`, all Geist medium):

| Class | Size |
| --- | --- |
| `.h0` | `3xl` → `5xl`, gradient-clipped text (foreground fading to transparent) |
| `h1` / `.h1` | `2xl` → `4xl` |
| `h2` / `.h2` | `xl` → `3xl` |
| `h3` / `.h3` | `lg` → `2xl` |
| `h4` / `.h4` | `base` → `lg` |
| `body` / `.p` | `sm` → `base` |

Layout: `.layout` centers at `42.5rem`, `.layout-wide` at `56.25rem`
(both `w-11/12`); `.section` pads `py-20` → `py-24`; sticky-footer helper
`.min-h-main` is `calc(100vh - 56px)`.

## Themes and toggling

- `<html>` ships with `class="dark"`. An inline pre-paint script in
  `BaseLayout.astro` reads `localStorage.theme` (`light` opts out) and
  `localStorage.pixel-theme` (`pixel` opts in), so there is no theme flash.
  It also re-applies both on `astro:before-swap` for view transitions.
- The Navbar toggle flips the `dark` class and persists to `localStorage`.
  With the View Transitions API, the new theme grows as a circle from the
  click point (`html.theme-vt` in `globals.css`); reduced motion switches
  instantly. The icon morphs between sun and moon.

### Pixel easter egg (`.pixel`)

 charcoal canvas `#171615`, Minecraft green primary `#3C8527`, grass ring
`#6DC531`, warm neutral surfaces `#262423` / text `#D0C5C0`, radius `2px`,
32px grid background, chunky `4px 4px` offset shadows on panels and cards,
headings/nav/buttons set in Press Start 2P.
Toggled from the bottom-right circle or by typing `rega`; persisted via
`pixel-theme` in `localStorage`. Defined after `.dark` so it wins when both
classes are present.

## Components

- `PageHeader.astro` — back link, `text-3xl`/`4xl` semibold title, optional
  `note` (handwritten aside), muted description, and a slot for actions.
- `.hand-note` (`globals.css`) — Caveat aside rotated `-2deg` with an arrow.
- `Logo.astro` / `LogoChip.astro` — brand logos from simple-icons, inlined
  in `src/constant/logos.ts`. Near-black/white brand colors follow the text
  color; very light ones (Drizzle) are darkened on the light theme
  (`.logo-bright`). `logoFor()` maps free-form stack labels to a logo.
- `ProjectRows.astro` — project rows with overlapping stack logos. A project's
  optional `cover` screenshot shows atop its case study.
- `HeroSky.astro` / `FooterScene.astro` — seeded pixel scenes, drawn in
  `src/lib/pixel-scenes.ts`: crisp SVG rects, colors from CSS variables per
  theme. Twinkling stars, drifting clouds, a flickering campfire, water
  shimmer and a shooting star at night; all motion stops under reduced motion.
  `scripts/scene.ts` saves either scene as a PNG at any size.
- Navbar — sticky, `background/75` with backdrop blur.
- Command bar — rounded `popover` dialog over a blurred backdrop, rounded
  result rows, a key-hint footer.

## Prose and writing pages (`prosemirror.css`)

- `blockquote` — 4px left border with a green→cyan gradient
  (`#00ff94 → #00e0f3 → #00c4fd`); `hr` uses the same gradient at 50%.
- Headings carry `#` hash anchors that appear on hover/focus.
- Code blocks render through the `Pre` override as a `.code-frame`: an outer
  frame in the title-bar color (1.5px padding) holding a rounded inner code
  panel. The bar has window dots (traffic-light colors on hover), the
  language and its logo, and a copy button added from `BaseLayout.astro`.
  Long lines wrap with a hanging indent; blocks never scroll. Line numbers
  show except for shell and plain text. Shiki `github-light` /
  `github-dark` colors are CSS variables picked by the `.dark` class
  (`astro.config.mjs`).
- Inline `code` is a small bordered chip, without the typography plugin's
  backticks.
- `kbd` — bordered muted keycap in Geist Mono with a 1px bottom shadow.
- `.code-filename-tab` — filename tab above code blocks.
- Links: `a.custom-link` (border-bottom style), `.animated-underline`
  (gradient slide-in), `.flash-underline` (group-hover fill);
  `.cursor-newtab` shows a custom cursor for external links.
- `.focus-me` — consistent `ring-2` focus-visible treatment.

## Motion and chrome

- Keyframes in `tailwind.config.ts`: `spotlight` (hero entrance),
  `gradient` (8s background-position loop), `shimmer` (1.3s sweep),
  `accordion-down/up`.
- `html` uses smooth scrolling with `scroll-padding-top: 56px` (reduced-motion
  respected); prose headings get `scroll-margin-top: 100px`.
- A static film-grain overlay (`body::after` in `globals.css`, SVG noise at
  12% opacity, `pointer-events: none`, hidden in print) covers every page.
- Scrollbars are 6px with border-colored thumbs; text selection is
  `primary/30`.

## File map

| Concern | File |
| --- | --- |
| Tokens, themes, hand-note, theme reveal, utilities | `src/styles/globals.css` |
| Prose, blockquote/hr, anchors, code, kbd | `src/styles/prosemirror.css` |
| Fonts, keyframes, animations, dark `class` mode | `tailwind.config.ts` |
| Dark default, pre-paint theme script, font links | `src/layouts/BaseLayout.astro` |
| Pixel artwork | `src/components/hero/HeroSky.astro`, `src/components/FooterScene.astro`, `src/lib/pixel-scenes.ts` |
| Brand logos | `src/constant/logos.ts`, `Logo.astro`, `LogoChip.astro` |
| MDX overrides (`pre`, links) | `Pre.astro` / `CustomLink.astro` |
| Code highlighting theme | Shiki `github-light` / `github-dark` in `astro.config.mjs` |
