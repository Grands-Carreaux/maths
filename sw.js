/* Grands Carreaux : service worker minimal. Il permet d'installer le site comme une application ;
   il ne garde rien en mémoire (les nouvelles versions du site sont toujours chargées tout de suite). */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', () => { /* le navigateur gère la requête normalement */ });
