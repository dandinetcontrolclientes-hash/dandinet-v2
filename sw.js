// SERVICE WORKER: guarda la app en el celular para que ABRA SIN INTERNET.
// La lista de archivos y la versión las pone vite.config.ts al armar la app.
const VERSION = 'dandinet2-84087319491a';
const ARCHIVOS = ["./","./assets/browser-ChWMfQYt.js","./assets/browser-DVAD2FHf.js","./assets/html2canvas-Cj9-VLNI.js","./assets/index-DV3iYAjZ.css","./assets/index-ymiKPhqs.js","./assets/index.es-DGOoyJGG.js","./assets/leaflet-Ds4Udj8m.css","./assets/leaflet-DvLj2VB9.js","./assets/lector-voucher-Dgl8VYAH.js","./assets/pdf-CX03Kmi0.js","./assets/purify.es-BKhw-OoW.js","./assets/src-Bq0kFtYP.js","./assets/src-Cx97wR-e.js","./assets/web-DWPNI5tz.js","./icons/apple-touch-icon-180.png","./icons/bancos/banbif-ico.png","./icons/bancos/bbva-ico.png","./icons/bancos/bcp-ico.png","./icons/bancos/bn-ico.png","./icons/bancos/cajaarequipa-ico.png","./icons/bancos/cajacusco-ico.png","./icons/bancos/cajahuancayo-ico.png","./icons/bancos/interbank-ico.png","./icons/bancos/mibanco-ico.png","./icons/bancos/pichincha-ico.png","./icons/bancos/plin-ico.png","./icons/bancos/scotiabank-ico.png","./icons/bancos/yape-ico.png","./icons/favicon-32.png","./icons/icono-192.png","./icons/icono-512.png","./icons/icono-maskable-512.png","./img/arte/christmas_tree.webp","./img/arte/deer.webp","./img/arte/house_with_garden.webp","./img/arte/money_bag.webp","./img/arte/open_mailbox_with_raised_flag.webp","./img/arte/party_popper.webp","./img/arte/santa_claus.webp","./img/arte/satellite_antenna.webp","./img/arte/shield.webp","./img/arte/sled.webp","./img/arte/snowman.webp","./img/arte/wrapped_gift.webp","./img/intro-1920.webp","./img/intro-960.webp","./img/intro-logo.webp","./index.html","./js/intro.js","./js/tema.js","./manifest.webmanifest"];
// Otras apps del mismo dominio (la V1 en GitHub Pages) comparten este almacén: cada una borra solo lo suyo.
const MIO = 'dandinet2-';
// el día del cambio la V2 ocupa la dirección de la V1: ahí sí se quita lo que dejó
const HEREDADO = self.registration.scope.endsWith('/dandinet-app/') ? 'dandinet-v' : MIO;
// lector de fotos: pesa 6 MB, se guarda la primera vez que se usa y no se borra con cada versión
const LECTOR = 'dandinet2-lector-7';

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches
      .open(VERSION)
      .then((c) => c.addAll(ARCHIVOS.map((f) => new Request(f, { cache: 'reload' }))))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((ks) =>
        Promise.all(
          ks
            .filter((k) => (k.startsWith(MIO) || k.startsWith(HEREDADO)) && k !== VERSION && k !== LECTOR)
            .map((k) => caches.delete(k)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

// aviso tocado: abre (o trae al frente) la app en la pantalla del aviso
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const destino = './' + (e.notification.data?.url ?? '');
  e.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((ventanas) => {
      const [v] = ventanas;
      if (!v) return self.clients.openWindow(destino);
      v.navigate(destino).catch(() => {});
      return v.focus();
    }),
  );
});

// solo archivos de la propia app, primero lo guardado; el servidor y los mapas siempre van a internet
self.addEventListener('fetch', (e) => {
  const { method, url, mode } = e.request;
  if (method !== 'GET' || !url.startsWith(self.registration.scope) || url.includes('/api')) return;
  e.respondWith(
    caches
      .match(mode === 'navigate' ? './index.html' : e.request, { ignoreSearch: true })
      .then((guardado) => guardado ?? traer(e.request, url.includes('/lector/') ? LECTOR : VERSION, mode)),
  );
});

// lo que falta (el lector, o todo si la V1 vació el almacén al actualizarse) se baja y se vuelve a guardar
async function traer(pedido, almacen, modo) {
  const r = await fetch(pedido);
  if (r.ok && r.type === 'basic') {
    const copia = r.clone();
    caches
      .open(almacen)
      .then((c) => c.put(modo === 'navigate' ? './index.html' : pedido, copia))
      .catch(() => {});
  }
  return r;
}
