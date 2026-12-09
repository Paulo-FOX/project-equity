/* FOX Hub v2 — aba 13F (FOX 13F Monitor dentro do hub). Dado: data/f13.js (build_13f.py resume o
   monitor-data.json do 13F Monitor — 48 fundos, SEC EDGAR 13F-HR). Só leitura; nada de texto heurístico.
   #/13f              → consenso (nomes mais detidos pelos fundos, Δ vs trimestre anterior)
   #/13f/<fundo>      → card do fundo: top posições + new / exited / increased / decreased */
(function () {
  "use strict";
  var EQ = window.EQ, esc = EQ.ui.esc, F = EQ.fmt;
  var q = "";
  function usd(v) { if (v == null) return "—"; var a = Math.abs(v); return (v < 0 ? "-$" : "$") + (a >= 1e9 ? (a / 1e9).toFixed(1) + "B" : (a / 1e6).toFixed(0) + "M"); }
  function pct(v, d) { return v == null ? "—" : (v * 100).toFixed(d == null ? 1 : d) + "%"; }
  function pp(v) { return v == null ? "—" : '<span class="' + (v > 0 ? "pos" : v < 0 ? "neg" : "") + '">' + (v > 0 ? "+" : "") + (v * 100).toFixed(1) + " p.p.</span>"; }
  function tk(t) { return t ? (EQ.coverage.has(t) ? '<a class="fx-tkr" href="' + EQ.router.href("company", t) + '">' + t + "</a>" : '<span class="fx-tkr">' + t + "</span>") : '<span class="muted">—</span>'; }
  var ACT = { new: "Nova", increased: "Aumentou", decreased: "Reduziu", unchanged_shares: "Mantida" };

  function posCols(kind) {
    var c = [
      { key: "i", label: "Issuer", align: "l", cell: function (r) { return '<span class="fx-co">' + esc(r.i) + "</span>" + (r.pc ? ' <span class="fx-tag">' + esc(r.pc) + "</span>" : ""); } },
      { key: "t", label: "Ticker", align: "l", cell: function (r) { return tk(r.t); } },
      { key: "v", label: kind === "exited" ? "Valor anterior" : "Valor", cell: function (r) { return usd(r.v); } },
      { key: "w", label: "Peso", cell: function (r) { return pct(r.w); } },
      { key: "dw", label: "Δ peso", cell: function (r) { return pp(r.dw); } }
    ];
    if (kind === "top") c.push({ key: "a", label: "Trimestre", align: "l", cell: function (r) { return esc(ACT[r.a] || r.a || ""); } });
    if (kind === "inc" || kind === "dec") c.push({ key: "ds", label: "Δ ações", cell: function (r) { return r.ds == null ? "—" : F.pctHtml(r.ds * 100); } });
    return c;
  }
  function table(id, rows, kind) {
    var el = document.getElementById(id); if (!el) return;
    el.config = { cols: posCols(kind), rows: rows || [], onRow: function (r) { if (r.t && EQ.coverage.has(r.t)) EQ.router.go("company", r.t); },
      rowClass: function (r) { return r.t && EQ.coverage.has(r.t) ? "" : "nodeep"; } };
  }

  function fundLinks(D, slug) {
    var s = q.toLowerCase();
    return D.funds.filter(function (f) { return !s || (f.name + " " + f.manager).toLowerCase().indexOf(s) >= 0; }).map(function (f) {
      return '<a class="fx-item' + (f.slug === slug ? " on" : "") + '" href="' + EQ.router.href("13f", f.slug) + '">' + esc(f.name) + "<small>" + (f.report_date || "").slice(0, 7) + "</small></a>";
    }).join("");
  }
  function side(D, slug) {
    return '<div class="fx-side-h">13F Monitor</div><a class="fx-item' + (!slug ? " on" : "") + '" href="' + EQ.router.href("13f") + '">Consenso dos fundos</a>' +
      '<div class="fx-side-h">Fundos (' + D.funds.length + ')</div><div class="fx-combo" style="margin-bottom:6px"><input class="fx-input" id="fx-13q" placeholder="Filtrar fundo…" value="' + esc(q) + '"></div>' +
      '<div id="fx-13list">' + fundLinks(D, slug) + "</div>";
  }

  function consensus(D, main) {
    var C = D.consensus || {};
    main.innerHTML = '<div class="fx-ph"><div><h1>13F — consenso dos fundos</h1><p>Nomes mais detidos pelos ' + (C.funds_total || D.funds.length) + " fundos monitorados · trimestre " + esc(C.report_date || "") + " vs " + esc(C.prev_report_date || "") + "</p></div></div>" +
      '<fx-card class="flush" source="SEC EDGAR 13F-HR (posições long em ações dos EUA; 13F não mostra shorts, caixa nem posições fora dos EUA). Defasagem ~45 dias após o trimestre."><fx-table id="fx-13cons"></fx-table></fx-card>';
    document.getElementById("fx-13cons").config = {
      cols: [
        { key: "rank", label: "#", align: "l" },
        { key: "issuer", label: "Issuer", align: "l", cell: function (r) { return '<span class="fx-co">' + esc(r.issuer) + "</span>"; } },
        { key: "ticker", label: "Ticker", align: "l", cell: function (r) { return tk(r.ticker); } },
        { key: "funds_count", label: "Fundos", cell: function (r) { var d = r.funds_count - (r.prev_funds_count || 0); return r.funds_count + ' <small class="' + (d > 0 ? "pos" : d < 0 ? "neg" : "muted") + '">(' + (d > 0 ? "+" : "") + d + ")</small>"; } },
        { key: "avg_weight", label: "Peso médio", cell: function (r) { return pct(r.avg_weight); } },
        { key: "dw", label: "Δ peso médio", val: function (r) { return r.prev_avg_weight == null ? null : r.avg_weight - r.prev_avg_weight; }, cell: function (r, v) { return pp(v); } },
        { key: "total_value_usd", label: "Valor total", cell: function (r) { return usd(r.total_value_usd); } }
      ],
      rows: C.rows || [], sortKey: "rank", sortDir: 1,
      rowClass: function (r) { return r.ticker && EQ.coverage.has(r.ticker) ? "" : "nodeep"; },
      onRow: function (r) { if (r.ticker && EQ.coverage.has(r.ticker)) EQ.router.go("company", r.ticker); }
    };
  }

  function fund(f, main) {
    var c = f.counts || {};
    main.innerHTML = '<div class="fx-ph"><div><h1>' + esc(f.name) + "</h1><p>" + esc(f.manager || "") + " · " + esc(f.style || "") + "</p></div>" +
      '<div class="fx-ph-r">' + (f.filing_url ? '<a class="fx-btn" href="' + esc(f.filing_url) + '" target="_blank" rel="noopener">Filing na SEC ↗</a>' : "") + "</div></div>" +
      '<div class="fx-kpis" id="fx-13k"><fx-kpi></fx-kpi><fx-kpi></fx-kpi><fx-kpi></fx-kpi><fx-kpi></fx-kpi></div>' +
      '<fx-card class="flush" title="Top posições" sub="top 20 por valor"><fx-table id="fx-13top"></fx-table></fx-card>' +
      '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(420px,1fr));gap:16px;margin-top:16px">' +
      '<fx-card class="flush" title="Novas" sub="' + (c.new || 0) + ' no trimestre"><fx-table id="fx-13new"></fx-table></fx-card>' +
      '<fx-card class="flush" title="Zeradas" sub="' + (c.exited || 0) + ' no trimestre"><fx-table id="fx-13ex"></fx-table></fx-card>' +
      '<fx-card class="flush" title="Aumentou" sub="' + (c.increased || 0) + ' · maiores em US$"><fx-table id="fx-13inc"></fx-table></fx-card>' +
      '<fx-card class="flush" title="Reduziu" sub="' + (c.decreased || 0) + ' · maiores em US$"><fx-table id="fx-13dec"></fx-table></fx-card></div>' +
      '<fx-source class="fx-gap">SEC EDGAR 13F-HR — CIK ' + esc(f.cik || "") + ", trimestre " + esc(f.report_date || "") + " (filing " + esc(f.filing_date || "") + ") vs " + esc(f.prev_report_date || "—") + ". 13F não revela preço médio, shorts, caixa, hedge nem racional do gestor.</fx-source>";
    var k = document.querySelectorAll("#fx-13k fx-kpi");
    k[0].data = { label: "Carteira 13F", value: usd(f.total), sub: [["trimestre", esc(f.report_date || "")]] };
    k[1].data = { label: "Posições", value: f.n == null ? "—" : String(f.n), sub: [] };
    k[2].data = { label: "Novas / zeradas", value: (c.new || 0) + " / " + (c.exited || 0), sub: [] };
    k[3].data = { label: "Aumentou / reduziu", value: (c.increased || 0) + " / " + (c.decreased || 0), sub: [] };
    table("fx-13top", f.top, "top"); table("fx-13new", f.new, "new"); table("fx-13ex", f.exited, "exited");
    table("fx-13inc", f.inc, "inc"); table("fx-13dec", f.dec, "dec");
  }

  EQ.tabs["13f"] = {
    mount: function (r, root) {
      var slug = r.parts[0];
      root.innerHTML = '<div class="fx-body"><aside class="fx-side" id="fx-13side"></aside><main class="fx-main fx-wide"><div class="fx-inner" id="fx-13main">' + EQ.ui.loading("Carregando 13F…") + "</div></main></div>";
      EQ.load("data/f13.js").then(function () {
        var D = window.EQ_13F, main = document.getElementById("fx-13main");
        if (!D || !D.funds) { main.innerHTML = EQ.ui.error("f13.js vazio — rodar site/build/build_13f.py"); return; }
        var sd = document.getElementById("fx-13side"); sd.innerHTML = side(D, slug);
        document.getElementById("fx-13q").oninput = function () { q = this.value; document.getElementById("fx-13list").innerHTML = fundLinks(D, slug); };
        var f = slug && D.funds.filter(function (x) { return x.slug === slug; })[0];
        if (slug && !f) { main.innerHTML = EQ.ui.error("Fundo '" + slug + "' não está no 13F Monitor."); return; }
        if (f) { fund(f, main); document.title = f.name + " — 13F — FOX Hub"; } else consensus(D, main);
        window.scrollTo({ top: 0 });
      }).catch(function (e) { document.getElementById("fx-13main").innerHTML = EQ.ui.error(e.message + " — rodar site/build/build_13f.py"); });
    }
  };
})();
