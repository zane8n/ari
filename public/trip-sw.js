/*
 * The trip app's service worker. It exists so Android can install the
 * tracker as an app, and to show a calm offline page instead of the
 * browser's dinosaur. It deliberately caches nothing: every trip page and
 * API response is private and must always come fresh from the server.
 */
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

const OFFLINE_PAGE = `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#fbf2f8">
<title>Trip</title><style>
body{margin:0;min-height:100svh;display:flex;align-items:center;justify-content:center;background:#fbf2f8;color:#2b1830;font:16px/1.5 Georgia,serif;text-align:center;padding:24px}
p{max-width:22em}small{display:block;margin-top:8px;color:#7a6482;font-family:system-ui,sans-serif}
button{margin-top:20px;border:0;border-radius:999px;padding:12px 22px;background:#2b1830;color:#fbf2f8;font:600 14px system-ui,sans-serif}
</style></head><body><div><p><em>No signal right now.</em></p>
<small>Nothing is lost. Logs and notes save once you're back online.</small>
<button onclick="location.reload()">Try again</button></div></body></html>`;

self.addEventListener("fetch", (event) => {
  if (event.request.mode !== "navigate") return;
  event.respondWith(
    fetch(event.request).catch(
      () => new Response(OFFLINE_PAGE, { status: 503, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } }),
    ),
  );
});
