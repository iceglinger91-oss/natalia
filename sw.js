// Service worker de Control Prenatal.
// Guarda la app completa en el equipo para funcionar SIN internet.
// Cuando hay conexión, el navegador compara este archivo con el del servidor; si cambió la
// versión, descarga la nueva en segundo plano y la app muestra "Nueva versión disponible".
// Los datos clínicos NUNCA pasan por aquí: viven en el almacenamiento local del equipo.
const VERSION = '2.8.0-33c1afaba4';
const CACHE = `control-prenatal-${VERSION}`;
// El lector de fotos (≈ 10 MB) se guarda aparte para no descargarlo de nuevo en cada versión
const OCR_CACHE = 'natalia-ocr-v1';
const OCR = ['./ocr/worker.min.js', './ocr/tesseract-core-simd-lstm.wasm.js', './ocr/tesseract-core-lstm.wasm.js', './ocr/spa.traineddata.gz'];
const ARCHIVOS = ['./', './index.html', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './icons/maskable-512.png', './icons/apple-touch-icon.png', './fuentes/fuentes.css', './fuentes/lexend.woff2', './fuentes/lora-600.woff2', './legal/legal.css', './legal/privacidad.html', './legal/terminos.html', './legal/devoluciones.html', './legal/cookies.html', './legal/licencias.html', './legal/textos-licencias.txt'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ARCHIVOS.map((u) => new Request(u, { cache: 'reload' })))));
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith('control-prenatal-') && k !== CACHE) await caches.delete(k);
    await self.clients.claim();
    // descarga del lector en segundo plano (sin bloquear la instalación)
    const oc = await caches.open(OCR_CACHE);
    for (const u of OCR) if (!(await oc.match(u))) await oc.add(new Request(u, { cache: 'reload' })).catch(() => {});
  })());
});

self.addEventListener('message', (e) => {
  if (e.data === 'ACTUALIZAR') self.skipWaiting();
  if (e.data === 'VERSION') e.source?.postMessage({ tipo: 'VERSION', version: VERSION });
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  if (req.mode === 'navigate') {
    // Siempre abre la versión instalada (instantáneo y sin depender de la red).
    // Solo la app se abre desde el equipo; precios, licencia y textos legales tienen su propia página.
    const base = new URL('./', self.location).pathname, ruta = new URL(req.url).pathname;
    const esApp = ruta === base || ruta === base + 'index.html';
    e.respondWith(caches.open(CACHE).then(async (c) => esApp
      ? (await c.match('./index.html')) || fetch(req)
      : fetch(req).catch(async () => (await c.match(req, { ignoreSearch: true })) || Response.error())));
    return;
  }
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    const r = (await c.match(req, { ignoreSearch: true })) || (await (await caches.open(OCR_CACHE)).match(req, { ignoreSearch: true }));
    return r || fetch(req);
  })());
});
