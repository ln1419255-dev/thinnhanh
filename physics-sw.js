/* ThiNhanh - cache offline cho 5 đề Khí lí tưởng đầu tiên của BỘ ĐỀ 2.
   Cài đặt khi thiết bị đang có mạng; sau đó physics.html có thể mở lại khi offline. */
"use strict";
const CACHE_NAME="thinnhanh-physics-offline-five-v1";
const PRECACHE=[
 "./physics.html",
 "./physics_ch2_gzip_1.js",
 "./physics_ch2_gzip_2.js",
 "./physics_ch2_gzip_3.js",
 "./physics_ch2_gzip_4.js",
 "./physics_ch2_gzip_5.js",
 "./physics_ch2_corrections.js",
 "./physics_ch2_explanations.js",
 "./physics_ch2_explanations_extra.js",
 "./physics_ch2_bundle2_data_01.js",
 "./physics_ch2_bundle2_data_02.js",
 "./physics_ch2_bundle2_data_03.js",
 "./physics_ch2_bundle2_data_04.js",
 "./physics_ch2_bundle2_data_05.js",
 "./physics_ch2_bundle2_data_06.js",
 "./physics_ch2_bundle2_data_07.js",
 "./physics_ch2_bundle2_data_08.js",
 "./physics_ch2_bundle2_data_09.js",
 "./physics_ch2_bundle2_data_10.js",
 "./physics_ch2_bundle2_data_11.js",
 "./physics_ch2_bundle2_data_12.js",
 "./physics_ch2_bundle2_data_13.js",
 "./physics_ch2_bundle2_loader.js",
 "./physics_ch2_bundle2_figures_map.js",
 "./physics_question_figure.js",
 "./physics_lung_oxygen_figure.js",
 "./physics_b2_sprite_1_q65.webp",
 "./assets/thinnhanh-logo.svg"
];

self.addEventListener("install",event=>{
 event.waitUntil((async()=>{
  const cache=await caches.open(CACHE_NAME);
  await cache.addAll(PRECACHE);
  await self.skipWaiting();
 })());
});

self.addEventListener("activate",event=>{
 event.waitUntil((async()=>{
  const keys=await caches.keys();
  await Promise.all(keys.filter(key=>key.startsWith("thinnhanh-physics-offline-")&&key!==CACHE_NAME).map(key=>caches.delete(key)));
  await self.clients.claim();
 })());
});

self.addEventListener("fetch",event=>{
 const request=event.request;
 if(request.method!=="GET")return;
 const url=new URL(request.url);
 if(url.origin!==self.location.origin)return;
 const base=new URL("./",self.registration.scope);
 if(!url.pathname.startsWith(base.pathname))return;

 event.respondWith((async()=>{
  try{
   const response=await fetch(request);
   if(response&&response.ok){
    const cache=await caches.open(CACHE_NAME);
    cache.put(request,response.clone()).catch(()=>{});
   }
   return response;
  }catch(error){
   const cached=await caches.match(request,{ignoreSearch:true});
   if(cached)return cached;
   if(request.mode==="navigate"){
    const fallback=await caches.match(new URL("./physics.html",self.registration.scope).href);
    if(fallback)return fallback;
   }
   return new Response("Tệp này chưa được lưu để dùng offline. Hãy kết nối mạng và nhấn “Tải 5 đề offline” trên ThiNhanh.",{
    status:503,headers:{"Content-Type":"text/plain; charset=utf-8"}
   });
  }
 })());
});
