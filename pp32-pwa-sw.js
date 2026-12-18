/* PP32 pilot – intentionally online only. No Cache Storage, API or PDF caching. */
self.addEventListener('install', event => event.waitUntil(self.skipWaiting()));
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));
self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  const root = new URL(self.registration.scope);
  if (request.method !== 'GET' || request.mode !== 'navigate' ||
      url.origin !== root.origin ||
      (url.pathname !== root.pathname && url.pathname !== root.pathname + 'index.html')) return;
  event.respondWith(fetch(request, {cache:'no-store'}).catch(() => new Response(
    '<!doctype html><html lang="sr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>PP32 – Nema interneta</title><style>body{font:16px system-ui;margin:0;padding:36px;color:#102b46;background:#f6f8fb}main{max-width:420px;margin:12vh auto}a{display:inline-block;background:#102b46;color:#fff;padding:13px 19px;border-radius:9px;text-decoration:none}</style><main><h1>PP32</h1><h2>Nema internet veze</h2><p>Za pristup projektima i dokumentaciji potrebna je internet veza.</p><a href="./">Pokušaj ponovo</a></main></html>',
    {status:503,headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'}}
  )));
});
