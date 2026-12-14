// On demand because Cloudflare sends /sitemap.xml to the worker before its _redirects rule.
// Vercel's canonical route answers first there, so this only runs on Cloudflare.
export const prerender = false;

export function GET({ url }: { url: URL }) {
  return Response.redirect(new URL('/sitemap-index.xml', url), 308);
}
