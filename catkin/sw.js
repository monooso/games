// Only cache Catkin's public assets. Progress stays in localStorage.
const root = self.registration.scope
const prefix = 'catkin-' + root + '-'
const version = prefix + 'v1'
const assets = ['','manifest.webmanifest','catkin-192.png','catkin-512.png','catkin-maskable.png','apple-touch-icon.png'].map(file=>root+file)
self.addEventListener('install', event => {
  event.waitUntil((async()=>{
    const cache = await caches.open(version)
    await cache.addAll(assets.map(url=>new Request(url,{cache:'reload'})))
    await self.skipWaiting()
  })())
})
self.addEventListener('activate', event => {
  event.waitUntil((async()=>{
    for(const key of await caches.keys()){
      if(key.startsWith(prefix) && key!==version) await caches.delete(key)
    }
    await self.clients.claim()
  })())
})
self.addEventListener('fetch', event => {
  const request=event.request
  if(request.method!=='GET')return
  const url=new URL(request.url)
  url.hash=''
  url.search=''
  const key=url.href===root+'index.html'?root:url.href
  if(!assets.includes(key))return
  // Check for updates on launch. Fall back to the last working copy offline.
  event.respondWith((async()=>{
    const cache=await caches.open(version)
    try{
      const response=await fetch(request)
      if(response.ok && !response.redirected && (key!==root || response.headers.get('content-type')?.includes('text/html'))){
        try{await cache.put(key,response.clone())}catch{}
        return response
      }
      return await cache.match(key)||response
    }catch{
      return await cache.match(key)||Response.error()
    }
  })())
})
