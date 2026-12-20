// Service worker : SEULEMENT les notifs (aucun cache : l'appli se charge toujours depuis le site).
self.addEventListener('push', (e) => {
  const n = e.data ? e.data.json() : { titre: 'Lire l’arabe', corps: '' };
  e.waitUntil(self.registration.showNotification(n.titre, { body: n.corps, icon: 'icones/icone-192.png', badge: 'icones/icone-192.png', data: { url: n.url || './' } }));
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const url = new URL(e.notification.data?.url || './', self.registration.scope).href;
  e.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then((fen) => {
    const f = fen[0];
    return f ? f.navigate(url).then((x) => (x ?? f).focus()) : clients.openWindow(url);
  }));
});
