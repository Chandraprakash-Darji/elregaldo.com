// Set in astro.config.mjs via vite define.
declare const __BUILD__: {
  contributions: import('./components/fun/github').ContributionRow[];
  pullRequests: import('./components/fun/github').PullRequestRow[];
};

// Set by FramesLightbox.astro, called by the frames page.
interface Window {
  __openFramesLightbox?: (i: number) => void;
}
