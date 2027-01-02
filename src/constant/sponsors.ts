export const SPONSOR_URL = 'https://github.com/sponsors/Chandraprakash-Darji';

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

/** Off for now. Turn it on to show the empty logo places again. */
export const showSlots: boolean = false;

/** The empty logo places on the sponsor and project pages. A higher tier gets a wider one. */
export const slots = [
  { name: 'large logo', price: '$500 a month' },
  { name: 'logo', price: '$100 a month' },
  { name: 'small logo', price: '$25 a month' },
];
