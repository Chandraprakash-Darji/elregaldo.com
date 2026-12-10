import designMd from '@/content/design.md?raw';

// On demand so the noindex header survives; Vercel drops headers from prerendered files.
export const prerender = false;

export function GET() {
  return new Response(designMd, {
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      'X-Robots-Tag': 'noindex',
    },
  });
}
