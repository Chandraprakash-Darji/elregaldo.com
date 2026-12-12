// Set in astro.config.mjs via vite define.
declare const __BUILD__: {
  shipped: import('./components/fun/github').Shipped | null;
};
