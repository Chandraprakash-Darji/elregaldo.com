// Based on the experience on x.com/chandra_7852 (Pixelwand corrected to full-time). `end` undefined means present. Months are 1-12.
export type Role = {
  company: string;
  href: string;
  logo: string;
  title: string;
  type: 'full-time' | 'part-time' | 'open source';
  start: [year: number, month: number];
  end?: [year: number, month: number];
  note?: string;
};

export const experience: Role[] = [
  {
    company: 'Pixelwand',
    href: 'https://www.pixelwand.io',
    logo: '/experience/pixelwand.webp',
    title: 'software engineer',
    type: 'full-time',
    start: [2022, 8],
  },
  {
    company: 'Timebase',
    href: 'https://www.timebasehq.com',
    logo: '/experience/timebase.webp',
    title: 'software engineer',
    type: 'full-time',
    start: [2021, 1],
  },
  {
    company: 'Brick',
    href: 'https://www.brickkit.dev',
    logo: '/experience/brick.webp',
    title: 'creator',
    type: 'open source',
    // The first commit in github.com/get-brickkit, 4 March 2026.
    start: [2026, 3],
  },
  {
    company: 'ValueMetrix',
    href: 'https://www.timebasehq.com/work/valuemetrix',
    logo: '/experience/valuemetrix.webp',
    title: 'software engineer',
    type: 'full-time',
    start: [2024, 1],
    end: [2025, 9],
    note: 'acquired',
  },
];

const MONTHS = [
  'jan',
  'feb',
  'mar',
  'apr',
  'may',
  'jun',
  'jul',
  'aug',
  'sep',
  'oct',
  'nov',
  'dec',
];
export const formatMonth = ([y, m]: [number, number]) =>
  `${MONTHS[m - 1]} ${y}`;

/** "4 yrs 4 mos", counted like LinkedIn/X: a finished role includes its last month. */
export function tenure(role: Role, now = new Date()) {
  const [ey, em] = role.end ?? [now.getFullYear(), now.getMonth() + 1];
  const months =
    (ey - role.start[0]) * 12 + (em - role.start[1]) + (role.end ? 1 : 0);
  const y = Math.floor(months / 12);
  const m = months % 12;
  return (
    [y && `${y} yr${y > 1 ? 's' : ''}`, m && `${m} mo${m > 1 ? 's' : ''}`]
      .filter(Boolean)
      .join(' ') || '1 mo'
  );
}
