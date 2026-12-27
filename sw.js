/* Offline Speicher von Firnspur */
const V='firn-v23',APP=V+'-app',RT='firn-kacheln',OFF='firn-offline';let save=false;
const CDN='https://cdn.jsdelivr.net/npm/cesium@1.130.0/Build/Cesium/';
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(APP).then(c=>c.addAll(['./','manifest.webmanifest','icon-192.png','icon-512.png',CDN+'Cesium.js'])))});
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('firn-v')&&k!==APP)await caches.delete(k);await self.clients.claim()})()));
self.addEventListener('message',e=>{if('save'in e.data)save=!!e.data.save;if(e.data.clear)e.waitUntil(caches.delete(OFF))});
const TILE=/^https:\/\/(wmts\.geo\.admin\.ch|3d\.geo\.admin\.ch|tiles\.mapterhorn\.com|cdn\.jsdelivr\.net|fonts\.gstatic\.com|fonts\.googleapis\.com)\//,API=/^https:\/\/(aws\.slf\.ch|snow-maps-hs\.slf\.ch|api3\.geo\.admin\.ch|api\.open-meteo\.com|overpass-api\.de|wms\.geo\.admin\.ch)\//;
let puts=0;const put=async(n,r,s)=>{try{const c=await caches.open(n);await c.put(r,s);if(n===RT&&++puts%200===0){const k=await c.keys();for(const q of k.slice(0,Math.max(0,k.length-2500)))await c.delete(q)}}catch{}};
/* Beim Speichern wird jede Antwort dauerhaft abgelegt, auch wenn sie schon im normalen Speicher liegt */
const tile=async(e,q)=>{const o=await caches.open(OFF);let h=await o.match(q);if(h)return h;h=await caches.match(q);if(h){if(save)e.waitUntil(put(OFF,q,h.clone()));return h}const r=await fetch(q);if(r.ok)e.waitUntil(put(/jsdelivr|fonts/.test(q.url)?APP:save?OFF:RT,q,r.clone()));return r};
const api=async(e,q)=>{try{const r=await fetch(q);if(r.ok)e.waitUntil(put(save?OFF:RT,q,r.clone()));return r}catch(x){const h=await caches.match(q);if(h)return h;throw x}};
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET')return;const u=new URL(q.url);if(u.origin===location.origin)return e.respondWith((async()=>{try{const r=await fetch(q);if(r.ok)e.waitUntil(put(APP,q.mode==='navigate'?'./':q,r.clone()));return r}catch(x){const h=await caches.match(q.mode==='navigate'?'./':q);if(h)return h;throw x}})());if(/3d\.geo\.admin\.ch.*(layer|tileset)\.json/.test(q.url))return e.respondWith(api(e,q));if(TILE.test(q.url))e.respondWith(tile(e,q));else if(API.test(q.url))e.respondWith(api(e,q))});
