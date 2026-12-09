/* FOX Hub v2 — hash router (file:// e GitHub Pages; voltar/avançar do navegador funcionam).
   Rotas: #/home · #/company/MSFT/ic · #/tracker/av · #/<aba>/<...>
   Compat: #company=MSFT (link antigo, de apps internos) → #/company/MSFT */
(function () {
  "use strict";
  var routes = {}, fallback = null, current = null;

  function parse(h) {
    h = (h || "").replace(/^#/, "");
    var legacy = /^company=([A-Za-z0-9.\-]+)/.exec(h);
    if (legacy) return { tab: "company", parts: [decodeURIComponent(legacy[1]).toUpperCase()], legacy: true, query: {} };
    var q = {}, qi = h.indexOf("?");
    if (qi >= 0) {
      h.slice(qi + 1).split("&").forEach(function (kv) { var p = kv.split("="); if (p[0]) q[decodeURIComponent(p[0])] = decodeURIComponent(p[1] || ""); });
      h = h.slice(0, qi);
    }
    var parts = h.replace(/^\//, "").split("/").filter(Boolean).map(decodeURIComponent);
    return { tab: parts.shift() || "home", parts: parts, query: q };
  }
  function href(tab) {
    var rest = Array.prototype.slice.call(arguments, 1).filter(function (x) { return x != null && x !== ""; });
    return "#/" + [tab].concat(rest).map(encodeURIComponent).join("/");
  }
  function go(tab) {
    var h = href.apply(null, arguments);
    if (location.hash === h) dispatch(); else location.hash = h;
  }
  // troca a URL sem empilhar histórico (ex.: normalizar rota incompleta)
  function replace(tab) {
    var h = href.apply(null, arguments);
    history.replaceState(null, "", h);
    dispatch();
  }
  function dispatch() {
    var h = location.hash;
    // âncora interna de página (ex.: #ic-sec-financeiro do IC v2): não é rota — deixa o navegador rolar
    if (h && h.indexOf("#/") !== 0 && !/^#company=/.test(h)) { if (current) return; h = ""; }
    var r = parse(h);
    if (r.legacy) { replace("company", r.parts[0]); return; }
    current = r;
    var fn = routes[r.tab] || fallback;
    if (fn) fn(r);
    document.dispatchEvent(new CustomEvent("fx:route", { detail: r }));
  }
  window.EQ = window.EQ || {};
  window.EQ.router = {
    on: function (tab, fn) { routes[tab] = fn; },
    otherwise: function (fn) { fallback = fn; },
    go: go, replace: replace, href: href,
    current: function () { return current; },
    start: function () { window.addEventListener("hashchange", dispatch); dispatch(); }
  };
})();
