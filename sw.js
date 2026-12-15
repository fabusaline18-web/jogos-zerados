// Service worker do Jogos Zerados.
// Guarda os arquivos do aplicativo no aparelho para ele abrir sem internet.
const CACHE = "jogos-zerados-v1";
const ARQUIVOS = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./launchericon-48x48.png",
  "./launchericon-72x72.png",
  "./launchericon-96x96.png",
  "./launchericon-144x144.png",
  "./launchericon-192x192.png",
  "./launchericon-512x512.png"
];

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(CACHE)
      .then(function (cache) { return cache.addAll(ARQUIVOS); })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys()
      .then(function (nomes) {
        return Promise.all(nomes.map(function (nome) {
          return nome === CACHE ? null : caches.delete(nome);
        }));
      })
      .then(function () { return self.clients.claim(); })
  );
});

self.addEventListener("fetch", function (event) {
  if (event.request.method !== "GET") return;
  event.respondWith(
    caches.match(event.request, { ignoreSearch: true }).then(function (guardado) {
      if (guardado) return guardado;
      return fetch(event.request).then(function (resposta) {
        const copia = resposta.clone();
        caches.open(CACHE).then(function (cache) { cache.put(event.request, copia); });
        return resposta;
      }).catch(function () {
        if (event.request.mode === "navigate") return caches.match("./index.html");
        throw new Error("sem conexão e sem cópia guardada");
      });
    })
  );
});
