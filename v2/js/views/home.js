/* FOX Hub v2 — aba HOME (coverage hub). Reescrita com os componentes v2 (fx-table/fx-kpi/fx-card);
   mesma regra de negócio da v1 (colunas, heatmap, P/E vs 5Y, CAGR com teto, grupos, live overlay).
   Carga: só home.js (já no boot). Reports, calendar, AI Stack e live quotes entram depois da 1ª pintura. */
(function () {
  "use strict";
  var EQ = window.EQ, F = EQ.fmt, esc = EQ.ui.esc;
  var st = { q: "", grp: "all", view: "all", sortKey: "mktcap", sortDir: -1, upd: 5 };
  var HEAT = { d1: 4, d5: 10, d30: 25, ytd: 80 };
  var MAG7 = { AAPL: 1, MSFT: 1, GOOGL: 1, AMZN: 1, NVDA: 1, META: 1, TSLA: 1 };
  var SECTOR_COL = { "Semiconductors": "#2F6FDB", "Software": "#7C3AED", "Internet & Media": "#0E9F6E", "E-commerce": "#D9731F",
    "Hardware": "#475569", "Payments": "#B8367A", "Travel": "#0891B2", "Consumer Retail": "#CA8A04", "Auto & EV": "#DC2626",
    "Space": "#1E3A5F", "Mobility & Delivery": "#059669", "Financial Data": "#4338CA", "Index": "#64748B",
    "AI": "#9333EA", "AI Infrastructure": "#9333EA", "Cybersecurity": "#BE123C", "Media": "#0E9F6E", "Internet": "#0E9F6E", "Consumer": "#B45309" };
  var NAME_SUFFIX = /(,?\s+(Incorporated|Inc|Corporation|Corp|Company|Co|Systems|Holdings|Holding|Platforms|Technologies|Technology|Group|Wholesale|International|Enterprises|Stores|Communications|Manufacturing|plc|Ltd|Limited|S\.?A|SE|N\.?V|AG|athletica)\b\.?)+\s*$/i;
  var NAME_OVERRIDE = { AMD: "AMD" };
  function shortName(n) {
    if (!n || /\bindex\b/i.test(n) || /\(/.test(n)) return n;
    var s = n.replace(/\s*\/\s*New\b\.?/i, "");
    for (var i = 0; i < 5; i++) { var t = s.replace(NAME_SUFFIX, "").replace(/[,\s]+$/, ""); if (t === s) break; s = t; }
    return s.replace(/\.com$/i, "").replace(/[,\s]+$/, "") || n;
  }

  var aiSet = null;
  function ai() {
    if (aiSet) return aiSet;
    var S = window.AI_STACK; if (!S || !S.stages) return {};
    aiSet = {}; S.stages.forEach(function (s) { s.members.forEach(function (m) { if (!m.uncovered) aiSet[m.t] = 1; }); });
    return aiSet;
  }
  function live() { return window.LiveQuotes && window.LiveQuotes.state.on; }
  function oneDay(r) { return r.live_delta != null ? r.live_delta : r.d1; }
  function premOf(r) { return (r.fwd_pe && r.fwd_pe_5y) ? (r.fwd_pe / r.fwd_pe_5y - 1) * 100 : null; }
  function cagr(v, lbl) {
    if (v == null) return '<span class="muted" title="n.m. — base negativa ou sem consenso">—</span>';
    var t = "EPS CAGR " + (lbl || "") + ": " + F.pct(v);
    if (v > 100) return '<span class="pos" title="' + t + ' (base deprimida)">&gt;100%</span>';
    return '<span class="' + (v > 0 ? "pos" : v < 0 ? "neg" : "") + '" title="' + t + '">' + F.pct(v) + "</span>";
  }

  function columns() {
    var fl = (EQ.coverage.home().fund_labels) || {};
    var all = [
      { key: "name", label: "Company", align: "l", views: "all", cell: function (r) {
          var bolt = ai()[r.ticker] ? '<span class="fx-bolt" title="AI Stack" onclick="switchTopBar(\'aistack\')">⚡</span>' : "";
          return '<span class="fx-co" title="' + esc(r.name) + '">' + esc(NAME_OVERRIDE[r.ticker] || shortName(r.name)) + "</span>" + bolt; } },
      { key: "ticker", label: "Ticker", align: "l", views: "all", cell: function (r) { return '<span class="fx-tkr">' + r.ticker + "</span>"; } },
      { key: "sector", label: "Sector", align: "l", views: "all", cell: function (r) {
          return r.sector ? '<span class="fx-chip" style="--sc:' + (SECTOR_COL[r.sector] || "#64748B") + '">' + esc(r.sector) + "</span>" : "—"; } },
      { key: "mktcap", label: "Mkt Cap", grp: "MARKET", views: "all", cell: function (r) { return F.mktcap(r.mktcap); } },
      { key: "price", label: "Price", grp: "MARKET", views: "all perf", cell: function (r) {
          if (r.price == null && r.price_local != null && r.ccy === "KRW") return "₩" + Math.round(r.price_local).toLocaleString("en-US");
          return F.price(r.price, r.is_index); } },
      { key: "d1", label: "1D", grp: "PERFORMANCE", views: "all perf", heat: HEAT.d1, val: oneDay, cell: function (r, v) { return v == null ? "—" : F.pct(v); } },
      { key: "d5", label: "5D", grp: "PERFORMANCE", views: "all perf", heat: HEAT.d5, cell: function (r, v) { return v == null ? "—" : F.pct(v); } },
      { key: "d30", label: "30D", grp: "PERFORMANCE", views: "all perf", heat: HEAT.d30, cell: function (r, v) { return v == null ? "—" : F.pct(v); } },
      { key: "ytd", label: "YTD", grp: "PERFORMANCE", views: "all perf", heat: HEAT.ytd, cell: function (r, v) { return v == null ? "—" : F.pct(v); } },
      { key: "fwd_pe", label: "Fwd P/E", grp: "VALUATION", views: "all val", cell: function (r) { return r.fwd_pe == null ? '<span class="muted">—</span>' : r.fwd_pe.toFixed(1) + "x"; } },
      { key: "pe_prem", label: "vs 5Y avg", sub: "Fwd P/E", grp: "VALUATION", views: "all val", val: premOf, cell: function (r, pr) {
          if (pr == null) return '<span class="muted">—</span>';
          return '<span class="prem ' + (pr > 0 ? "prem-up" : "prem-dn") + '" title="Fwd P/E ' + r.fwd_pe.toFixed(1) + "x vs média 5Y " + r.fwd_pe_5y.toFixed(1) + 'x">' + (pr > 0 ? "▲ +" : "▼ ") + pr.toFixed(0) + "%</span>"; } },
      { key: "fwd_pe_5y", label: "5Y avg", sub: "Fwd P/E", grp: "VALUATION", views: "val", cell: function (r) { return r.fwd_pe_5y == null ? '<span class="muted">—</span>' : r.fwd_pe_5y.toFixed(1) + "x"; } },
      { key: "eps_cagr_2y", label: "EPS CAGR", sub: "(" + (fl.trail || "2Y") + ")", grp: "GROWTH", views: "all growth val", cell: function (r) { return cagr(r.eps_cagr_2y, r.eps_cagr_2y_label); } },
      { key: "eps_cagr_2y_fwd", label: "EPS CAGR", sub: "(" + (fl.fwd || "2Y") + ")", grp: "GROWTH", views: "all growth val", cell: function (r) { return cagr(r.eps_cagr_2y_fwd, r.eps_cagr_2y_fwd_label); } }
    ];
    return all.filter(function (c) { return (" " + c.views + " ").indexOf(" " + st.view + " ") >= 0; });
  }

  function grpPass(r) {
    var g = st.grp;
    if (g === "ai") return !!ai()[r.ticker];
    if (g === "mag7") return !!MAG7[r.ticker];
    if (g === "software") return r.sector === "Software";
    if (g === "consumer") return /Consumer|Retail|Travel|E-commerce|Mobility/.test(r.sector || "");
    return true;
  }

  function benchHtml() {
    var H = EQ.coverage.home();
    return (H.benchmarks || []).map(function () { return "<fx-kpi></fx-kpi>"; }).join("");
  }
  function fillBench(root) {
    var H = EQ.coverage.home(), els = root.querySelectorAll("#fx-bench fx-kpi");
    (H.benchmarks || []).forEach(function (r, i) {
      var lr = live() ? window.LiveQuotes.overlay(r.ticker, r) : r;
      els[i].data = { label: r.name, tag: r.ticker, value: F.price(lr.price, true),
        sub: [["1D", F.pctHtml(oneDay(lr))], ["5D", F.pctHtml(lr.d5)], ["30D", F.pctHtml(lr.d30)], ["YTD", F.pctHtml(lr.ytd)]] };
    });
  }

  function linkify(html) {
    return String(html).replace(/<b>([^<]+)<\/b>/g, function (m, inner) {
      var mt = inner.match(/\(([A-Z]{1,7})\)/), tk = mt ? mt[1] : (/^[A-Z]{1,7}$/.test(inner.trim()) ? inner.trim() : null);
      return (tk && EQ.coverage.has(tk)) ? '<a href="' + EQ.router.href("company", tk, "er") + '">' + m + "</a>" : m;
    });
  }
  function renderUpdates() {
    var box = document.getElementById("fx-upd"); if (!box) return;
    var ups = EQ.coverage.home().updates || [];
    var cls = { EARNINGS: "ern", INDUSTRY: "ind" };
    box.innerHTML = ups.slice(0, st.upd).map(function (u) {
      return '<div class="fx-upd"><span class="fx-tag ' + (cls[u.tag] || "") + '">' + esc(u.tag) + '</span><span class="d">' + F.date(u.date) +
        '</span><span>' + (u.status ? '<span class="st">' + esc(u.status) + "</span>" : "") + linkify(u.html) + "</span></div>";
    }).join("") + (ups.length > 5 ? '<button class="fx-more" id="fx-upd-more">' + (st.upd < ups.length ? "Mostrar mais " + (ups.length - st.upd) + " ▾" : "Mostrar menos ▴") + "</button>" : "");
    var b = document.getElementById("fx-upd-more");
    if (b) b.onclick = function () { st.upd = st.upd < ups.length ? ups.length : 5; renderUpdates(); };
  }

  // nome exigido pelo live-quotes.js (ele chama window.renderHomeTable a cada tick)
  window.renderHomeTable = function () {
    var t = document.getElementById("fx-home-table"); if (!t) return;
    var H = EQ.coverage.home(), q = st.q.toLowerCase().trim();
    var rows = (H.rows || []).filter(function (r) {
      return grpPass(r) && (!q || (r.name + " " + r.ticker + " " + (r.sector || "")).toLowerCase().indexOf(q) >= 0);
    });
    if (live()) rows = rows.map(function (r) { return window.LiveQuotes.overlay(r.ticker, r); });
    t.config = { cols: columns(), rows: rows, sortKey: st.sortKey, sortDir: st.sortDir,
      onSort: function (k, d) { st.sortKey = k; st.sortDir = d; },
      rowClass: function (r) { return EQ.coverage.has(r.ticker) ? "" : "nodeep"; },
      onRow: function (r) { if (EQ.coverage.has(r.ticker)) EQ.router.go("company", r.ticker); } };
    document.getElementById("fx-count").textContent = rows.length + " of " + (H.rows || []).length + " companies · " +
      (live() ? "live prices" : "prices as of " + F.date(H.as_of));
    fillBench(document);
  };

  function seg(id, items, cur) {
    return '<div class="fx-seg" id="' + id + '">' + items.map(function (it) {
      return '<button data-v="' + it[0] + '" class="' + (it[0] === cur ? "on" : "") + '">' + it[1] + "</button>";
    }).join("") + "</div>";
  }
  function wireSeg(id, key) {
    document.getElementById(id).onclick = function (e) {
      var b = e.target.closest("button"); if (!b) return;
      st[key] = b.getAttribute("data-v");
      this.querySelectorAll("button").forEach(function (x) { x.classList.toggle("on", x === b); });
      window.renderHomeTable();
    };
  }

  var extrasRequested = false;
  function loadExtras() {
    if (extrasRequested) return; extrasRequested = true;
    var G = (EQ.coverage.manifest() || {}).globals || {};
    // AI Stack (⚡ + filtro) e reports/calendar (botões Morning/Closing) — depois da 1ª pintura
    EQ.loadAll(["data/" + (G.ai_stack || "ai_stack.js")], { optional: true }).then(function () { aiSet = null; window.renderHomeTable(); });
    EQ.loadAll(["data/" + (G.calendar || "calendar.js"), "data/" + (G.reports || "reports.js"), "js/reports.js"], { optional: true })
      .then(function () { if (window.renderReportButtons) window.renderReportButtons(); });
    // preço live: chave FMP só existe no local (gitignored) — no site público resolve vazio e a tabela fica 100% baked
    EQ.load("data/live_config.js", { optional: true }).then(function (ok) { if (ok) return EQ.load("js/live-quotes.js"); });
  }

  EQ.tabs.home = {
    mount: function (r, root) {
      var H = EQ.coverage.home();
      root.innerHTML =
        '<div class="fx-body"><main class="fx-main fx-wide"><div class="fx-inner">' +
        '<div class="fx-ph"><div><h1>Coverage Hub</h1><p>Market data &amp; forward fundamentals. Click a column to sort; click a row to open the company.</p></div>' +
        '<div class="fx-ph-r"><div id="home-reports" class="home-reports"></div><span class="muted" style="font-size:12px">market data as of ' + esc(H.as_of || "—") + '<span id="live-badge"></span></span></div></div>' +
        '<div class="fx-kpis" id="fx-bench">' + benchHtml() + "</div>" +
        '<fx-card title="Updates"><div id="fx-upd"></div></fx-card>' +
        '<fx-card class="flush fx-gap" source="<b>SEC EDGAR</b> (financials oficiais) · <b>Bloomberg</b> BEst (market data + consenso) · FMP (fallback). EPS CAGR fwd e P/E fwd = consenso (est.)">' +
        '<div class="fx-bar"><input class="fx-input" id="fx-q" placeholder="Filter by company, ticker, or sector…" value="' + esc(st.q) + '">' +
        seg("fx-grp", [["all", "All"], ["ai", "⚡ AI Stack"], ["mag7", "Mag 7"], ["consumer", "Retail/Consumer"], ["software", "Software"]], st.grp) +
        seg("fx-view", [["all", "All"], ["perf", "Performance"], ["val", "Valuation"], ["growth", "Growth"]], st.view) +
        '<span class="fx-count" id="fx-count"></span></div>' +
        '<fx-table id="fx-home-table"></fx-table></fx-card>' +
        "</div></main></div>";
      document.getElementById("fx-q").oninput = function () { st.q = this.value; window.renderHomeTable(); };
      wireSeg("fx-grp", "grp"); wireSeg("fx-view", "view");
      renderUpdates();
      window.renderHomeTable();
      if (window.renderReportButtons) window.renderReportButtons();
      setTimeout(loadExtras, 0);
    }
  };
})();
