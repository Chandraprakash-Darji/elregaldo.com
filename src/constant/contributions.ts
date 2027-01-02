export type PrType = 'performance' | 'fix' | 'feature' | 'other';

export type Contribution = {
  /** owner/name on GitHub */
  repo: string;
  /** PR number to show. Without it, the row shows the newest merged PR. */
  highlight?: number;
  /** PRs that make something faster, in a repo whose titles do not say their type. */
  performance?: number[];
  /** Merged PRs by someone else that fix what I reported. The home page shows the first, while I have no merged PR there. */
  credited?: {
    title: string;
    url: string;
    type: PrType;
    mergedAt: string;
    /** Set when the PR closes my issue but does not name me. */
    label?: 'reported';
  }[];
};

// Projects of other people. A repo shows up on the home page once it has a merged PR, or one that fixes what I reported.
export const contributions: Contribution[] = [
  {
    repo: 'crabrowser/cra',
    highlight: 2194,
    performance: [2194, 2229, 2232],
  },
  { repo: 'oblien/openship' },
  { repo: 'Dokploy/dokploy' },
  { repo: 'lucid-softworks/lumen' },
  { repo: 'lucid-softworks/browser', highlight: 1955 },
  { repo: 'Effect-TS/effect' },
  { repo: 'aidenybai/tla-ts' },
  { repo: 'Infisical/infisical' },
  {
    repo: 'anomalyco/hex',
    credited: [
      {
        title: 'reported a wait of up to 182 ms before each paste, now 0.5 ms',
        url: 'https://github.com/anomalyco/hex/pull/5111',
        type: 'performance',
        mergedAt: '2027-01-01',
      },
      {
        title: 'reported a live event sent in 33 pieces, now sent in one',
        url: 'https://github.com/anomalyco/hex/pull/5114',
        type: 'performance',
        mergedAt: '2027-01-01',
      },
      {
        title:
          'reported each dictation copying the whole history, now it does not',
        url: 'https://github.com/anomalyco/hex/pull/5116',
        type: 'performance',
        mergedAt: '2027-01-01',
      },
      {
        title:
          'reported slow text matching in history search, now about 6x faster',
        url: 'https://github.com/anomalyco/hex/pull/5118',
        type: 'performance',
        mergedAt: '2027-01-01',
      },
    ],
  },
  {
    repo: 'anomalyco/rune',
    credited: [
      {
        title:
          'reported one emoji slowing down a whole paragraph, now shaped 70% faster',
        url: 'https://github.com/anomalyco/rune/pull/13997',
        type: 'performance',
        mergedAt: '2027-01-01',
        label: 'reported',
      },
      {
        title: 'reported slow file checks when unpacking, now up to 43% faster',
        url: 'https://github.com/anomalyco/rune/pull/14003',
        type: 'performance',
        mergedAt: '2027-01-01',
        label: 'reported',
      },
    ],
  },
];

/** Pull requests in my own projects, picked by hand for the sponsor page. The numbers are from each one. */
export const ownPrs: {
  repo: string;
  number: number;
  title: string;
  type: PrType;
  mergedAt: string;
}[] = [
  {
    repo: 'get-brickkit/brick',
    number: 384,
    title:
      'deliver waiting events 200x faster, from 60 to about 12,000 a second',
    type: 'performance',
    mergedAt: '2026-12-25',
  },
  {
    repo: 'get-brickkit/brick',
    number: 382,
    title: 'load deep pages of a list 100x faster, from 22 ms to 0.2 ms',
    type: 'performance',
    mergedAt: '2026-12-25',
  },
  {
    repo: 'get-brickkit/brick',
    number: 355,
    title: 'run better auth on the same connection pool and transactions',
    type: 'feature',
    mergedAt: '2026-12-25',
  },
  {
    repo: 'get-brickkit/wakebird',
    number: 53,
    title: 'use about 80% less cpu for the dashboard, in a 21% smaller binary',
    type: 'performance',
    mergedAt: '2026-12-25',
  },
];
