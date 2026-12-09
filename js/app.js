/* Project Equity — app shell: Home (coverage hub) + Company deep-dive. */
(function () {
  "use strict";

  var DATA = window.EQ_DATA || {};
  var HOME = window.EQ_HOME || { rows: [], as_of: "" };
  var STATUS_LABELS = {
    em_estudo: "Under study", em_carteira: "In portfolio", monitorando: "Monitoring",
    descartado: "Discarded"
  };

  var state = { ticker: null, view: "ov", sortKey: "mktcap", sortDir: -1 };
  function el(id) { return document.getElementById(id); }

  /* ---------- formatters ---------- */
  function fmtMktCap(v) {
    if (v == null) return "—";
    if (v >= 1e12) return "$" + (v / 1e12).toFixed(2) + "T";
    if (v >= 1e9) return "$" + (v / 1e9).toFixed(0) + "B";
    if (v >= 1e6) return "$" + (v / 1e6).toFixed(0) + "M";
    return "$" + v.toFixed(0);
  }
  function fmtPrice(v, isIndex) {
    if (v == null) return "—";
    if (isIndex) return v.toLocaleString("en-US", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
    return "$" + v.toFixed(2);
  }
  function fmtPct(v) {
    if (v == null) return '<span class="muted">—</span>';
    var cls = v > 0 ? "pos" : (v < 0 ? "neg" : "");
    var s = (v > 0 ? "+" : "") + v.toFixed(1) + "%";
    return '<span class="' + cls + '">' + s + "</span>";
  }
  function fmtPE(v) { return v == null ? '<span class="muted">—</span>' : v.toFixed(1) + "x"; }

  /* ---------- Home table ---------- */
  // Nome curto p/ a coluna Company: remove sufixos corporativos (Inc, Corp, Systems,
  // Holdings, Platforms, Technologies, Wholesale, /New, .com, etc.) p/ caber as colunas.
  var NAME_SUFFIX = /(,?\s+(Incorporated|Inc|Corporation|Corp|Company|Co|Systems|Holdings|Holding|Platforms|Technologies|Technology|Group|Wholesale|International|Enterprises|Stores|Communications|Manufacturing|plc|Ltd|Limited|S\.?A|SE|N\.?V|AG|athletica)\b\.?)+\s*$/i;
  // override por ticker p/ casos onde o nome curto preferido é a sigla
  var NAME_OVERRIDE = { AMD: "AMD" };
  function shortName(n) {
    if (!n) return n;
    if (/\bindex\b/i.test(n) || /\(/.test(n)) return n;   // benchmarks/índices intactos
    var s = n.replace(/\s*\/\s*New\b\.?/i, "");            // "Corp /New" -> "Corp"
    for (var i = 0; i < 5; i++) { var t = s.replace(NAME_SUFFIX, "").replace(/[,\s]+$/, ""); if (t === s) break; s = t; }
    s = s.replace(/\.com$/i, "").replace(/[,\s]+$/, "");
    return s || n;
  }
  // ---- v2 (nov/2026): heatmap nos retornos, P/E vs media 5Y, CAGR com teto, selo AI discreto, chip de setor ----
  var HEAT = { d1: 4, d5: 10, d30: 25, ytd: 80 };       // |retorno| que satura a cor da celula
  function heatCell(v, key) {
    if (v == null) return { html: '<span class="muted">—</span>', style: "" };
    var a = Math.min(Math.abs(v) / HEAT[key], 1), pct = Math.round(6 + a * 34);
    var col = v >= 0 ? "#1A7F37" : "#B42318";
    return { html: (v > 0 ? "+" : "") + v.toFixed(1) + "%", style: "background:color-mix(in srgb," + col + " " + pct + "%,transparent)" };
  }
  var SECTOR_COL = { "Semiconductors": "#2F6FDB", "Software": "#7C3AED", "Internet & Media": "#0E9F6E", "E-commerce": "#D9731F",
    "Hardware": "#475569", "Payments": "#B8367A", "Travel": "#0891B2", "Consumer Retail": "#CA8A04", "Auto & EV": "#DC2626",
    "Space": "#1E3A5F", "Mobility & Delivery": "#059669", "Financial Data": "#4338CA", "Index": "#64748B",
    "AI": "#9333EA", "AI Infrastructure": "#9333EA", "Cybersecurity": "#BE123C", "Media": "#0E9F6E", "Internet": "#0E9F6E", "Consumer": "#B45309" };
  function cagrCell(v, lbl) {
    if (v == null) return '<span class="muted" title="n.m. — base negativa ou sem consenso">—</span>';
    var t = "EPS CAGR " + (lbl || "") + ": " + (v > 0 ? "+" : "") + v.toFixed(1) + "%";
    if (v > 100) return '<span class="pos" title="' + t + ' (base deprimida)">&gt;100%</span>';
    return '<span class="' + (v > 0 ? "pos" : (v < 0 ? "neg" : "")) + '" title="' + t + '">' + (v > 0 ? "+" : "") + v.toFixed(1) + "%</span>";
  }
  function peCell(r) {
    if (r.fwd_pe == null) return '<span class="muted">—</span>';
    return r.fwd_pe.toFixed(1) + "x";
  }
  function premCell(r) {
    var pr = premOf(r);
    if (pr == null) return '<span class="muted">—</span>';
    return '<span class="prem ' + (pr > 0 ? "prem-up" : "prem-dn") + '" title="Fwd P/E ' + r.fwd_pe.toFixed(1) + "x vs média 5Y " + r.fwd_pe_5y.toFixed(1) + 'x">' +
      (pr > 0 ? "▲ +" : "▼ ") + pr.toFixed(0) + "%</span>";
  }
  function premOf(r) { return (r.fwd_pe && r.fwd_pe_5y) ? (r.fwd_pe / r.fwd_pe_5y - 1) * 100 : null; }
  function priceCell(r) {
    if (r.price == null && r.price_local != null && r.ccy === "KRW") return "₩" + Math.round(r.price_local).toLocaleString("en-US");
    return fmtPrice(r.price, r.is_index);
  }
  function oneDay(r) { return r.live_delta != null ? r.live_delta : r.d1; }
  var COLS = [
    { key: "name", label: "Company", grp: "", align: "left", views: "all", cell: function (r) {
        var ai = aiStackSet()[r.ticker] ? ' <span class="ai-dot" title="AI Stack — abrir a cadeia" onclick="event.stopPropagation();switchTopBar(\'aistack\')">⚡</span>' : "";
        var nm = NAME_OVERRIDE[r.ticker] || shortName(r.name);
        return '<span class="c-name" title="' + (r.name || "").replace(/"/g, "&quot;") + '">' + nm + "</span>" + ai; } },
    { key: "ticker", label: "Ticker", grp: "", align: "left", views: "all", cell: function (r) { return '<span class="c-ticker">' + r.ticker + "</span>"; } },
    { key: "sector", label: "Sector", grp: "", align: "left", views: "all", cell: function (r) {
        if (!r.sector) return "—";
        return '<span class="sec-chip" style="--sc:' + (SECTOR_COL[r.sector] || "#64748B") + '">' + r.sector + "</span>"; } },
    { key: "mktcap", label: "Mkt Cap", grp: "MARKET", align: "right", views: "all", cell: function (r) { return fmtMktCap(r.mktcap); } },
    { key: "price", label: "Price", grp: "MARKET", align: "right", views: "all perf", cell: priceCell },
    { key: "d1", label: "1D", grp: "PERFORMANCE", align: "right", views: "all perf", heat: true, val: oneDay,
      cell: function (r) { var live = r.live_delta != null; return (live ? '<span class="live-dot" title="ao vivo"></span>' : ""); } },
    { key: "d5", label: "5D", grp: "PERFORMANCE", align: "right", views: "all perf", heat: true },
    { key: "d30", label: "30D", grp: "PERFORMANCE", align: "right", views: "all perf", heat: true },
    { key: "ytd", label: "YTD", grp: "PERFORMANCE", align: "right", views: "all perf", heat: true },
    { key: "fwd_pe", label: "Fwd P/E", grp: "VALUATION", align: "right", views: "all val", cell: peCell },
    { key: "pe_prem", label: "vs 5Y avg", sub: "Fwd P/E", grp: "VALUATION", align: "right", views: "all val", val: premOf, cell: premCell },
    { key: "fwd_pe_5y", label: "5Y avg", sub: "Fwd P/E", grp: "VALUATION", align: "right", views: "val", cell: function (r) { return fmtPE(r.fwd_pe_5y); } },
    { key: "eps_cagr_2y", label: "EPS CAGR", sub: "(2Y)", grp: "GROWTH", align: "right", views: "all growth val",
      cell: function (r) { return cagrCell(r.eps_cagr_2y, r.eps_cagr_2y_label); } },
    { key: "eps_cagr_2y_fwd", label: "EPS CAGR", sub: "(2Y)e", grp: "GROWTH", align: "right", views: "all growth val",
      cell: function (r) { return cagrCell(r.eps_cagr_2y_fwd, r.eps_cagr_2y_fwd_label); } },
  ];
  window.HOME_VIEW = "all";
  window.setHomeView = function (v) {
    window.HOME_VIEW = v;
    document.querySelectorAll("#home-app-body .home-view").forEach(function (b) { b.classList.toggle("active", b.getAttribute("data-view") === v); });
    renderHomeTable();
  };
  function visibleCols() { return COLS.filter(function (c) { return (" " + c.views + " ").indexOf(" " + window.HOME_VIEW + " ") >= 0; }); }
  function cellHtml(c, r) {
    if (c.heat) {
      var v = c.val ? c.val(r) : r[c.key], hc = heatCell(v, c.key);
      return "<td class='num heat' style='text-align:right;" + hc.style + "'>" + (c.cell ? c.cell(r) : "") + hc.html + "</td>";
    }
    return "<td class='" + (c.align === "right" ? "num" : "") + (c.key === "name" ? " c-first" : "") + "' style='text-align:" + c.align + "'>" + c.cell(r) + "</td>";
  }

  // rótulos de ano dinâmicos nas colunas de EPS CAGR (ex.: "EPS CAGR (23-25)" / "(25-27)e"), do fund_labels da home
  (function () {
    var fl = HOME.fund_labels; if (!fl) return;
    COLS.forEach(function (c) {
      if (c.key === "eps_cagr_2y") c.sub = "(" + fl.trail + ")";
      if (c.key === "eps_cagr_2y_fwd") c.sub = "(" + fl.fwd + ")";
    });
  })();

  var MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  function fmtDate(iso) {
    if (!iso) return "—";
    var p = String(iso).split("-");
    if (p.length !== 3) return iso;
    return MONTHS[parseInt(p[1], 10) - 1] + " " + p[2] + ", " + p[0];
  }

  function sortRows(rows) {
    var k = state.sortKey, dir = state.sortDir;
    var col = COLS.filter(function (c) { return c.key === k; })[0];
    var get = function (r) { return col && col.val ? col.val(r) : r[k]; };
    return rows.slice().sort(function (a, b) {
      var x = get(a), y = get(b);
      if (x == null && y == null) return 0;
      if (x == null) return 1;          // nulos sempre no fim
      if (y == null) return -1;
      if (typeof x === "string") return x.localeCompare(y) * dir;
      return (x - y) * dir;
    });
  }

  window.sortHome = function (key) {
    if (state.sortKey === key) state.sortDir *= -1;
    else { state.sortKey = key; state.sortDir = (key === "name" || key === "ticker" || key === "sector") ? 1 : -1; }
    renderHomeTable();
  };

  // empresas da cobertura que estao no AI Stack (membros cobertos das etapas)
  var _aiSet = null;
  function aiStackSet() {
    if (_aiSet) return _aiSet;
    _aiSet = {};
    var S = window.AI_STACK;
    if (S && S.stages) S.stages.forEach(function (st) { st.members.forEach(function (m) { if (!m.uncovered) _aiSet[m.t] = 1; }); });
    return _aiSet;
  }
  window.HOME_GROUP = "all";
  var HOME_MAG7 = { AAPL: 1, MSFT: 1, GOOGL: 1, AMZN: 1, NVDA: 1, META: 1, TSLA: 1 };
  function homeGroupPass(r) {
    var g = window.HOME_GROUP;
    if (g === "all") return true;
    if (g === "ai") return !!aiStackSet()[r.ticker];
    if (g === "mag7") return !!HOME_MAG7[r.ticker];
    if (g === "software") return r.sector === "Software";
    if (g === "consumer") return /Consumer|Retail|Travel|E-commerce|Mobility/.test(r.sector || "");
    return true;
  }
  window.setHomeGroup = function (g) {
    window.HOME_GROUP = g;
    document.querySelectorAll("#home-app-body .home-chip").forEach(function (b) {
      b.classList.toggle("active", b.getAttribute("data-grp") === g);
    });
    renderHomeTable();
  };
  window.AI_STACK_FILTER = false; // compat
  window.toggleAiStackFilter = function () { window.setHomeGroup(window.HOME_GROUP === "ai" ? "all" : "ai"); };

  window.renderHomeTable = function () {
    var q = (el("home-filter").value || "").toLowerCase().trim();
    var rows = HOME.rows.filter(function (r) {
      if (!homeGroupPass(r)) return false;
      if (!q) return true;
      return (r.name + " " + r.ticker + " " + (r.sector || "")).toLowerCase().indexOf(q) >= 0;
    });
    // overlay de preço LIVE (LiveQuotes, padrão da referência): não-mutante — sem feed, rows baked intactos
    if (window.LiveQuotes && window.LiveQuotes.state.on) {
      rows = rows.map(function (r) { return window.LiveQuotes.overlay(r.ticker, r); });
    }
    rows = sortRows(rows);

    var cols = visibleCols();
    // grupo header (linha 1) + colunas (linha 2)
    var groups = []; var last = null;
    cols.forEach(function (c) {
      if (c.grp !== last) { groups.push({ grp: c.grp, span: 1 }); last = c.grp; }
      else groups[groups.length - 1].span++;
    });
    var gh = "<tr class='grp-row'>" + groups.map(function (g) {
      return "<th colspan='" + g.span + "' class='grp " + (g.grp ? "grp-on" : "") + "'>" + g.grp + "</th>";
    }).join("") + "</tr>";
    var hh = "<tr>" + cols.map(function (c) {
      var arrow = state.sortKey === c.key ? (state.sortDir < 0 ? " ▾" : " ▴") : "";
      var sub = c.sub ? "<span class='th-sub'>" + c.sub + "</span>" : "";
      return "<th class='sortable" + (c.key === "name" ? " c-first" : "") + "' style='text-align:" + c.align + "' onclick=\"sortHome('" + c.key + "')\">" + c.label + arrow + sub + "</th>";
    }).join("") + "</tr>";

    // indices: cartoes acima da tabela (nao competem com as empresas)
    var bw = el("home-bench");
    if (!bw) { bw = document.createElement("div"); bw.id = "home-bench"; bw.className = "home-bench";
      var tw = document.querySelector("#home-app-body .home-table-wrap"); if (tw) tw.parentNode.insertBefore(bw, tw); }
    bw.innerHTML = (HOME.benchmarks || []).map(function (r) {
      var lr = (window.LiveQuotes && window.LiveQuotes.state.on) ? window.LiveQuotes.overlay(r.ticker, r) : r;
      var cell = function (lbl, v) { return '<div><span>' + lbl + "</span><b class='" + (v == null ? "" : (v >= 0 ? "pos" : "neg")) + "'>" + (v == null ? "—" : (v > 0 ? "+" : "") + v.toFixed(1) + "%") + "</b></div>"; };
      return '<div class="bench-card"><div class="bench-name">' + r.name + ' <span>' + r.ticker + '</span></div><div class="bench-px">' + fmtPrice(lr.price, true) + "</div>" +
        '<div class="bench-rets">' + cell("1D", oneDay(lr)) + cell("5D", lr.d5) + cell("30D", lr.d30) + cell("YTD", lr.ytd) + "</div></div>";
    }).join("");

    var body = rows.map(function (r) {
      var hasDeep = !!DATA[r.ticker] || !!(window.EQ_OV && window.EQ_OV[r.ticker]);
      return "<tr class='hrow" + (hasDeep ? "" : " no-deep") + "' onclick=\"openCompany('" + r.ticker + "')\">" +
        cols.map(function (c) { return cellHtml(c, r); }).join("") + "</tr>";
    }).join("");
    var benchHtml = "";
    el("home-table").innerHTML = "<thead>" + gh + hh + "</thead><tbody>" + benchHtml + body + "</tbody>";
    var live = window.LiveQuotes && window.LiveQuotes.state.on;
    el("home-count").textContent = rows.length + " of " + HOME.rows.length + " companies · " + (live ? "live prices" : "prices as of " + fmtDate(HOME.as_of));
  };

  window.openCompany = function (ticker) {
    switchTopBar("company");
    if (DATA[ticker] || (window.EQ_OV && window.EQ_OV[ticker])) { selectCompany(ticker); }
    else { state.ticker = ticker; renderHeader(); el("view-container").innerHTML =
      '<div class="empty-view"><p>Deep-dive de <strong>' + ticker + '</strong> not yet generated.</p>' +
      '<p class="hint">Run <code>site/build/build.py ' + ticker + '</code> (requires <code>wiki/' + ticker + '.md</code>).</p></div>'; }
  };

  /* ---------- Company deep-dive ---------- */
  function nameFor(t) {
    if (DATA[t] && DATA[t].meta && DATA[t].meta.nome_empresa) return DATA[t].meta.nome_empresa;
    var hr = (HOME.rows || []).filter(function (r) { return r.ticker === t; })[0];
    return (hr && hr.name) || (window.EQ_OV && EQ_OV[t] && EQ_OV[t].name) || (window.EQ_IC && EQ_IC[t] && EQ_IC[t].name) || t;
  }
  function companyList() {
    var set = {};
    Object.keys(DATA).forEach(function (t) { set[t] = 1; });
    Object.keys(window.EQ_OV || {}).forEach(function (t) { set[t] = 1; });  // empresas sem wiki (só dados ricos)
    Object.keys(window.EQ_IC || {}).forEach(function (t) { set[t] = 1; });  // empresas só com Investment Case (sem ov/wiki)
    return Object.keys(set).sort(function (a, b) { return nameFor(a).localeCompare(nameFor(b)); });
  }
  function renderCompanyList(filter) {
    var box = el("company-list"); if (!box) return;
    var q = (filter || "").trim().toLowerCase();
    var items = companyList().filter(function (t) {
      if (!q) return true;
      return t.toLowerCase().indexOf(q) >= 0 || nameFor(t).toLowerCase().indexOf(q) >= 0;
    });
    box.innerHTML = items.map(function (t) {
      var active = t === state.ticker ? " active" : "";
      return '<button class="company-item' + active + '" onclick="selectCompany(\'' + t + '\')" title="' + nameFor(t).replace(/"/g, "&quot;") + '">' +
        '<span class="ci-ticker">' + t + '</span><span class="ci-name">' + nameFor(t) + '</span></button>';
    }).join("") || '<div class="company-empty">No match</div>';
    var act = box.querySelector(".company-item.active");
    if (act && !q && act.scrollIntoView) act.scrollIntoView({ block: "nearest" });
  }
  function displayName(t) { return (NAME_OVERRIDE[t] || shortName(nameFor(t))) + " (" + t + ")"; }
  function setSearchToCurrent() { var s = el("company-search"); if (s && state.ticker) s.value = displayName(state.ticker); }
  window.openCompanyList = function () { var b = el("company-list"); if (b) { renderCompanyList(""); b.classList.add("open"); } };
  window.closeCompanyList = function () { var b = el("company-list"); if (b) b.classList.remove("open"); setSearchToCurrent(); };
  window.filterCompanies = function (q) { var b = el("company-list"); if (b) b.classList.add("open"); renderCompanyList(q); };
  // Preco/mkt cap LIVE do Home (atualizado no EOD) — usado pelas deep-dives p/ nao mostrar valor congelado no build
  window.liveMkt = function (t) {
    var r = (HOME.rows || []).filter(function (x) { return x.ticker === t; })[0];
    return r && r.price != null ? { price: r.price, mktcap: r.mktcap, ytd: r.ytd, asof: HOME.as_of } : null;
  };
  function renderHeader() {
    var rec = DATA[state.ticker];
    var hrow = (HOME.rows || []).filter(function (r) { return r.ticker === state.ticker; })[0];
    if (!rec && !hrow) { el("company-header").innerHTML = ""; return; }
    var m = (rec && rec.meta) || {};
    var name = m.nome_empresa || (hrow && hrow.name) || state.ticker;
    var sub = [];
    if (m.setor || (hrow && hrow.sector)) sub.push(m.setor || hrow.sector);
    if (hrow && hrow.mktcap) sub.push("Mkt cap " + fmtMktCap(hrow.mktcap));
    if (hrow && hrow.price) sub.push("$" + fmtPrice(hrow.price) + "  " + (hrow.ytd != null ? "YTD " + fmtPctPlain(hrow.ytd) : ""));
    if (m.fiscal_year_end) sub.push("FY end: " + m.fiscal_year_end);
    // privacidade: status de tese/posição não é exibido no site público (Paulo, 06-Ago-2026)
    var badge = "";
    el("company-header").innerHTML =
      '<button class="pdf-fab" onclick="window.print()" title="Download this page as PDF"><img src="assets/pdf-icon.svg" alt="PDF"></button>' +
      '<h2 class="ch-name">' + name + '<span class="ch-ticker">' + state.ticker + "</span> " + badge + "</h2>" +
      '<div class="ch-sub">' + sub.map(function (s) { return "<span>" + s + "</span>"; }).join("") + "</div>";
    var ic = window.EQ_IC && window.EQ_IC[state.ticker];
    var upd = (ic && (ic.built_at || ic.as_of)) || (rec && rec.built_at) || m.ultima_atualizacao;
    el("company-meta").innerHTML = upd ? "Last updated: " + fmtUpdated(upd) : "";
    el("company-source").innerHTML = rec ? "<code>" + (rec.source || "") + "</code>" : "—";
  }
  function fmtPctPlain(v) { return (v > 0 ? "+" : "") + v.toFixed(1) + "%"; }
  var MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];
  function fmtUpdated(s) {
    var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(s));
    if (m) return MONTHS[+m[2] - 1] + " " + (+m[3]) + ", " + m[1];
    return s; // já formatada (ex.: "Jun 2026")
  }

  function renderView() {
    var rec = DATA[state.ticker];
    var c = el("view-container");
    // esconde o icone PDF do header na aba Earnings Review (ela tem o proprio botao "Save PDF" — evita redundancia)
    var _fab = document.querySelector("#company-header .pdf-fab");
    if (_fab) _fab.style.display = (state.view === "er") ? "none" : "";
    // Overview rico (EQ_OV) tem prioridade na aba 'ov'
    if (state.view === "ov" && window.EQ_OV && window.EQ_OV[state.ticker] && window.renderOverview) {
      c.innerHTML = window.renderOverview(state.ticker);
      if (window.setupOverviewCharts) window.setupOverviewCharts(c);
      document.querySelectorAll(".nav-btn").forEach(function (b) {
        b.classList.toggle("active", b.getAttribute("data-view") === state.view);
      });
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    // Insider Trading (EQ_INSIDER) na aba 'insider'
    if (state.view === "insider" && window.EQ_INSIDER && window.EQ_INSIDER[state.ticker] && window.renderInsider) {
      c.innerHTML = window.renderInsider(state.ticker);
      document.querySelectorAll(".nav-btn").forEach(function (b) {
        b.classList.toggle("active", b.getAttribute("data-view") === state.view);
      });
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    // Earnings Review (EQ_ER) na aba 'er'
    if (state.view === "er" && window.EQ_ER && window.EQ_ER[state.ticker] && window.renderER) {
      c.innerHTML = window.renderER(state.ticker);
      document.querySelectorAll(".nav-btn").forEach(function (b) {
        b.classList.toggle("active", b.getAttribute("data-view") === state.view);
      });
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    // Price Action (EQ_PA) na aba 'pa'
    if (state.view === "pa" && window.EQ_PA && window.EQ_PA[state.ticker] && window.renderPA) {
      c.innerHTML = window.renderPA(state.ticker);
      if (window.setupPA) window.setupPA();
      document.querySelectorAll(".nav-btn").forEach(function (b) {
        b.classList.toggle("active", b.getAttribute("data-view") === state.view);
      });
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    // Valuation rica (EQ_VAL) na aba 'val'
    if (state.view === "val" && window.EQ_VAL && window.EQ_VAL[state.ticker] && window.renderVal) {
      c.innerHTML = window.renderVal(state.ticker);
      if (window.setupVal) window.setupVal();
      document.querySelectorAll(".nav-btn").forEach(function (b) {
        b.classList.toggle("active", b.getAttribute("data-view") === state.view);
      });
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    // Investment Case rico (EQ_IC) na aba 'ic'
    if (state.view === "ic" && window.EQ_IC && window.EQ_IC[state.ticker] && window.renderIC) {
      c.innerHTML = window.renderIC(state.ticker);
      if (window.setupIC) window.setupIC();
      document.querySelectorAll(".nav-btn").forEach(function (b) {
        b.classList.toggle("active", b.getAttribute("data-view") === state.view);
      });
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    if (!rec) return;
    c.innerHTML = (rec.views && rec.views[state.view]) || "";
    document.querySelectorAll(".nav-btn").forEach(function (b) {
      b.classList.toggle("active", b.getAttribute("data-view") === state.view);
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  window.switchView = function (v) { state.view = v; renderView(); };
  window.selectCompany = function (t) {
    state.ticker = t;
    // empresas só com IC (sem overview rico/wiki) abrem direto no Investment Case
    var hasOv = (window.EQ_OV && EQ_OV[t]) || DATA[t];
    state.view = (!hasOv && window.EQ_IC && EQ_IC[t]) ? "ic" : "ov";
    window.closeCompanyList(); renderHeader(); renderView();
  };

  /* ---------- top-bar ---------- */
  window.switchTopBar = function (which) {
    el("home-app-body").style.display = which === "home" ? "" : "none";
    el("company-app-body").style.display = which === "company" ? "" : "none";
    var ind = el("industries-app-body"); if (ind) ind.style.display = which === "industries" ? "" : "none";
    var thb = el("themes-app-body"); if (thb) thb.style.display = which === "themes" ? "flex" : "none";
    var cab = el("calendar-app-body"); if (cab) cab.style.display = which === "calendar" ? "" : "none";
    var asb = el("aistack-app-body"); if (asb) asb.style.display = which === "aistack" ? "" : "none";
    var rsb = el("returns-app-body"); if (rsb) rsb.style.display = which === "returns" ? "" : "none";
    var chb = el("charts-app-body"); if (chb) chb.style.display = which === "charts" ? "" : "none";
    var pfb = el("portfolio-app-body"); if (pfb) pfb.style.display = which === "portfolio" ? "" : "none";
    var trb = el("tracker-app-body"); if (trb) trb.style.display = which === "tracker" ? "" : "none";
    el("tb-home").classList.toggle("active", which === "home");
    el("tb-company").classList.toggle("active", which === "company");
    var tbi = el("tb-industries"); if (tbi) tbi.classList.toggle("active", which === "industries");
    var tbth = el("tb-themes"); if (tbth) tbth.classList.toggle("active", which === "themes");
    var tbc = el("tb-calendar"); if (tbc) tbc.classList.toggle("active", which === "calendar");
    var tba = el("tb-aistack"); if (tba) tba.classList.toggle("active", which === "aistack");
    var tbr = el("tb-returns"); if (tbr) tbr.classList.toggle("active", which === "returns");
    var tbch = el("tb-charts"); if (tbch) tbch.classList.toggle("active", which === "charts");
    var tbpf = el("tb-portfolio"); if (tbpf) tbpf.classList.toggle("active", which === "portfolio");
    var tbtr = el("tb-tracker"); if (tbtr) tbtr.classList.toggle("active", which === "tracker");
    if (which === "industries" && !window._indInit) { window._indInit = 1; selectIndustry("advertising"); }
    if (which === "themes" && window.renderThemes) window.renderThemes();
    if (which === "calendar" && window.renderCalendar) window.renderCalendar();
    if (which === "aistack" && window.renderAIStack) window.renderAIStack();
    if (which === "returns" && window.renderReturns) window.renderReturns();
    if (which === "charts" && window.renderCharts) window.renderCharts();
    if (which === "portfolio" && window.renderPortfolio) window.renderPortfolio();
    if (which === "tracker" && window.renderTracker) window.renderTracker();
  };

  /* ---------- Calendar tab (todas as datas de earnings, Bloomberg oficial) ---------- */
  var CAL_MO = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  var CAL_DOW = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  window.renderCalendar = function () {
    var c = el("calendar-container"); if (!c) return;
    var cal = window.EQ_CAL || {}, evs = cal.events || [];
    if (!evs.length) { c.innerHTML = '<div class="cal-wrap"><p class="cal-empty">No calendar data yet.</p></div>'; return; }
    var today = cal.as_of || "", tw = cal.this_week || {}, nw = cal.next_week || {};
    // auto-limpeza: some com prints já ocorridos usando o RELÓGIO do navegador (não o as_of do build),
    // mantendo o print do PRÓPRIO dia (é o dia em que mais se olha o calendário)
    var now = new Date();
    var todayLocal = now.getFullYear() + "-" + String(now.getMonth() + 1).padStart(2, "0") + "-" + String(now.getDate()).padStart(2, "0");
    var past = evs.filter(function (e) { return e.date < todayLocal; });
    evs = evs.filter(function (e) { return e.date >= todayLocal; });
    if (!evs.length) { c.innerHTML = '<div class="cal-wrap"><p class="cal-empty">Sem prints futuros no dado atual — rodar o build do calendário.</p></div>'; return; }
    var html = '<div class="cal-head"><h2>Earnings Calendar</h2><p>Next earnings date per covered company · <b>Bloomberg EXPECTED_REPORT_DT</b> (official source) · updates daily · as of ' + today +
      '<br><span class="cal-legend"><span class="cal-st cal-st-c">Confirmed</span> = ≤3 semanas do print (heurística sobre a data BBG; grandes nomes conferidos vs anúncio da empresa) · <span class="cal-st cal-st-e">Expected</span> = estimativa Bloomberg por padrão histórico' +
      (past.length ? ' · <span class="cal-past-note">' + past.length + ' print(s) já reportado(s) ocultos — ver a aba Company/ER</span>' : "") + "</span></p></div>";
    // ---- GRID SEMANAL (seg-sex): a posição espacial carrega a data — 4 semanas + lista compacta adiante ----
    var MS = 86400000;
    function toD(s) { return new Date(s + "T00:00:00"); }
    function iso(dt) { return dt.getFullYear() + "-" + String(dt.getMonth() + 1).padStart(2, "0") + "-" + String(dt.getDate()).padStart(2, "0"); }
    var t0 = toD(todayLocal);
    var monday = new Date(t0.getTime() - ((t0.getDay() + 6) % 7) * MS);
    var horizon = new Date(monday.getTime() + 28 * MS);
    var byDate = {};
    evs.forEach(function (e) { (byDate[e.date] = byDate[e.date] || []).push(e); });
    function chip(e) {
      var deep = DATA[e.ticker] || (window.EQ_OV && window.EQ_OV[e.ticker]);
      var er = window.EQ_ER && window.EQ_ER[e.ticker];
      var rx = er && er.bar && er.bar.reaction;
      var tip = e.name + " · " + (e.status === "Confirmed" ? "Confirmed" : "Expected (est. BBG)") +
        (rx && rx.pct != null ? " · últ. print " + (er.quarter_label || "") + ": " + (rx.pct > 0 ? "+" : "") + rx.pct.toFixed(1) + "% EOD"
          : (e.last && e.last !== "None" ? " · último: " + e.last : ""));
      return '<span class="calw-chip' + (e.status === "Confirmed" ? " c" : " x") + (deep ? " link" : "") + '" data-eqtip="' + tip + '"' +
        (deep ? ' onclick="openCompanyER(\'' + e.ticker + '\')"' : "") + ">" + e.ticker + "</span>";
    }
    var gridHtml = "";
    for (var w = 0; w < 4; w++) {
      var ws = new Date(monday.getTime() + w * 7 * MS);
      var we = new Date(ws.getTime() + 4 * MS);
      var wkEvents = 0, cells = "";
      for (var dci = 0; dci < 5; dci++) {
        var dd = new Date(ws.getTime() + dci * MS), diso = iso(dd);
        var list = byDate[diso] || [];
        wkEvents += list.length;
        var cls = "calw-day" + (diso === todayLocal ? " today" : (diso < todayLocal ? " past" : ""));
        cells += '<div class="' + cls + '"><div class="calw-dh">' + CAL_DOW[dd.getDay()] + " <b>" + dd.getDate() + "</b>" +
          (diso === todayLocal ? ' <span class="calw-today">hoje</span>' : "") + '</div><div class="calw-cell">' + list.map(chip).join("") + "</div></div>";
      }
      var wkend = [5, 6].map(function (k) {
        var dd2 = new Date(ws.getTime() + k * MS);
        return (byDate[iso(dd2)] || []).map(function (e) { return '<span class="calw-wk-note">' + CAL_DOW[dd2.getDay()] + " " + dd2.getDate() + "</span>" + chip(e); }).join("");
      }).join("");
      var lbl = CAL_MO[ws.getMonth()].slice(0, 3) + " " + ws.getDate() + " – " + CAL_MO[we.getMonth()].slice(0, 3) + " " + we.getDate() +
        (w === 0 ? " · <b>this week</b>" : (w === 1 ? " · next week" : ""));
      gridHtml += '<div class="calw-wklbl">' + lbl + (wkEvents ? ' <span class="calw-count">' + wkEvents + " print" + (wkEvents > 1 ? "s" : "") + "</span>" : "") + "</div>" +
        '<div class="calw-grid">' + cells + "</div>" + (wkend ? '<div class="calw-wkend">Fim de semana: ' + wkend + "</div>" : "");
    }
    var later = evs.filter(function (e) { return toD(e.date) >= horizon; });
    if (later.length) {
      var lg = {}, lo = [];
      later.forEach(function (e) { var m = e.date.slice(0, 7); if (!lg[m]) { lg[m] = []; lo.push(m); } lg[m].push(e); });
      gridHtml += '<div class="calw-later-h">Mais adiante</div>' + lo.map(function (m) {
        var byD = {}, ds = [];
        lg[m].forEach(function (e) { if (!byD[e.date]) { byD[e.date] = []; ds.push(e.date); } byD[e.date].push(e); });
        return '<div class="cal-month-h">' + CAL_MO[+m.slice(5, 7) - 1] + " " + m.slice(0, 4) + '</div><div class="calw-later">' + ds.map(function (d) {
          var x = toD(d);
          return '<span class="calw-ld"><b>' + CAL_DOW[x.getDay()] + " " + x.getDate() + "</b> " + byD[d].map(chip).join("") + "</span>";
        }).join("") + "</div>";
      }).join("");
    }
    c.innerHTML = '<div class="cal-wrap">' + html + gridHtml + "</div>";
  };
  window.selectIndustry = function (key) {
    window._indKey = key;
    var c = el("industry-container");
    if (c && window.renderIndustry) c.innerHTML = window.renderIndustry(key);
    document.querySelectorAll("#industries-app-body .nav-btn").forEach(function (b) {
      b.classList.toggle("active", b.getAttribute("data-ind") === key);
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  /* ---------- UPDATES feed (Home) ---------- */
  var updShown = 5;
  var UPD_MO = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  function updDate(iso) { var p = String(iso).split("-"); return p.length === 3 ? UPD_MO[+p[1] - 1] + " " + (+p[2]) + ", " + p[0] : iso; }
  // abre a empresa direto no Earnings Review
  window.openCompanyER = function (t) { openCompany(t); if (window.switchView) window.switchView("er"); };
  // torna os nomes de empresas cobertas (em <b>...</b>) clicaveis -> ER
  function linkifyCos(html) {
    return String(html).replace(/<b>([^<]+)<\/b>/g, function (m, inner) {
      var mt = inner.match(/\(([A-Z]{1,6})\)/);
      var tk = mt ? mt[1] : (/^[A-Z]{1,6}$/.test(inner.trim()) ? inner.trim() : null);
      if (tk && (DATA[tk] || (window.EQ_OV && window.EQ_OV[tk])))
        return '<a class="upd-co" href="#" onclick="openCompanyER(\'' + tk + '\');return false">' + m + "</a>";
      return m;
    });
  }
  window.renderUpdates = function () {
    var c = el("home-updates"); if (!c) return;
    var ups = HOME.updates || [];
    if (!ups.length) { c.innerHTML = ""; return; }
    var tagcls = { COVERAGE: "upd-cov", EARNINGS: "upd-ern", INDUSTRY: "upd-ind" };
    var rows = ups.slice(0, updShown).map(function (u) {
      var st = u.status ? '<span class="upd-st upd-st-' + (u.status === "FINALIZED" ? "f" : "p") + '">' + u.status + "</span>" : "";
      return '<div class="upd-row"><span class="upd-tag ' + (tagcls[u.tag] || "") + '">' + u.tag + "</span>" + st +
        '<span class="upd-date">' + updDate(u.date) + "</span><span class=\"upd-txt\">" + linkifyCos(u.html) + "</span></div>";
    }).join("");
    var more = "";
    if (ups.length > 5) {
      more = updShown < ups.length
        ? '<button class="upd-more" onclick="updToggle()">Mostrar mais ' + (ups.length - updShown) + " ▾</button>"
        : '<button class="upd-more" onclick="updToggle()">Mostrar menos ▴</button>';
    }
    c.innerHTML = '<div class="upd-card"><div class="upd-head">UPDATES</div>' + rows + more + "</div>";
  };
  window.updToggle = function () { updShown = (updShown < (HOME.updates || []).length) ? (HOME.updates || []).length : 5; window.renderUpdates(); };

  /* ---------- Key Events (proximos earnings) ---------- */
  var CAL = window.EQ_CAL || {};
  window.renderKeyEvents = function () {
    var c = el("home-keyevents"); if (!c || !CAL.this_week) { if (c) c.innerHTML = ""; return; }
    function line(e) {
      var deep = !!DATA[e.ticker] || (window.EQ_OV && window.EQ_OV[e.ticker]);
      var link = deep ? ' · <a class="ke-link" href="#" onclick="openCompany(\'' + e.ticker + '\');return false">Earnings Review →</a>' : "";
      return '<div class="ke-row"><span class="ke-date">' + updDate(e.date) + '</span><span class="ke-co"><b>' + e.name + " (" + e.ticker + ")</b> earnings" + link + "</span></div>";
    }
    function sec(title, wk) {
      var evs = wk.events || [];
      var body = evs.length ? evs.map(line).join("") : '<div class="ke-empty">No covered company reporting.</div>';
      return '<div class="ke-sec"><div class="ke-sec-h">' + title + ' <span>(' + updDate(wk.start) + " – " + updDate(wk.end) + ")</span></div>" + body + "</div>";
    }
    c.innerHTML = '<div class="ke-card"><div class="upd-head">KEY EVENTS — UPCOMING EARNINGS</div>' +
      sec("This week", CAL.this_week) + sec("Next week", CAL.next_week) + "</div>";
  };

  /* ---------- init ---------- */
  document.addEventListener("DOMContentLoaded", function () {
    el("home-asof").innerHTML = (HOME.as_of ? "market data as of " + HOME.as_of : "") + '<span id="live-badge"></span>';
    window.renderUpdates();
    if (window.renderReportButtons) window.renderReportButtons();
    var first = companyList()[0];
    if (first) { state.ticker = first; }
    renderCompanyList("");
    setSearchToCurrent();
    document.addEventListener("mousedown", function (e) {
      var s = el("company-search"), b = el("company-list");
      if (!s || !b || !b.classList.contains("open")) return;
      if (e.target === s || b.contains(e.target)) return;
      window.closeCompanyList();
    });
    renderHomeTable();
    try { if (first) { renderHeader(); renderView(); } }
    catch (e) { if (window.console) console.error("initial view render failed:", e); }
    switchTopBar("home");
    // link direto de fora (app interno): index.html#company=TICKER
    var m = /company=([A-Za-z0-9.\-]+)/.exec(location.hash || "");
    if (m && window.openCompany) window.openCompany(decodeURIComponent(m[1]).toUpperCase());
  });
})();
