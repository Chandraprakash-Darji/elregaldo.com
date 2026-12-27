// The site's pixel scenes as plain SVG strings, so a component or a script can draw them.
import { pixelArt } from './pixel-art';

export interface Scene {
  /** The whole drawing, in art pixels. */
  view: { x: number; y: number; width: number; height: number };
  /** Which part stays when the frame is smaller than the drawing. Matches SVG's preserveAspectRatio. */
  align: 'xMaxYMid' | 'xMidYMax';
  body: string;
}

/** Colors by name. The names double as CSS variables: `sky-a` is `--sky-a`. */
type Colors<Name extends string = string> = Record<Name, string>;

const skyNight = {
  'sky-a': '#060914',
  'sky-b': '#172140',
  star: '#f4f6ff',
  orb: '#eef0f8',
  crater: '#c3c9de',
  cloud: 'rgb(130 150 200 / 0.35)',
  'mtn-back': '#26355f',
  'mtn-front': '#131c3a',
  tree: '#0c1329',
};
type SkyColors = Colors<keyof typeof skyNight>;
const skyDay: SkyColors = {
  'sky-a': '#9cc0ea',
  'sky-b': '#f8e5d0',
  star: 'transparent',
  orb: '#f6b44a',
  crater: 'transparent',
  cloud: 'rgb(255 255 255 / 0.9)',
  'mtn-back': '#93a9c6',
  'mtn-front': '#6f85a3',
  tree: '#586c8c',
};

const lakeNight = {
  'sky-a': '#060914',
  'sky-b': '#1b2648',
  star: '#f4f6ff',
  orb: '#eef0f8',
  crater: '#c3c9de',
  'mtn-back': '#23325a',
  'mtn-front': '#121a37',
  tree: '#0b1228',
  water: '#0a1230',
  shore: '#182452',
  ripple: 'rgb(120 140 200 / 0.35)',
  glint: '#e9edfb',
  pier: '#241a14',
  figure: '#04060d',
  screen: '#8fd3ff',
};
type LakeColors = Colors<keyof typeof lakeNight>;
const lakeDay: LakeColors = {
  'sky-a': '#c7dbf1',
  'sky-b': '#f7e2cb',
  star: 'transparent',
  orb: '#f6b44a',
  crater: 'transparent',
  'mtn-back': '#9fb2cd',
  'mtn-front': '#7a8fac',
  tree: '#61759a',
  water: '#8eaed2',
  shore: '#6d82a0',
  ripple: 'rgb(255 255 255 / 0.55)',
  glint: '#ffd38a',
  pier: '#5b4a3d',
  figure: '#34425e',
  screen: '#eaf7ff',
};

export const skyColors = { day: skyDay, night: skyNight };
export const lakeColors = { day: lakeDay, night: lakeNight };

/** The same names, each pointing at its CSS variable, for a scene that follows the page's theme. */
export const cssVars = <Name extends string>(colors: Colors<Name>) =>
  Object.fromEntries(
    Object.keys(colors).map((name) => [name, `var(--${name})`]),
  ) as Colors<Name>;

/** Sets the CSS variables on `selector`: day by default, night under `.dark`. */
export const themeCss = (
  selector: string,
  { day, night }: { day: Colors; night: Colors },
) => {
  const vars = (colors: Colors) =>
    Object.entries(colors)
      .map(([name, value]) => `--${name}:${value};`)
      .join('');
  return `${selector}{${vars(day)}}.dark ${selector}{${vars(night)}}`;
};

const rect = (x: number, y: number, w: number, h: number, attrs = '') =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" ${attrs}/>`;

const group = (attrs: string, shapes: string[]) =>
  `<g ${attrs}>${shapes.join('')}</g>`;

const glow = (
  x: number,
  y: number,
  r: number,
  color: string,
  opacity: number,
  attrs = '',
) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}" opacity="${opacity}" shape-rendering="auto" ${attrs}/>`;

const gradient = (id: string, from: string, to: string, end: number) =>
  `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${from}"/><stop offset="${end}" stop-color="${to}"/></linearGradient></defs>`;

const tree = (t: { x: number; y: number; h: number }) =>
  group('', [
    rect(t.x + 1, t.y - t.h, 1, t.h),
    rect(t.x, t.y - t.h + 2, 3, t.h - 3),
    rect(t.x - 1, t.y - 2, 5, 1),
  ]);

const delay = (seconds: number) => `style="animation-delay:-${seconds}s"`;

