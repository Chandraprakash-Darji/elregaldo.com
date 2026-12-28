// The site's data is written in lowercase. The haldi skin shows it in sentence case.
const NAMES = [
  'I',
  'AI',
  'API',
  'CRM',
  'DMs',
  'JS',
  'PNG',
  'RSS',
  'SQL',
  'UI',
  'Brick',
  'Bun',
  'Effect backend',
  'JavaScript',
  'Kafka',
  'MariaDB',
  'MySQL',
  'Pixelwand',
  'Postgres',
  'Python',
  'Redis',
  'TypeScript',
];
const byLower = new Map(NAMES.map((n) => [n.toLowerCase(), n]));
// Not inside a domain or email (`brick.dev`). `i` also matches in `i’m`, and names split by a slash both match.
const pattern = new RegExp(
  `(?<![\\w@.-])(${NAMES.join('|')})(?![\\w@-]|\\.\\w)`,
  'gi',
);

/** "our crm runs on bun. i like it" -> "Our CRM runs on Bun. I like it" */
export const sentenceCase = (text: string) =>
  text
    .replace(pattern, (m) => byLower.get(m.toLowerCase()) ?? m)
    .replace(
      /(^|[.?!]\s+)([a-z])/g,
      (_, before, letter) => before + letter.toUpperCase(),
    );
