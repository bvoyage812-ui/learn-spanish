/* Keeps a full copy of the site on the device, so the Home Screen app opens without internet.
   pages.js starts this as sw.js?v=NUMBER, with the same number as the links in index.html.
   Raising those numbers is all a new version needs: the files to keep are read from index.html,
   the style sheets and features.js. Only a new recording has to be added by name below. */
'use strict';
const CACHE = 'hola-' + new URL(self.location).searchParams.get('v');
const WORDS = 'amigo anyo azul caballo cama casa cinco espanyol foto gracias guitarra hijo hola hotel isla leche llave luna mapa mesa ninya ocho perro si silla sol tierra uno verde zapato'.split(' ');
const AUDIO = [...'aeiou'].map(v => 'vowels/' + v).concat(WORDS.map(w => 'es-LA/' + w), WORDS.map(w => 'es-ES/' + w));
const HOME = new URL('./', self.location).href;
const at = path => new URL(path, HOME).href;
const KEPT = /\/(audio|fonts)\/|\/words\.js/; // big files that rarely change: carried over between versions when the address is the same

async function download(cache, url) {
  const reply = await fetch(url, { cache: 'reload' });
  if (!reply.ok) throw new Error(url + ' ' + reply.status);
  await cache.put(url, reply.clone());
  return reply;
}
async function keep(cache, url) {
  if (await cache.match(url)) return;
  const have = await caches.match(url);
  await (have ? cache.put(url, have) : download(cache, url));
}

self.addEventListener('install', event => event.waitUntil((async () => {
  self.skipWaiting();
  const cache = await caches.open(CACHE);
  const page = await (await download(cache, HOME)).text();
  const files = [...page.matchAll(/(?:href|src)="([\w./-]+\.(?:css|js|png|webmanifest)(?:\?v=\d+)?)"/g)].map(m => at(m[1]));
  const texts = {};
  await Promise.all(files.map(async url => { const reply = await download(cache, url); if (/\.css|features\.js/.test(url)) texts[url] = await reply.text(); }));
  const all = Object.values(texts).join('\n');
  const inside = [...new Set([...all.matchAll(/url\(([\w./-]+\.(?:svg|jpg|png|woff2)(?:\?v=\d+)?)\)/g)].map(m => at(m[1])))];
  await Promise.all(inside.map(url => KEPT.test(url) ? keep(cache, url) : download(cache, url)));
  // The app works without these, so one failed download here must not stop the rest. A missing one is fetched when it is used.
  const mp3 = (all.match(/\.mp3(?:\?v=\d+)?/) || ['.mp3'])[0], list = (all.match(/words\.js(?:\?v=\d+)/) || ['words.js'])[0];
  await Promise.allSettled([at(list), ...AUDIO.map(name => at('audio/' + name + mp3))].map(url => keep(cache, url)));
})()));

self.addEventListener('activate', event => event.waitUntil((async () => {
  for (const name of await caches.keys()) if (name.startsWith('hola-') && name !== CACHE) await caches.delete(name);
  await self.clients.claim();
})()));

// The page itself: the newest from the website, or our copy when there is no answer within 3 seconds.
async function openPage(request) {
  const saved = await (await caches.open(CACHE)).match(HOME);
  const online = fetch(request.url, { cache: 'no-cache' });
  if (!saved) return online;
  const late = new Promise(resolve => setTimeout(resolve, 3000));
  const reply = await Promise.race([online.catch(() => null), late]);
  return reply && reply.ok ? reply : saved;
}
async function openFile(request) {
  const cache = await caches.open(CACHE);
  let reply = await cache.match(request.url);
  if (!reply) {
    if (!KEPT.test(request.url)) return fetch(request);
    reply = await download(cache, request.url);
  }
  // iPhones ask for sound in pieces and refuse to play it unless they get exactly the piece they asked for.
  const range = /^bytes=(\d+)-(\d*)$/.exec(request.headers.get('range') || '');
  if (!range) return reply;
  const body = await reply.arrayBuffer(), from = Number(range[1]), to = Math.min(range[2] ? Number(range[2]) : Infinity, body.byteLength - 1);
  if (from > to) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${body.byteLength}` } });
  return new Response(body.slice(from, to + 1), { status: 206, headers: {
    'Content-Type': reply.headers.get('Content-Type') || 'audio/mpeg', 'Accept-Ranges': 'bytes',
    'Content-Length': String(to - from + 1), 'Content-Range': `bytes ${from}-${to}/${body.byteLength}` } });
}
self.addEventListener('fetch', event => {
  const { request } = event, url = new URL(request.url);
  if (request.method !== 'GET' || !url.href.startsWith(HOME)) return;
  const isHome = url.pathname === new URL(HOME).pathname || url.pathname.endsWith('/index.html');
  if (isHome) { if (request.mode === 'navigate') event.respondWith(openPage(request)); return; } // the update check in pages.js must reach the website
  event.respondWith(openFile(request));
});
