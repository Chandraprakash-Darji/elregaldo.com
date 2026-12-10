// Set in astro.config.mjs via vite define.
declare const __BUILD__: {
  commit: import('./components/fun/git').BuildCommit;
  shipped: import('./components/fun/github').Shipped | null;
};
