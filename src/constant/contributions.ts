export type Contribution = {
  /** owner/name on GitHub */
  repo: string;
  /** PR number to show. Without it, the row shows the newest merged PR. */
  highlight?: number;
};

// Projects of other people. A repo shows up on the home page once it has a merged PR.
export const contributions: Contribution[] = [
  { repo: 'crabrowser/cra', highlight: 2194 },
  { repo: 'oblien/openship' },
  { repo: 'Dokploy/dokploy' },
  { repo: 'lucid-softworks/lumen' },
  { repo: 'Effect-TS/effect' },
  { repo: 'aidenybai/tla-ts' },
  { repo: 'Infisical/infisical' },
];
