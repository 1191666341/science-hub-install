'use strict';
const key='hub-install-check-v1';
const urls=['./','manifest.json','check.js','icons/hub-180.png','icons/hub-192.png','icons/hub-512.png','icons/maskable.png'].map(path=>new URL(path,self.registration.scope).href);
self.addEventListener('install',e=>e.waitUntil(caches.open(key).then(c=>c.addAll(urls.map(url=>new Request(url,{credentials:'omit',cache:'reload'}))))));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method!=='GET'||!urls.includes(r.url)||['authorization','apikey','range'].some(h=>r.headers.has(h)))return;
  e.respondWith(fetch(r.url,{credentials:'omit',cache:'no-cache'}).catch(async()=>await (await caches.open(key)).match(r.url)||Response.error()));
});
