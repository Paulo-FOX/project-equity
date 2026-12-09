/* FOX Hub v2 — aba COMPANY. Casca nova (sidebar com busca + views, cabeçalho, deep link
   #/company/<T>/<view>); o conteúdo de cada view é o MESMO renderer da v1 (renderOverview, renderIC…),
   alimentado sob demanda: abrir MSFT/ic carrega só ic_msft.js (≈60 KB) em vez dos 14 MB de tudo. */
(function () {
  "use strict";
  var EQ = window.EQ, F = EQ.fmt, esc = EQ.ui.esc;
  var VIEWS = [
    { id: "ov", label: "Company Overview", render: "renderOverview", setup: function (c) { if (window.setupOverviewCharts) window.setupOverviewCharts(c); } },
    { id: "ic", label: "Investment Case", render: "renderIC", setup: function () { if (window.setupIC) window.setupIC(); } },
    { id: "val", label: "Valuation", render: "renderVal", setup: function () { if (window.setupVal) window.setupVal(); } },
    { id: "pa", label: "Historical Price Action", render: "renderPA", setup: function () { if (window.setupPA) window.setupPA(); } },
    { id: "er", label: "Earnings Review", render: "renderER" },
    { id: "insider", label: "Insider Trading", render: "renderInsider" }
  ];
  var GLOBAL = { ov: "EQ_OV", ic: "EQ_IC", val: "EQ_VAL", pa: "EQ_PA", er: "EQ_ER", insider: "EQ_INSIDER" };
  // renderers da v1, na mesma ordem do index.html antigo (ic2-utils antes de ic2; ic_v2 antes de ic)
  var RENDERERS = ["js/tooltip.js", "js/overview.js", "js/ic2-utils.js", "js/ic2.js", "js/ic_v2.js", "js/ic.js",
    "js/valuation.js", "js/priceaction.js", "js/er.js", "js/insider.js"];
  var PLOTLY = "js/vendor/plotly-2.35.2.min.js";
  var cur = { t: null, v: null }, seq = 0;

  // arquivos que uma view de um ticker precisa (o manifest diz o que existe)
  function filesFor(t, v) {
    var info = EQ.coverage.info(t) || { views: [], extra: [] }, lo = t.toLowerCase(), f = [];
    if (info.extra.indexOf("wiki") >= 0) f.push("data/" + lo + ".js");          // nota-hub da wiki (meta do cabeçalho)
    f.push("data/" + v + "_" + lo + ".js");
    if (v === "er" && info.extra.indexOf("er_hist") >= 0) f.push("data/er_hist_" + lo + ".js");
    if (v === "ic" && info.extra.indexOf("ic2") >= 0) { f.push(PLOTLY); f.push("data/ic2_" + lo + ".js"); }   // IC v2 (Plotly) só p/ quem tem
    return f;
  }

  function sidebar(t, v) {
    var info = EQ.coverage.info(t) || { views: [] };
    return '<aside class="fx-side">' +
      '<div class="fx-side-h">Company</div>' +
      '<div class="fx-combo"><input class="fx-input" id="fx-cq" autocomplete="off" spellcheck="false" placeholder="Search ticker or name…" value="' +
      esc(t ? EQ.coverage.name(t) + " (" + t + ")" : "") + '"><div class="fx-list" id="fx-clist"></div></div>' +
      '<div class="fx-side-h">View</div>' +
      VIEWS.map(function (x) {
        var has = info.views.indexOf(x.id) >= 0;
        return '<a class="fx-item' + (x.id === v ? " on" : "") + (has ? "" : " off") + '" href="' + EQ.router.href("company", t, x.id) + '">' + x.label + "</a>";
      }).join("") +
      '<div class="fx-side-h">Updated</div><div class="fx-side-note" id="fx-cupd">—</div>' +
      "</aside>";
  }

  function header(t) {
    var r = EQ.coverage.row(t), d = window.EQ_DATA[t], m = (d && d.meta) || {};
    var sub = [];
    if (m.setor || (r && r.sector)) sub.push(esc(m.setor || r.sector));
    if (r && r.mktcap) sub.push("Mkt cap " + F.mktcap(r.mktcap));
    if (r && r.price) sub.push(F.price(r.price) + (r.ytd != null ? " · YTD " + F.pctHtml(r.ytd) : ""));
    if (m.fiscal_year_end) sub.push("FY end: " + esc(m.fiscal_year_end));
    return '<div class="fx-ph"><div><h1>' + esc(m.nome_empresa || EQ.coverage.name(t)) + '<span class="fx-tk">' + t + "</span></h1>" +
      '<div class="fx-meta">' + sub.map(function (s) { return "<span>" + s + "</span>"; }).join("") + "</div></div>" +
      '<div class="fx-ph-r"><button class="fx-btn" onclick="window.print()" title="Salvar esta página em PDF">PDF</button></div></div>';
  }

  function updatedLabel(t) {
    var ic = window.EQ_IC[t], d = window.EQ_DATA[t];
    var u = (ic && (ic.built_at || ic.as_of)) || (d && (d.built_at || (d.meta && d.meta.ultima_atualizacao)));
    var mm = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(u || ""));
    return mm ? F.date(mm[0]) : (u || "—");
  }

  function wireSearch() {
    var q = document.getElementById("fx-cq"), box = document.getElementById("fx-clist");
    var list = EQ.coverage.tickers().slice().sort(function (a, b) { return EQ.coverage.name(a).localeCompare(EQ.coverage.name(b)); });
    function draw(s) {
      s = (s || "").trim().toLowerCase();
      var items = list.filter(function (t) { return !s || t.toLowerCase().indexOf(s) >= 0 || EQ.coverage.name(t).toLowerCase().indexOf(s) >= 0; });
      box.innerHTML = items.map(function (t) {
        return '<a href="' + EQ.router.href("company", t, cur.v) + '" class="' + (t === cur.t ? "on" : "") + '"><b>' + t + "</b><span>" + esc(EQ.coverage.name(t)) + "</span></a>";
      }).join("") || '<div class="fx-side-note" style="padding:8px">No match</div>';
      box.classList.add("open");
    }
    q.onfocus = function () { q.select(); draw(""); };
    q.oninput = function () { draw(q.value); };
    q.onkeydown = function (e) {
      if (e.key === "Escape") { box.classList.remove("open"); q.blur(); }
      if (e.key === "Enter") { var a = box.querySelector("a"); if (a) location.hash = a.getAttribute("href"); }
    };
    if (!wireSearch.done) {   // 1 listener global só (a sidebar é recriada ao trocar de empresa)
      wireSearch.done = 1;
      document.addEventListener("mousedown", function (e) {
        var b = document.getElementById("fx-clist"); if (b && !e.target.closest(".fx-combo")) b.classList.remove("open");
      });
    }
  }

  function show(t, v) {
    var my = ++seq, pane = document.getElementById("fx-cview");
    var spec = VIEWS.filter(function (x) { return x.id === v; })[0];
    var info = EQ.coverage.info(t);
    if (!info || info.views.indexOf(v) < 0) {
      pane.innerHTML = '<fx-card class="fx-v1card"><h2>' + t + "</h2><p>" + (info ? "Esta view ainda não foi gerada para " + t + "." :
        "Deep-dive de <b>" + t + "</b> ainda não gerado.") + "</p></fx-card>";
      return;
    }
    pane.innerHTML = EQ.ui.loading("Carregando " + spec.label + " · " + t + "…");
    var t0 = performance.now();
    EQ.loadAll(RENDERERS).then(function () { return EQ.loadAll(filesFor(t, v)); }).then(function () {
      if (my !== seq) return;                                   // usuário já trocou de tela
      var fn = window[spec.render], has = EQ.isLoaded(GLOBAL[v], t);
      if (!fn || !has) { pane.innerHTML = EQ.ui.error("Renderer ou dado ausente: " + spec.render + " / " + GLOBAL[v] + "[" + t + "]"); return; }
      var hd = document.getElementById("fx-chead"); if (hd) hd.innerHTML = header(t);
      pane.innerHTML = '<div class="fx-legacy">' + EQ.fixPaths(fn(t)) + "</div>";   // logo de impressão do ER etc.
      if (spec.setup) spec.setup(pane);
      if (window.ICV2) setTimeout(window.ICV2.drawAll, 0);   // fallback do observer (rAF não roda em aba oculta); draw é idempotente
      var up = document.getElementById("fx-cupd"); if (up) up.textContent = updatedLabel(t);
      EQ.lastRenderMs = Math.round(performance.now() - t0);
      window.scrollTo({ top: 0 });
      // pré-carga das outras views deste ticker, em ocioso (troca de view fica instantânea)
      var rest = []; info.views.forEach(function (x) { if (x !== v) filesFor(t, x).forEach(function (p) { if (p !== PLOTLY) rest.push(p); }); });
      EQ.prefetch(rest);
    }).catch(function (e) { if (my === seq) pane.innerHTML = EQ.ui.error(e.message + " — rodar o builder deste ticker ou site/build/build_manifest.py"); });
  }

  EQ.tabs.company = {
    mount: function (r, root) {
      var t = (r.parts[0] || "").toUpperCase(), v = r.parts[1];
      if (!t) {   // sem ticker: último aberto ou o 1º da lista
        t = cur.t || EQ.coverage.tickers().slice().sort(function (a, b) { return EQ.coverage.name(a).localeCompare(EQ.coverage.name(b)); })[0];
        EQ.router.replace("company", t); return;
      }
      var info = EQ.coverage.info(t);
      if (!v) {   // empresas só com IC abrem no Investment Case (regra da v1)
        v = info && info.views.indexOf("ov") < 0 && info.views.indexOf("ic") >= 0 ? "ic" : "ov";
        EQ.router.replace("company", t, v); return;
      }
      var same = cur.t === t && document.getElementById("fx-cview");
      cur.t = t; cur.v = v;
      if (!same) {
        root.innerHTML = '<div class="fx-body">' + sidebar(t, v) +
          '<main class="fx-main fx-narrow"><div class="fx-inner"><div id="fx-chead">' + header(t) + '</div><div id="fx-cview"></div></div></main></div>';
        wireSearch();
      } else {
        root.querySelectorAll(".fx-side a.fx-item").forEach(function (a) { a.classList.toggle("on", /\/([a-z]+)$/.exec(a.getAttribute("href"))[1] === v); });
      }
      show(t, v);
    }
  };
})();
