self.addEventListener('push', function(event) {
  let payload = {};
  try {
    payload = event.data ? event.data.json() : {};
  } catch (e) {
    try { payload = JSON.parse(event.data.text()); }
    catch (e2) { payload = { title: 'Notification', body: event.data ? event.data.text() : 'You have a new message.' }; }
  }

  const title = payload.title || 'New Notification';
  const body = payload.body || 'Click to view details.';
  const icon = payload.icon || '/icons/icon-192x192.png';
  const data = { url: payload.url || '/', email: payload.email || null, variant_id: payload.variant_id || null };

  const options = {
    body,
    icon,
    badge: icon,
    data,
    timestamp: Date.now(),
  };

  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener('notificationclick', function(event) {
  event.notification.close();
  const urlToOpen = event.notification.data && event.notification.data.url ? event.notification.data.url : '/';

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function(clientList) {
      for (const client of clientList) {
        if (client.url === urlToOpen && 'focus' in client) return client.focus();
      }
      if (clients.openWindow) return clients.openWindow(urlToOpen);
    })
  );
});

self.addEventListener('pushsubscriptionchange', function(event) {
  console.log('Push subscription changed:', event);
});
