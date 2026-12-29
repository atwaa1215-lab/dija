// Cloudflare Worker relay: Easy Orders -> Vercel (dija-dija9.vercel.app)
const TARGET_BASE = 'https://dija-dija9.vercel.app';

export default {
  async fetch(request) {
    const incomingUrl = new URL(request.url);
    const targetPath =
      incomingUrl.pathname === '/' || incomingUrl.pathname === ''
        ? '/api/webhook'
        : incomingUrl.pathname;
    const targetUrl = `${TARGET_BASE}${targetPath}${incomingUrl.search}`;

    const headers = new Headers();
    for (const [k, v] of request.headers.entries()) {
      const lower = k.toLowerCase();
      if (
        lower === 'host' ||
        lower === 'content-length' ||
        lower.startsWith('cf-') ||
        lower.startsWith('x-forwarded-') ||
        lower === 'x-real-ip'
      ) {
        continue;
      }
      headers.set(k, v);
    }

    const body =
      request.method === 'GET' || request.method === 'HEAD'
        ? undefined
        : await request.arrayBuffer();

    const upstream = await fetch(targetUrl, {
      method: request.method,
      headers,
      body,
      redirect: 'manual',
    });

    const respHeaders = new Headers(upstream.headers);
    respHeaders.set('x-relay', 'cloudflare-worker');
    return new Response(upstream.body, {
      status: upstream.status,
      statusText: upstream.statusText,
      headers: respHeaders,
    });
  },
};