// "chandra" means moon: a night sky with the moon, or a morning with the sun.
const drawSky = () => {
  const W = 200;
  const H = 56;
  const { rand, int, disc, ridge } = pixelArt(7852);

  const moon = { x: 158, y: 17, r: 9 };
  const stars = Array.from({ length: 70 }, () => ({
    x: int(0, W - 1),
    y: int(0, 36),
    twinkle: rand() < 0.18,
  })).filter((s) => Math.hypot(s.x - moon.x, s.y - moon.y) > moon.r + 4);
  const sparkles = [
    [22, 8],
    [96, 5],
    [124, 30],
    [62, 22],
  ];
  const craters = [
    [-4, -3, 3, 2],
    [2, -5, 2, 2],
    [3, 1, 4, 3],
    [-3, 4, 2, 2],
    [-6, 0, 1, 1],
  ];
  const clouds = [
    [126, 21, 30, 1],
    [138, 23, 22, 1],
    [16, 13, 20, 1],
    [24, 15, 11, 1],
    [70, 9, 14, 1],
  ];

  const back = ridge(W, H, 4, 34, 27, 40);
  const front = ridge(W, H, 3, 45, 40, 50);
  const trees = Array.from({ length: 9 }, () => {
    const i = int(0, front.tops.length - 1);
    return { x: i * 3 + 1, y: front.tops[i], h: int(4, 7) };
  });

  return (c: SkyColors): Scene => ({
    view: { x: 0, y: 0, width: W, height: H },
    align: 'xMaxYMid',
    body: [
      gradient('sky-fill', c['sky-a'], c['sky-b'], 1),
      rect(0, 0, W, H, 'fill="url(#sky-fill)"'),
      group(`class="stars" fill="${c.star}"`, [
        ...stars.map((s) =>
          rect(
            s.x,
            s.y,
            1,
            1,
            s.twinkle ? `class="twinkle" ${delay((s.x % 7) * 0.6)}` : '',
          ),
        ),
        ...sparkles.map(([x, y]) =>
          group(`class="twinkle" ${delay(x % 5)}`, [
            rect(x - 1, y, 3, 1),
            rect(x, y - 1, 1, 3),
          ]),
        ),
      ]),
      glow(moon.x, moon.y, moon.r + 7, c.orb, 0.08),
      glow(moon.x, moon.y, moon.r + 3, c.orb, 0.12),
      group(
        `fill="${c.orb}"`,
        disc(moon.x, moon.y, moon.r).map((r) => rect(r.x, r.y, r.w, 1)),
      ),
      group(
        `fill="${c.crater}"`,
        craters.map(([dx, dy, w, h]) => rect(moon.x + dx, moon.y + dy, w, h)),
      ),
      group(
        `fill="${c.cloud}"`,
        clouds.map(([x, y, w, h]) => rect(x, y, w, h, 'class="drift"')),
      ),
      `<path d="${back.d}" fill="${c['mtn-back']}"/>`,
      `<path d="${front.d}" fill="${c['mtn-front']}"/>`,
      group(`fill="${c.tree}"`, trees.map(tree)),
    ].join(''),
  });
};

