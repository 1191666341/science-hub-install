'use strict';
const key='hub-install-check-v1';
const urls=['./','manifest.json','check.js','icons/hub-180.png','icons/hub-192.png','icons/hub-512.png','icons/maskable.png'].map(path=>new URL(path,self.registration.scope).href);

// A local fallback avoids relying on several separate connections during install.
const offline='<!DOCTYPE html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>SCIENCE HUB · 离线测试</title><body style="font:17px/1.7 system-ui;padding:15vh 7vw;color:#112958;background:#f4f7fc"><b style="color:#195cd5">SCIENCE HUB</b><h1>暂时无法连接</h1><p>已打开安装测试的离线页。联网后可重新检测安装状态和速度。</p><a href="./">重新连接</a></body></html>';
self.addEventListener('install',e=>e.waitUntil(caches.open(key).then(c=>c.put(urls[0],new Response(offline,{headers:{'Content-Type':'text/html; charset=utf-8'}})))));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method!=='GET'||!urls.includes(r.url)||['authorization','apikey','range'].some(h=>r.headers.has(h)))return;
  e.respondWith((async()=>{
    const cache=await caches.open(key);
    try {
      const res=await fetch(r.url,{credentials:'omit',cache:'no-cache'});
      if(r.url!==urls[0]&&res.status===200&&!res.redirected&&!/private|no-store/i.test(res.headers.get('cache-control')||'')){
        try{await cache.put(r.url,res.clone())}catch{}
      }
      return res;
    }catch{return await cache.match(r.url)||Response.error()}
  })());
});
