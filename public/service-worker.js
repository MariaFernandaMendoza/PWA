// public/service-worker.js - VERSIÓN PRODUCCIÓN
console.log('🛠️ Service Worker cargado - Versión Producción');

const CACHE_NAME = 'pwa-prod-v1';

// 📦 INSTALACIÓN SEGURA
self.addEventListener('install', (event) => {
  console.log('🎯 SW: Instalando versión producción...');
  self.skipWaiting(); // Activar inmediatamente
  
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      // ✅ Solo cachear lo esencial con rutas relativas
      return cache.addAll([
        './offline.html',
        './icons/heart_11113988.png',
        './icons/flower_9591214.png'
      ]);
    })
  );
});

// 🎯 ACTIVACIÓN SEGURA
self.addEventListener('activate', (event) => {
  console.log('🚀 SW: Activado y tomando control en producción');
  event.waitUntil(
    Promise.all([
      self.clients.claim(),
      // Limpiar caches antiguos
      caches.keys().then(cacheNames => {
        return Promise.all(
          cacheNames.map(cacheName => {
            if (cacheName !== CACHE_NAME) {
              console.log('🗑️ Eliminando cache antigua:', cacheName);
              return caches.delete(cacheName);
            }
          })
        );
      })
    ])
  );
});

// 🌐 ESTRATEGIA DE CACHE MEJORADA
self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  
  // ✅ Página offline para navegación
  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request).catch(() => {
        return caches.match('./offline.html');
      })
    );
    return;
  }
  
  // ✅ Cache para recursos estáticos (icons, manifest)
  if (url.pathname.includes('/icons/') || url.pathname.endsWith('manifest.json')) {
    event.respondWith(
      caches.match(event.request).then(response => {
        return response || fetch(event.request).then(networkResponse => {
          // Cachear para futuras requests
          if (networkResponse.ok) {
            caches.open(CACHE_NAME).then(cache => {
              cache.put(event.request, networkResponse.clone());
            });
          }
          return networkResponse;
        });
      })
    );
    return;
  }
  
  // ✅ Para todo lo demás, red primero
  event.respondWith(fetch(event.request));
});

// 🎪 BACKGROUND SYNC SIMPLE
self.addEventListener('sync', (event) => {
  if (event.tag === 'sync-entries') {
    console.log('🔄 SW: Background Sync recibido en producción');
    event.waitUntil(Promise.resolve());
  }
});

// 🔔 NOTIFICACIONES (funcional)
self.addEventListener('push', (event) => {
  console.log('📨 SW: Notificación push recibida en producción');
  
  const options = {
    body: '¡Tu PWA en producción está funcionando!',
    icon: './icons/heart_11113988.png', // ✅ Ruta relativa
    badge: './icons/flower_9591214.png', // ✅ Ruta relativa
    vibrate: [100, 50, 100],
    data: {
      url: self.location.origin // ✅ URL dinámica
    }
  };

  event.waitUntil(
    self.registration.showNotification('Mi PWA - Producción', options)
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const url = event.notification.data?.url || './';
  event.waitUntil(
    self.clients.openWindow(url)
  );
});