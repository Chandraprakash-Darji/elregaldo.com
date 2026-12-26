export const SPONSOR_URL = 'https://github.com/sponsors/Chandraprakash-Darji';

type Sponsor = { name: string; href: string; logo: string; text: string };

export const sponsors: Sponsor[] = [
  {
    name: 'Pixelwand',
    href: 'https://www.pixelwand.io',
    logo: '/experience/pixelwand.webp',
    text: 'the crm i help build. i work there full-time.',
  },
];

// Copied from the GitHub Sponsors listing. Change them there first: GitHub is what people pay against.
export const tiers: { price: string; perk: string }[] = [
  { price: '$5', perk: 'a sponsor badge on your github profile' },
  {
    price: '$25',
    perk: 'your name in the brickkit readme and a small logo on brickkit.dev',
  },
  { price: '$100', perk: 'your logo in the readme and on brickkit.dev' },
  {
    price: '$500',
    perk: 'a large logo in both, priority on your issues and a monthly call with me',
  },
];
