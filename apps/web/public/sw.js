self.addEventListener("push", (event) => {
  const { gameId, title, body } = event.data.json();
  event.waitUntil(
    self.registration.showNotification(title, {
      body,
      icon: "/icon-192.png",
      tag: `beacon-${gameId}`,
      data: { gameId },
    }),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil(openGame(event.notification.data.gameId));
});

async function openGame(id) {
  const url = new URL(`/g/${encodeURIComponent(id)}`, self.location.origin).href;
  const windows = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
  const table = windows.find((client) => client.url === url);
  if (table) return table.focus();
  return self.clients.openWindow(url);
}
