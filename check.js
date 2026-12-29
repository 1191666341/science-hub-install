'use strict';
const el=id=>document.getElementById(id);
const say=(id,text)=>el(id).textContent=text;
const standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone;
say('mode',standalone?'独立窗口':'浏览器');
if(standalone){
  say('title','已从主屏幕打开');
  say('tip','请确认能看到独立图标，页面上没有浏览器地址栏。可在下方测试网络。');
}else if(/Android/.test(navigator.userAgent)){
  say('tip','在 Chrome 右上角菜单中，选择「添加到主屏幕」→「安装」。安装后从桌面打开「HUB 测试」。仅创建快捷方式不算安装成功。');
}else if(!/iPhone|iPod|iPad/.test(navigator.userAgent)&&navigator.maxTouchPoints<2){
  say('tip','请在手机上打开此页。iPhone 用 Safari 分享菜单添加到主屏幕，Android 用 Chrome 菜单安装。');
}
addEventListener('beforeinstallprompt',e=>{
  e.preventDefault();
  if(standalone)return;
  el('install').hidden=false;
  el('install').onclick=async()=>{el('install').hidden=true;await e.prompt()};
});
fetch('manifest.json').then(r=>r.json()).then(m=>say('manifest',m.display==='standalone'?'支持独立窗口':'请检查')).catch(()=>say('manifest','读取失败'));
async function check(){
  const path=new URL('./',location.href).href;
  try{
    const reg=await navigator.serviceWorker.register('./sw.js');
    await navigator.serviceWorker.ready;
    say('worker',reg.scope===path&&reg.active?'已激活':'范围待核对');
    const cache=await caches.open('hub-install-check-v1');
    say('assets',await cache.match(path)?'已保存离线页':'未保存');
  }catch{
    say('worker','未能激活');
    say('assets','未确认');
  }
}
setTimeout(()=>{for(const k of ['worker','manifest','assets'])if(el(k).textContent==='检查中')say(k,'等待超时')},15000);
check();
addEventListener('load',()=>setTimeout(()=>{
  const n=performance.getEntriesByType('navigation')[0];
  if(!n||!n.loadEventEnd)return;
  say('load','本次打开 · 首字节 '+Math.round(n.responseStart)+' ms，整页 '+Math.round(n.loadEventEnd)+' ms。可能含本地缓存。');
},100));
el('speed').onclick=async()=>{
  el('speed').disabled=true;
  const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),20000);
  say('result','正在读取图标…');
  try{
    const t=performance.now(), r=await fetch('icons/hub-512.png?speed='+Date.now(),{cache:'no-store',credentials:'omit',signal:controller.signal});
    const first=performance.now()-t;
    const data=new Uint8Array(await r.arrayBuffer()), total=performance.now()-t;
    if(!r.ok||data.length!==194825||data[0]!==137||data[1]!==80)throw Error();
    say('result','图标响应 '+Math.round(first)+' ms，下载共 '+Math.round(total)+' ms，平均 '+Math.round(data.length*1000/1024/total)+' KiB/s。');
  }catch{say('result','未收到完整图标。请确认网络后重试。')}
  finally{clearTimeout(timeout);el('speed').disabled=false;}
};
