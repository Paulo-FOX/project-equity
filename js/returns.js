/* ===== Returns tab — Return Breakdown (Earnings × Re-rating × Capital) ===== */
(function () {
  function R() { return window.EQ_RETURNS || { rows: [], sp: {}, as_of: "" }; }
  var st = { win: "1y", mode: "full", group: "all", q: "", sortKey: "total", sortDir: -1 };
  var WINS = [["ytd", "YTD"], ["1y", "1Y"], ["2y", "2Y"], ["5y", "5Y"], ["10y", "10Y"]];
  var WINYRS = { ytd: 1, "1y": 1, "2y": 2, "5y": 5, "10y": 10 };
  var MAG7 = { AAPL: 1, MSFT: 1, GOOGL: 1, AMZN: 1, NVDA: 1, META: 1, TSLA: 1 };
  var AISET = { NVDA: 1, AVGO: 1, MU: 1, TSM: 1, ASML: 1, AMD: 1, MSFT: 1, GOOGL: 1, AMZN: 1, META: 1, ORCL: 1, NOW: 1, PLTR: 1, SNOW: 1, CRM: 1, SNDK: 1, INTC: 1 };
  function el(id) { return document.getElementById(id); }

  function annualize(v, yrs, factor) {
    if (v == null) return null;
    return v * factor;
  }
  function rowVals(w, yrs) {
    // returns {total,earn,rerate,cap} in the chosen mode
    if (!w) return null;
    if (st.mode === "full" || yrs <= 1) return { total: w.total, earn: w.earn, rerate: w.rerate, cap: w.cap, ok: w.ok };
    var ta = (Math.pow(1 + (w.total || 0) / 100, 1 / yrs) - 1) * 100;
    var f = (w.total && Math.abs(w.total) > 0.01) ? ta / w.total : 1;
    return { total: round1(ta), earn: w.earn == null ? null : round1(w.earn * f), rerate: w.rerate == null ? null : round1(w.rerate * f), cap: w.cap == null ? null : round1(w.cap * f), ok: w.ok };
  }
  function round1(v) { return Math.round(v * 10) / 10; }
  function pct(v, strong) {
    if (v == null) return '<span class="ret-na">n/a</span>';
    var c = v >= 0 ? "ret-pos" : "ret-neg";
    return '<span class="' + c + (strong ? " ret-strong" : "") + '">' + (v >= 0 ? "+" : "") + v.toFixed(1) + "%</span>";
  }
  function passGroup(r) {
    if (st.group === "all") return true;
    if (st.group === "ai") return !!AISET[r.ticker];
    if (st.group === "mag7") return !!MAG7[r.ticker];
    if (st.group === "software") return r.sector === "Software";
    if (st.group === "semis") return r.sector === "Semiconductors";
    if (st.group === "consumer") return /Consumer|Retail|Travel|E-commerce|Mobility/.test(r.sector || "");
    return true;
  }
  function passQ(r) {
    if (!st.q) return true;
    var s = (r.ticker + " " + r.name + " " + (r.sector || "")).toLowerCase();
    return s.indexOf(st.q.toLowerCase()) >= 0;
  }

  window.renderReturns = function () {
    var c = el("returns-container"); if (!c) return;
    var data = R(), yrs = WINYRS[st.win];
    var sp = rowVals((data.sp || {})[st.win], yrs);
    var rows = (data.rows || []).filter(function (r) { return passGroup(r) && passQ(r); })
      .map(function (r) { return { r: r, v: rowVals((r.win || {})[st.win], yrs) }; })
      .filter(function (x) { return x.v && x.v.total != null; });
    // sort
    rows.sort(function (a, b) {
      var av = a.v[st.sortKey], bv = b.v[st.sortKey];
      if (av == null) av = -1e9; if (bv == null) bv = -1e9;
      return (av - bv) * st.sortDir;
    });
    var ncov = (data.rows || []).filter(function (r) { var w = (r.win || {})[st.win]; return w && w.ok; }).length;
    var ntot = (data.rows || []).length;

    var winBtns = WINS.map(function (w) {
      return '<button class="ret-seg' + (st.win === w[0] ? " active" : "") + '" onclick="retWin(\'' + w[0] + '\')">' + w[1] + "</button>";
    }).join("");
    var modeBtns = '<button class="ret-seg' + (st.mode === "full" ? " active" : "") + '" onclick="retMode(\'full\')">Full period</button>' +
      '<button class="ret-seg' + (st.mode === "peryear" ? " active" : "") + '" onclick="retMode(\'peryear\')">Per year</button>';
    var groups = [["all", "All"], ["ai", "⚡ AI Stack"], ["mag7", "Mag 7"], ["semis", "Semiconductors"], ["software", "Software"], ["consumer", "Consumer"]];
    var grpBtns = groups.map(function (g) {
      return '<button class="ret-chip' + (st.group === g[0] ? " active" : "") + '" onclick="retGroup(\'' + g[0] + '\')">' + g[1] + "</button>";
    }).join("");

    function arrow(k) { return st.sortKey === k ? (st.sortDir < 0 ? " ▾" : " ▴") : ""; }
    function th(k, label, cls) { return '<th class="' + (cls || "") + ' ret-sortable" onclick="retSort(\'' + k + '\')">' + label + arrow(k) + "</th>"; }

    var head =
      '<div class="ret-head"><h2>Return Breakdown</h2>' +
      '<p>Total shareholder return over the window, split into three components that reconcile exactly: <b>Earnings</b> (net income growth), <b>Re-rating</b> (multiple change), and <b>Capital return</b> (dividends + net buybacks). Click a column to sort; click a row to open the company.</p></div>' +
      '<div class="ret-toolbar">' +
      '<div class="ret-segwrap">' + winBtns + '</div>' +
      '<div class="ret-segwrap">' + modeBtns + '</div>' +
      '<input type="text" id="ret-filter" class="ret-filterbox" placeholder="Filter by company, ticker, or sector…" oninput="retFilter(this.value)" value="' + (st.q || "") + '">' +
      "</div>" +
      '<div class="ret-chips">' + grpBtns + '</div>' +
      '<div class="ret-coverage"><b>' + ncov + " of " + ntot + " with decomposition</b> · market data as of " + (data.as_of || "") +
      " · " + (st.mode === "peryear" ? "annualized" : "full-period cumulative") + "</div>";

    var ths =
      "<thead><tr>" +
      '<th class="ret-co">Company</th><th>Ticker</th><th class="ret-sec">Sector</th>' +
      th("fwd", "Fwd P/E", "ret-num") +
      th("total", "Total Return", "ret-num ret-total") +
      th("earn", "Earnings", "ret-num") +
      th("rerate", "Re-rating", "ret-num") +
      th("cap", "Div + Net Buybacks", "ret-num") +
      "</tr></thead>";

    function tr(r, v, bench) {
      var cls = bench ? "ret-row ret-bench" : "ret-row";
      var click = bench ? "" : ' onclick="openCompany(\'' + r.ticker + '\')"';
      var fwd = (r.fwd_pe != null && !bench) ? r.fwd_pe.toFixed(1) + "x" : (bench ? (r.fwd_pe ? r.fwd_pe.toFixed(1) + "x" : "—") : "—");
      var aibadge = AISET[r.ticker] && !bench ? ' <span class="ret-ai">⚡</span>' : "";
      return "<tr class='" + cls + "'" + click + ">" +
        '<td class="ret-co">' + (r.name || r.ticker) + aibadge + "</td>" +
        '<td class="ret-tk">' + r.ticker + "</td>" +
        '<td class="ret-sec">' + (bench ? "Index" : (r.sector || "—")) + "</td>" +
        '<td class="ret-num ret-fwd">' + fwd + "</td>" +
        '<td class="ret-num ret-total">' + pct(v.total, true) + "</td>" +
        '<td class="ret-num">' + (bench ? '<span class="ret-na">—</span>' : pct(v.earn)) + "</td>" +
        '<td class="ret-num">' + (bench ? '<span class="ret-na">—</span>' : pct(v.rerate)) + "</td>" +
        '<td class="ret-num">' + pct(v.cap) + "</td>" +
        "</tr>";
    }

    var body = "<tbody>";
    if (sp) body += tr({ ticker: "SPX", name: "S&P 500", fwd_pe: null }, sp, true);
    rows.forEach(function (x) { body += tr(x.r, x.v, false); });
    body += "</tbody>";

    c.innerHTML = head +
      '<div class="table-wrap ret-table-wrap"><table class="ret-table">' + ths + body + "</table></div>" +
      '<div class="ret-foot">Total return = split-adjusted price (history) + dividends. <b>Re-rating</b> uses <b>forward P/E (Bloomberg BEST_PE_RATIO)</b> where the estimate history covers the window — so <b>Earnings = forward (NTM consensus, non-GAAP)</b> growth, same method as the reference. For windows older than the available forward history, it falls back to <b>trailing net income (SEC EDGAR)</b>. <b>Net buybacks</b> = diluted-share change, split-adjusted. Components reconcile to Total exactly via log attribution. A couple of names with short forward history &amp; no clean trailing show total return only.</div>';
  };

  window.retWin = function (w) { st.win = w; window.renderReturns(); };
  window.retMode = function (m) { st.mode = m; window.renderReturns(); };
  window.retGroup = function (g) { st.group = g; window.renderReturns(); };
  window.retFilter = function (v) { st.q = v; window.renderReturns(); };
  window.retSort = function (k) {
    if (st.sortKey === k) st.sortDir = -st.sortDir;
    else { st.sortKey = k; st.sortDir = (k === "fwd") ? 1 : -1; }
    window.renderReturns();
  };
})();
