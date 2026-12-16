/* FOX Hub v2 — loader sob demanda.
   Injeta <script src> dinâmico (funciona em file:// do Drive, onde fetch/ES modules não rodam).
   - cache por caminho + dedup de chamadas em voo (2 pedidos do mesmo arquivo = 1 tag)
   - timeout com erro visível (nunca trava a tela em silêncio)
   - optional: true → arquivo que pode não existir (ex.: live_config.js no site público) resolve sem erro
   Os data/*.js continuam no formato dos builders: window.EQ_X["T"] = {...}. */
(function () {
  "use strict";
  // index.html na raiz do site define EQ_BASE=""; aberto de site/v2/ os data/ e js/ estão um nível acima
  var BASE = window.EQ_BASE != null ? window.EQ_BASE : "../";
  var cache = {};                         // path -> Promise
  var stats = { loaded: [], failed: [], ms: {} };
  var TIMEOUT = 20000;
  window.EQ = window.EQ || {}; window.EQ.base = BASE;

  function load(path, opts) {
    opts = opts || {};
    if (cache[path]) return cache[path];
    var t0 = performance.now();
    cache[path] = new Promise(function (resolve, reject) {
      var s = document.createElement("script");
      s.src = BASE + path + (window.EQ_VER ? (path.indexOf("?") < 0 ? "?" : "&") + "v=" + window.EQ_VER : "");   // EQ_VER: carimbo do publish (fura cache do Pages)
      s.charset = "utf-8";
      s.async = false;                    // preserva a ordem quando vários são pedidos juntos
      var timer = setTimeout(function () { fail(new Error("timeout: " + path)); }, TIMEOUT);
      function done() { clearTimeout(timer); stats.loaded.push(path); stats.ms[path] = Math.round(performance.now() - t0); resolve(path); }
      function fail(err) {
        clearTimeout(timer);
        if (opts.optional) { stats.ms[path] = -1; resolve(null); return; }
        stats.failed.push(path); delete cache[path]; reject(err);
      }
      s.onload = done;
      s.onerror = function () { fail(new Error("não carregou: " + path)); };
      document.head.appendChild(s);
    });
    return cache[path];
  }
  // carrega uma lista mantendo a ordem de execução (async=false) e espera todos
  function loadAll(paths, opts) { return Promise.all(paths.map(function (p) { return load(p, opts); })); }
  // pré-carga em ocioso (não compete com a renderização da tela atual)
  function prefetch(paths) {
    var idle = window.requestIdleCallback || function (fn) { return setTimeout(fn, 300); };
    idle(function () { paths.forEach(function (p) { load(p, { optional: true }); }); });
  }
  function has(path) { return !!cache[path]; }

  window.EQ = window.EQ || {};
  window.EQ.load = load;
  window.EQ.loadAll = loadAll;
  window.EQ.prefetch = prefetch;
  window.EQ.hasLoaded = has;
  window.EQ.loadStats = stats;
})();
