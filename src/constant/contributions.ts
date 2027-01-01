export type Contribution = {
  /** owner/name on GitHub */
  repo: string;
  /** PR number to show. Without it, the row shows the newest merged PR. */
  highlight?: number;
  /** A merged PR by someone else that credits my report. Shown only while I have no merged PR there. */
  credited?: { title: string; url: string };
};

// Projects of other people. A repo shows up on the home page once it has a merged PR, or one that credits me.
export const contributions: Contribution[] = [
  { repo: 'crabrowser/cra', highlight: 2194 },
  { repo: 'oblien/openship' },
  { repo: 'Dokploy/dokploy' },
  { repo: 'lucid-softworks/lumen' },
  { repo: 'Effect-TS/effect' },
  { repo: 'aidenybai/tla-ts' },
  { repo: 'Infisical/infisical' },
  {
    repo: 'anomalyco/hex',
    credited: {
      title: 'reported a wait of up to 182 ms before each paste, now 0.5 ms',
      url: 'https://github.com/anomalyco/hex/pull/5111',
    },
  },
];

// Picked by hand for the sponsor page. The numbers are from each pull request.
export const brickPrs = [
  {
    number: 384,
    title: 'events deliver 200x faster',
    text: 'a backlog of 3,000 events went from 60 to about 12,000 a second',
  },
  {
    number: 382,
    title: 'deep pages load 100x faster',
    text: 'page 5,800 of a list sorted by time went from 22 ms to 0.2 ms',
  },
  {
    number: 355,
    title: 'better auth on one connection pool',
    text: "brick's database with promises, so auth can join your transactions",
  },
];