// Where the sky ends up: the moon over a lake, someone on the pier with a laptop, a campfire on the shore.
const drawLake = () => {
  const W = 400;
  const H = 90;
  const LAKE = 66;
  const TOP = -34; // extra sky above the scene, so the artwork can be tall
  const { rand, int, disc, ridge } = pixelArt(1310);

  const moon = { x: 252, y: 18, r: 6 };
  const stars = Array.from({ length: 220 }, () => ({
    x: int(0, W - 1),
    y: int(TOP, 50),
    twinkle: rand() < 0.15,
  })).filter((s) => Math.hypot(s.x - moon.x, s.y - moon.y) > moon.r + 4);

  const back = ridge(W, LAKE, 5, 50, 42, 56);
  const front = ridge(W, LAKE, 3, 60, 56, 63);
  const frontTop = (x: number) =>
    front.tops[Math.min(front.tops.length - 1, Math.floor(x / 3))];
  const trees = Array.from({ length: 22 }, () => int(0, W - 4))
    .filter((x) => x < 124 || x > 196) // keep the fire and the pier clear
    .map((x) => ({ x, y: frontTop(x), h: int(4, 8) }));

  // The moon's path on the water: dashes that narrow toward the shore.
  const glint = Array.from({ length: 10 }, (_, i) => {
    const y = LAKE + 2 + i * 2;
    const w = int(2, 4) + Math.round(i * 0.9);
    return { x: moon.x - Math.floor(w / 2) + int(-1, 1), y, w };
  });
  const ripples = Array.from({ length: 26 }, () => ({
    x: int(0, W - 6),
    y: int(LAKE + 2, H - 2),
    w: int(2, 6),
  }));

  const fire = { x: 136, y: frontTop(136) };
  const pier = { x0: 150, x1: 184, y: LAKE + 1 };
  const me = { x: 177, y: pier.y }; // seat on the pier's end, facing the moon

  const ember = 'fill="#ff8a3d" class="flicker"';
  const campfire = [
    glow(fire.x, fire.y - 2, 6, '#ff8a3d', 0.14, 'class="flicker"'),
    glow(fire.x, fire.y - 2, 3, '#ff8a3d', 0.2, 'class="flicker"'),
    rect(fire.x - 1, LAKE + 3, 3, 1, `${ember} opacity="0.5"`),
    rect(fire.x, LAKE + 6, 2, 1, `${ember} opacity="0.3"`),
    rect(fire.x - 2, fire.y - 1, 5, 1, 'fill="#6b3b1f"'),
    group('class="flame-a"', [
      rect(fire.x - 1, fire.y - 3, 3, 2, 'fill="#ff7a2f"'),
      rect(fire.x, fire.y - 5, 1, 2, 'fill="#ffd166"'),
    ]),
    // Hidden until the page animates it: the two flame shapes take turns.
    group('class="flame-b" opacity="0"', [
      rect(fire.x - 1, fire.y - 2, 3, 1, 'fill="#ff7a2f"'),
      rect(fire.x, fire.y - 4, 2, 2, 'fill="#ffb347"'),
      rect(fire.x + 1, fire.y - 6, 1, 1, 'fill="#ffd166"'),
    ]),
  ];

  return (c: LakeColors): Scene => ({
    view: { x: 0, y: TOP, width: W, height: H - TOP },
    align: 'xMidYMax',
    body: [
      gradient('footer-sky', c['sky-a'], c['sky-b'], 0.8),
      rect(0, TOP, W, H - TOP, 'fill="url(#footer-sky)"'),
      group(
        `fill="${c.star}"`,
        stars.map((s) =>
          rect(
            s.x,
            s.y,
            1,
            1,
            s.twinkle ? `class="twinkle" ${delay((s.x % 9) * 0.5)}` : '',
          ),
        ),
      ),
      group(`class="meteor" opacity="0" fill="${c.star}"`, [
        rect(0, 0, 1, 1),
        rect(-2, -1, 2, 1, 'opacity="0.7"'),
        rect(-5, -2, 3, 1, 'opacity="0.4"'),
        rect(-9, -3, 4, 1, 'opacity="0.15"'),
      ]),
      glow(moon.x, moon.y, moon.r + 8, c.orb, 0.07),
      glow(moon.x, moon.y, moon.r + 3, c.orb, 0.12),
      group(
        `fill="${c.orb}"`,
        disc(moon.x, moon.y, moon.r).map((r) => rect(r.x, r.y, r.w, 1)),
      ),
      group(`fill="${c.crater}"`, [
        rect(moon.x - 3, moon.y - 2, 2, 2),
        rect(moon.x + 2, moon.y + 1, 2, 2),
        rect(moon.x - 1, moon.y + 3, 1, 1),
      ]),
      `<path d="${back.d}" fill="${c['mtn-back']}"/>`,
      `<path d="${front.d}" fill="${c['mtn-front']}"/>`,
      group(`fill="${c.tree}"`, trees.map(tree)),

      rect(0, LAKE, W, H - LAKE, `fill="${c.water}"`),
      rect(0, LAKE, W, 1, `fill="${c.shore}"`),
      group(
        `fill="${c.ripple}"`,
        ripples.map((r) =>
          rect(r.x, r.y, r.w, 1, `class="shimmer" ${delay(r.x % 5)}`),
        ),
      ),
      group(
        `fill="${c.glint}"`,
        glint.map((g) =>
          rect(g.x, g.y, g.w, 1, `class="shimmer" ${delay(g.y % 4)}`),
        ),
      ),
      ...campfire,
      group(`fill="${c.pier}"`, [
        rect(pier.x0, pier.y, pier.x1 - pier.x0, 1),
        ...[pier.x0 + 3, pier.x0 + 15, pier.x1 - 2].map((x) =>
          rect(x, pier.y + 1, 1, 4),
        ),
      ]),

      // me, with a laptop
      glow(me.x + 5, me.y - 4, 3, c.screen, 0.14),
      group(`fill="${c.figure}"`, [
        rect(me.x, me.y - 8, 2, 2),
        rect(me.x, me.y - 6, 2, 5),
        rect(me.x + 2, me.y - 2, 4, 1),
        rect(me.x + 6, me.y - 2, 1, 4),
        rect(me.x + 2, me.y - 3, 3, 1),
      ]),
      rect(me.x + 5, me.y - 6, 1, 3, `fill="${c.screen}"`),
    ].join(''),
  });
};

export const skyScene = drawSky();
export const lakeScene = drawLake();

/** A standalone SVG file, `width` x `height` pixels. The scene is scaled to fill it and cropped, as on the site. */
export const sceneSvg = (
  { view, align, body }: Scene,
  width: number,
  height: number,
) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="${view.x} ${view.y} ${view.width} ${view.height}" preserveAspectRatio="${align} slice" shape-rendering="crispEdges">${body}</svg>`;
