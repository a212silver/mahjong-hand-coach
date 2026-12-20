# Adds the service worker and home-screen tags to an Expo web export.
import sys, os, glob, json, hashlib
d = sys.argv[1]; os.chdir(d)
files = ['/', '/index.html', '/manifest.webmanifest', '/icon-192.png', '/icon-512.png', '/favicon.ico', '/apple-touch-icon.png'] + ['/' + f for f in glob.glob('_expo/**/*.js', recursive=True)]
ver = hashlib.md5(''.join(files).encode()).hexdigest()[:8]
open('sw.js', 'w').write(f"""const CACHE='mjc-{ver}';const FILES={json.dumps(files)};
self.addEventListener('install',e=>{{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))}});
self.addEventListener('activate',e=>{{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))}});
self.addEventListener('fetch',e=>{{if(e.request.method!=='GET')return;
 if(e.request.mode==='navigate'){{e.respondWith(fetch(e.request).catch(()=>caches.match('/index.html')));return}}
 e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request)))}});
""")
h = open('index.html').read()
h = h.replace('<link rel="icon" href="/favicon.ico"/>', '<link rel="icon" href="/favicon.ico"/><link rel="manifest" href="/manifest.webmanifest"/><meta name="theme-color" content="#0e5a43"/><link rel="apple-touch-icon" href="/apple-touch-icon.png"/>')
h = h.replace('</body>', "<script>if('serviceWorker' in navigator){const sw=navigator.serviceWorker,had=!!sw.controller;let done=false;sw.addEventListener('controllerchange',()=>{if(had&&!done){done=true;location.reload()}});addEventListener('load',()=>sw.register('/sw.js',{updateViaCache:'none'}).then(r=>{r.update();setInterval(()=>r.update(),30*60*1000);document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')r.update()})}))}</script>\n</body>")
open('index.html', 'w').write(h)
