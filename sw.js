/* Nomenclador Don Bosco - funcionamiento offline
   IMPORTANTE: cada vez que actualices data.js, script.js, style.css o
   index.html, cambiá el número de versión de abajo (v1 -> v2, v3...).
   Así los celulares descargan la versión nueva y no quedan con la vieja. */
const CACHE = 'nomenclador-v12';

const ARCHIVOS = [
    './',
    './index.html',
    './style.css',
    './script.js',
    './data.js',
    './manifest.json',
    './img/logo.ico',
    './img/logo.webp',
    './img/logodb.png',
    './img/splash.png',
    './img/escudo.webp',
    './img/policia.webp',
    './img/seguridad.webp',
    './img/advertencia.webp',
    './img/codigo.webp',
    'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css'
];

self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE).then((cache) =>
            // Uno por uno: si falta una imagen, no se cae toda la instalación
            Promise.allSettled(ARCHIVOS.map((url) => cache.add(url)))
        ).then(() => self.skipWaiting())
    );
});

self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys()
            .then((claves) => Promise.all(
                claves.filter((c) => c !== CACHE).map((c) => caches.delete(c))
            ))
            .then(() => self.clients.claim())
    );
});

self.addEventListener('fetch', (event) => {
    const req = event.request;
    if (req.method !== 'GET') return;

    const url = new URL(req.url);

    // Mapa de Google, PDF de Drive, etc.: siempre por red, nunca cachear
    const esPropio = url.origin === self.location.origin;
    const esFontAwesome = url.hostname === 'cdnjs.cloudflare.com';
    if (!esPropio && !esFontAwesome) return;

    const esCodigo = /\.(html|js|css|json)$/.test(url.pathname) || req.mode === 'navigate';

    if (esCodigo) {
        // Red primero: si hay señal, siempre la versión más nueva.
        // Sin señal, se usa la copia guardada.
        event.respondWith(
            fetch(req)
                .then((resp) => {
                    const copia = resp.clone();
                    caches.open(CACHE).then((cache) => cache.put(req, copia));
                    return resp;
                })
                .catch(() => caches.match(req, { ignoreSearch: true })
                    .then((guardado) => guardado || caches.match('./index.html')))
        );
    } else {
        // Imágenes e íconos: caché primero, más rápido y anda offline
        event.respondWith(
            caches.match(req, { ignoreSearch: true }).then((guardado) =>
                guardado || fetch(req).then((resp) => {
                    const copia = resp.clone();
                    caches.open(CACHE).then((cache) => cache.put(req, copia));
                    return resp;
                })
            )
        );
    }
});
