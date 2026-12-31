// Set in astro.config.mjs via vite define.
declare const __BUILD__: {
  shipped: import('./components/fun/github').Shipped | null;
  contributions: import('./components/fun/github').ContributionRow[];
};

// Set by FramesLightbox.astro, called by the frames page.
interface Window {
  __openFramesLightbox?: (i: number) => void;
}
