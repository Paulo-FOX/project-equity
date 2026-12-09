/* FOX Hub v2 — boot: top-bar, registro de abas, formatadores e "shims" p/ os renderers da v1.
   Cada aba é um módulo (views/*.js) registrado em EQ.tabs. */
(function () {
  "use strict";
  var EQ = window.EQ;

  /* Globais de dado pré-criados ANTES de qualquer renderer carregar: overview.js, ic.js… capturam
     `var OV = window.EQ_OV || {}` no load. Com o objeto já existindo, os data/*.js carregados depois
     (window.EQ_OV = window.EQ_OV || {}) escrevem no MESMO objeto que o renderer guardou. */
  ["EQ_OV", "EQ_IC", "EQ_IC2", "EQ_VAL", "EQ_PA", "EQ_ER", "EQ_ER_HIST", "EQ_INSIDER", "EQ_DATA", "EQ_IND", "INVESTMENT_CASE_DATA"]
    .forEach(function (k) { window[k] = window[k] || {}; });

  var MAN = window.EQ_MANIFEST || null;
  var HOME = window.EQ_HOME || { rows: [], benchmarks: [], updates: [] };
  var homeIdx = {};
  (HOME.rows || []).forEach(function (r) { homeIdx[r.ticker] = r; });

  /* ---------- formatadores (mesmas regras da v1) ---------- */
  var MO = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  EQ.fmt = {
    mktcap: function (v) {
      if (v == null) return "—";
      if (v >= 1e12) return "$" + (v / 1e12).toFixed(2) + "T";
      if (v >= 1e9) return "$" + (v / 1e9).toFixed(0) + "B";
      if (v >= 1e6) return "$" + (v / 1e6).toFixed(0) + "M";
      return "$" + v.toFixed(0);
    },
    price: function (v, isIndex) {
      if (v == null) return "—";
      if (isIndex) return v.toLocaleString("en-US", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
      return "$" + v.toFixed(2);
    },
    pct: function (v, dec) { return v == null ? "—" : (v > 0 ? "+" : "") + v.toFixed(dec == null ? 1 : dec) + "%"; },
    pctHtml: function (v) { return v == null ? '<span class="muted">—</span>' : '<span class="' + (v > 0 ? "pos" : v < 0 ? "neg" : "") + '">' + EQ.fmt.pct(v) + "</span>"; },
    date: function (iso) { var p = String(iso || "").split("-"); return p.length === 3 ? MO[+p[1] - 1] + " " + (+p[2]) + ", " + p[0] : (iso || "—"); }
  };

  /* ---------- cobertura (manifest + home) ---------- */
  EQ.coverage = {
    manifest: function () { return MAN; },
    home: function () { return HOME; },
    row: function (t) { return homeIdx[t] || null; },
    info: function (t) { return (MAN && MAN.tickers[t]) || null; },
    has: function (t) { var i = EQ.coverage.info(t); return !!(i && i.views.length); },
    name: function (t) { var r = homeIdx[t], i = EQ.coverage.info(t); return (r && r.name) || (i && i.name) || t; },
    tickers: function () {
      if (MAN) return Object.keys(MAN.tickers).filter(function (t) { return MAN.tickers[t].views.length; });
      // fallback sem manifest (ex.: build_manifest ainda não rodou): lista da home
      return (HOME.rows || []).map(function (r) { return r.ticker; });
    }
  };
  if (!MAN) {   // sem manifest: assume as 6 views p/ quem está na home; o loader trata o que não existir
    MAN = { tickers: {}, fallback: true };
    (HOME.rows || []).forEach(function (r) { MAN.tickers[r.ticker] = { name: r.name, views: ["ov", "ic", "val", "pa", "er", "insider"], extra: [] }; });
  }

  /* ---------- abas ---------- */
  var TABS = [
    { id: "home", label: "Home" },
    { id: "company", label: "Company" },
    { id: "industries", label: "Industries" },
    { id: "tracker", label: "Tracker" },
    { id: "themes", label: "Themes" },
    { id: "calendar", label: "Calendar" },
    { id: "aistack", label: "AI Stack" },
    { id: "charts", label: "Charts" },
    { id: "returns", label: "Returns" },
    { id: "cloud", label: "Cloud" },
    { id: "13f", label: "13F" }
  ];
  EQ.tabs = {};   // id -> {mount(route, root)}

  function renderTop(active) {
    var nav = document.getElementById("fx-nav");
    nav.innerHTML = TABS.map(function (t) {
      return '<a href="' + EQ.router.href(t.id) + '" class="' + (t.id === active ? "on" : "") + '">' + t.label + "</a>";
    }).join("");
  }

  var root = function () { return document.getElementById("fx-root"); };
  function mount(r) {
    var tab = TABS.filter(function (t) { return t.id === r.tab; })[0];
    renderTop(r.tab);
    var mod = EQ.tabs[r.tab];
    if (tab && mod) { document.title = tab.label + " — FOX Hub"; mod.mount(r, root()); return; }
    document.title = "FOX Hub";
    root().innerHTML = '<div class="fx-body"><main class="fx-main fx-narrow"><div class="fx-inner"><fx-card class="fx-v1card">' +
      "<h2>" + EQ.ui.esc(tab ? tab.label : r.tab) + "</h2><p>Página não encontrada no hub.</p>" +
      '<a class="fx-btn" href="' + EQ.base + 'v1.html">Abrir a versão anterior (v1) →</a></fx-card></div></main></div>';
  }

  /* ---------- shims: funções globais que os renderers da v1 chamam ---------- */
  window.openCompany = function (t) { EQ.router.go("company", String(t).toUpperCase()); };
  window.openCompanyER = function (t) { EQ.router.go("company", String(t).toUpperCase(), "er"); };
  window.selectCompany = window.openCompany;
  window.switchView = function (v) { var c = EQ.router.current(); EQ.router.go("company", c && c.parts[0], v); };
  window.switchTopBar = function (w) {
    var tab = TABS.filter(function (t) { return t.id === w; })[0];
    if (tab) EQ.router.go(w); else location.href = EQ.base + "v1.html";
  };
  window.selectIndustry = function (k) { EQ.router.go("industries", k); };
  window.showTheme = function (slug) { EQ.router.go("themes", slug); };   // themes.js troca; a aba re-embrulha p/ manter a URL
  window.liveMkt = function (t) {
    var r = homeIdx[t];
    return r && r.price != null ? { price: r.price, mktcap: r.mktcap, ytd: r.ytd, asof: HOME.as_of } : null;
  };

  /* PRESENÇA no EQ_OV: tracker.js, reports.js, ai_stack.js… testam `EQ_OV[t]` só para saber se a empresa tem
     deep-dive (link clicável / nome). Na v1 tudo vinha carregado; aqui o dado é sob demanda. O Proxy responde a
     esses testes pelo MANIFEST (stub {ticker,name,_stub}) sem carregar nada; o dado real, quando chega, fica no
     objeto de verdade. `hasOwnProperty`/`in` olham só o objeto real → EQ.isLoaded() continua exato. */
  var OV_REAL = window.EQ_OV;
  window.EQ_OV = new Proxy(OV_REAL, {
    get: function (o, k) {
      if (k in o || typeof k !== "string") return o[k];
      var i = MAN && MAN.tickers[k];
      return (i && i.views.indexOf("ov") >= 0) ? { ticker: k, name: EQ.coverage.name(k), _stub: true } : undefined;
    }
  });
  EQ.isLoaded = function (g, t) { return Object.prototype.hasOwnProperty.call(window[g] || {}, t); };
  // caminhos relativos a site/ (logo de impressão etc.) → prefixo da base (../ quando aberto de site/v2/)
  EQ.fixPaths = function (html) { return EQ.base ? String(html).replace(/(src|href)="(\.\/)?assets\//g, '$1="' + EQ.base + 'assets/') : String(html); };

  /* ICV2 (gráficos SVG do IC) se registra no DOMContentLoaded — como o ic_v2.js aqui chega depois,
     o hub observa o DOM e pede o desenho dos slots novos. */
  new MutationObserver(function () {
    if (window.ICV2 && document.querySelector(".icv2:not([data-w])")) requestAnimationFrame(window.ICV2.drawAll);
  }).observe(document.documentElement, { childList: true, subtree: true });

  // âncoras internas dos renderers (href="#ic-sec-x"): rola até a seção sem trocar a URL → o deep link da tela continua válido
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]'); if (!a) return;
    var h = a.getAttribute("href"); if (h.indexOf("#/") === 0 || h === "#") return;
    var tgt = document.getElementById(h.slice(1)); if (!tgt) return;
    e.preventDefault(); tgt.scrollIntoView({ behavior: "smooth", block: "start" });
  });

  EQ.hub = {
    start: function () {
      document.getElementById("fx-asof").textContent = HOME.as_of ? "market data " + HOME.as_of : "";
      if (MAN.fallback) console.warn("[hub] data/manifest.js ausente — usando a lista da home (rodar site/build/build_manifest.py)");
      EQ.router.otherwise(mount);
      EQ.router.start();
    }
  };
})();
