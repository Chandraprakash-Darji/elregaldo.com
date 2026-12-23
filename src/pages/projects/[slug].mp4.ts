import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { byteRange } from '../../lib/byte-range';

// On demand because Cloudflare's static files ignore Range, and Safari only plays video from a host that answers it.
export const prerender = false;

export const GET: APIRoute = async ({ params, request }) => {
  const asset = await env.ASSETS.fetch(
    new URL(`/projects/${params.slug}/launch.mp4`, request.url),
  );
  if (!asset.ok) return new Response('Not found', { status: 404 });

  const file = await asset.arrayBuffer();
  const range = byteRange(request.headers.get('range'), file.byteLength);
  const headers = new Headers({
    'Accept-Ranges': 'bytes',
    'Cache-Control': 'public, max-age=86400',
    'Content-Type': 'video/mp4',
  });
  if (range === 'invalid') {
    headers.set('Content-Range', `bytes */${file.byteLength}`);
    return new Response(null, { status: 416, headers });
  }
  if (!range) return new Response(file, { headers });
  const [start, end] = range;
  headers.set('Content-Range', `bytes ${start}-${end}/${file.byteLength}`);
  return new Response(file.slice(start, end + 1), { status: 206, headers });
};
