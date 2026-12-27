#!/usr/bin/env python3
"""Fabrique la version téléphone (application web installable) du grimoire.

Lit grimoire/index.html (la page de Claude) et écrit grimoire/app/ :
index.html adapté, manifest, service worker. Les polices et icônes
sont déjà dans app/fonts et app/icons. À relancer après chaque changement
de grimoire/index.html, puis redéployer le dossier app/.
"""
import hashlib, pathlib, re

here = pathlib.Path(__file__).resolve().parent
app = here / 'app'
s = (here / 'index.html').read_text()

def rep(a, b):
    global s
    assert s.count(a) == 1, a[:70]
    s = s.replace(a, b)

# ce qui ne sert que dans Claude
s = re.sub(r'<script type="application/json" id="claude-artifacts-manifest">.*?</script>\n', '', s, count=1)
s = re.sub(r'<meta name="claude:search"[^>]*>\n', '', s, count=1)
s = re.sub(r'<script type="module">const h=self\.claude\?\.hot.*?</script>', '', s, count=1, flags=re.S)
# polices locales (hors ligne)
s = re.sub(r'<link rel="preconnect" href="https://fonts.googleapis.com">\n<link href="https://fonts.googleapis.com/[^"]*" rel="stylesheet">\n', '', s, count=1)
fonts = (app / 'fonts' / 'fonts.css').read_text().replace('url(fonts/', 'url(fonts/')
rep('<style>', '<style>\n' + fonts + '\n')
# en-tête d'application
rep('<meta name="viewport" content="width=device-width, initial-scale=1">', '''<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#f6f2eb">
<meta name="color-scheme" content="light">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="default">
<meta name="apple-mobile-web-app-title" content="Grimoire">
<meta name="robots" content="noindex">
<link rel="manifest" href="manifest.webmanifest">
<link rel="icon" href="icons/icon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="icons/apple-touch-icon.png">''')
# encoches et barre d'état
rep('</style>', '''
/* application : zones sûres */
html{background:#f6f2eb}
body{-webkit-tap-highlight-color:transparent;overscroll-behavior-y:none}
.band.panel,#aujourdhui{padding-top:calc(clamp(30px,4.5vw,64px) + env(safe-area-inset-top,0px))}
header.band{padding-top:calc(clamp(30px,4.5vw,64px) + env(safe-area-inset-top,0px))}
footer{padding-bottom:calc(30px + env(safe-area-inset-bottom,0px))}
.swtoast{bottom:calc(22px + env(safe-area-inset-bottom,0px))}
html{scroll-padding-top:calc(70px + env(safe-area-inset-top,0px))}
</style>''')
# voix du téléphone à la place de celle de Claude, et service worker
shim = '''<script>
if (!window.claude) {
 const syn = window.speechSynthesis;
 const tts = syn && {
  speak: (t, o = {}) => new Promise(res => { const u = new SpeechSynthesisUtterance(t); u.lang = 'fr-FR'; u.rate = o.rate || .9; const v = syn.getVoices().find(v => /^fr/i.test(v.lang)); if (v) u.voice = v; u.onend = u.onerror = () => res(); syn.speak(u); }),
  stop: () => syn.cancel(), pause: () => syn.pause(), resume: () => syn.resume()
 };
 window.claude = {use: async k => k === 'tts' ? tts || null : null};
}
if ('serviceWorker' in navigator) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
</script>
'''
rep('<script>\n{\nconst $ = id', shim + '<script>\n{\nconst $ = id')
s = s.replace('<title>Mon grimoire</title>', '<title>Grimoire</title>')
(app / 'index.html').write_text(s)

(app / 'manifest.webmanifest').write_text('''{
 "name": "Mon grimoire",
 "short_name": "Grimoire",
 "description": "Lune, cycle, oracle, rituels, yoga, cuisine, potions et sabbats.",
 "lang": "fr",
 "start_url": "./",
 "scope": "./",
 "display": "standalone",
 "orientation": "portrait",
 "background_color": "#f6f2eb",
 "theme_color": "#f6f2eb",
 "icons": [
  {"src": "icons/icon-192.png", "sizes": "192x192", "type": "image/png"},
  {"src": "icons/icon-512.png", "sizes": "512x512", "type": "image/png"},
  {"src": "icons/maskable-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable"}
 ]
}
''')
files = ['./', 'index.html', 'manifest.webmanifest', 'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png', 'icons/maskable-512.png'] + ['fonts/' + p.name for p in sorted((app / 'fonts').glob('*.woff2'))]
ver = hashlib.sha256(s.encode()).hexdigest()[:10]
(app / 'sw.js').write_text(f'''const V = 'grimoire-{ver}', FILES = {files!r};
self.addEventListener('install', e => {{ e.waitUntil(caches.open(V).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); }});
self.addEventListener('activate', e => {{ e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); }});
self.addEventListener('fetch', e => {{
 if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
 if (e.request.mode === 'navigate') {{ e.respondWith(fetch(e.request).then(r => {{ const c = r.clone(); caches.open(V).then(x => x.put('index.html', c)); return r; }}).catch(() => caches.match('index.html'))); return; }}
 e.respondWith(caches.match(e.request).then(r => r || fetch(e.request)));
}});
''')
(app / 'netlify.toml').write_text('''[[headers]]
  for = "/sw.js"
  [headers.values]
    Cache-Control = "no-cache"
[[headers]]
  for = "/manifest.webmanifest"
  [headers.values]
    Content-Type = "application/manifest+json"
[[headers]]
  for = "/*"
  [headers.values]
    X-Robots-Tag = "noindex"
''')
print('ok', ver)
