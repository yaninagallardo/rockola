// Rockola ya no es una app instalable. Este archivo reemplaza al service worker
// de las versiones anteriores: borra su caché y se da de baja.
// Se puede borrar cuando todos los que la abrieron hayan vuelto a entrar.
self.addEventListener('install', () => self.skipWaiting())

self.addEventListener('activate', (evento) => {
  evento.waitUntil((async () => {
    // Solo las cachés de Rockola: el dominio se comparte con el resto de Juntados
    const nombres = await caches.keys()
    await Promise.all(nombres.filter((n) => n.endsWith(self.registration.scope)).map((n) => caches.delete(n)))
    await self.registration.unregister()
    const ventanas = await self.clients.matchAll({ type: 'window' })
    ventanas.forEach((v) => v.navigate(v.url))
  })())
})
