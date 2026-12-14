// On demand because Cloudflare sends /sitemap.xml to the worker before its _redirects rule.
export const prerender = false;

export function GET({ url }: { url: URL }) {
  return Response.redirect(new URL('/sitemap-index.xml', url), 308);
}
