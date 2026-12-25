// Christmas drops 2026: one a day, unlocked when the post goes out on X.
// After DROPS_END the home page stops showing the section; this file and components/drops can then be deleted.

/** 8:30 pm in India on December 25, plus `day - 1` days. */
const opens = (day: number) => Date.UTC(2026, 11, 24 + day, 15);

export const drops = [
  {
    opensAt: opens(1),
    name: 'brick',
    blurb:
      "i've written this framework three times. this is the one i'm shipping.",
    href: '/projects/brick',
    color: '#e8622c',
  },
  {
    opensAt: opens(2),
    name: 'plaq',
    blurb:
      'i was tired of opening a browser to screenshot code. give it a file, get an image.',
    href: '/projects/plaq',
    color: '#c98f5c',
  },
  {
    opensAt: opens(3),
    name: 'wakebird',
    blurb:
      'it started as the example app for brick. then it grew into a real uptime monitor.',
    href: '/projects/wakebird',
    color: '#3fa873',
  },
  {
    opensAt: opens(4),
    name: 'brick ui',
    blurb:
      'the screens you open at 3am: charts, request logs, traces. you copy the source.',
    href: '/projects/brick-ui',
    color: '#d9363e',
  },
  {
    opensAt: opens(5),
    name: 'all four',
    blurb:
      "four free tools. build the backend, copy the screens, know when it's down, turn code into images.",
    href: 'https://www.brickkit.dev',
    color: '#6c8cff',
  },
];

/** Midnight in India at new year. The last drop opens on the 29th, then all five stay up as winter drops. */
export const DROPS_END = Date.UTC(2026, 11, 31, 18, 30);

/** "3h 05m 09s" */
export function timeLeft(ms: number): string {
  const s = Math.max(0, Math.ceil(ms / 1000));
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${Math.floor(s / 3600)}h ${pad(Math.floor(s / 60) % 60)}m ${pad(s % 60)}s`;
}
