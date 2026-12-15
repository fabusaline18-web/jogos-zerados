// Jogos Zerados — funciona offline, mas sempre busca a versão nova primeiro.
const CACHE = "jogos-zerados-v7";
const ARQUIVOS = ["./", "./index.html", "./manifest.webmanifest",
  "./launchericon-192x192.png", "./launchericon-512x512.png"];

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
  // Rede primeiro: versão nova aparece ao recarregar; sem internet, usa o guardado.
  event.respondWith(
    fetch(event.request)
      .then(function (resposta) {
        const copia = resposta.clone();
        caches.open(CACHE).then(function (cache) { cache.put(event.request, copia); });
        return resposta;
      })
      .catch(function () {
        return caches.match(event.request, { ignoreSearch: true })
          .then(function (guardado) {
            if (guardado) return guardado;
            if (event.request.mode === "navigate") return caches.match("./index.html");
            return Response.error();
          });
      })
  );
});
