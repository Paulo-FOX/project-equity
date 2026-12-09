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
    var qqq = rowVals((data.qqq || {})[st.win], yrs);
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
    // larguras fixas (padrao da referencia): a tabela nao estica — cada coluna leva so o que precisa
    var COLW = [150, 56, 116, 62, 84, 80, 80, 88];
    var colgroup = "<colgroup>" + COLW.map(function (w) { return '<col style="width:' + w + 'px">'; }).join("") + "</colgroup>";

    var head =
      '<div class="ret-head"><h2>Return Breakdown</h2>' +
      '<p>Total shareholder return over the chosen window, split into three components that reconcile exactly: <b>net income growth</b>, <b>multiple re-rating</b>, and <b>capital return</b> (net buyback + dividend). Decomposition is absolute; the <b>S&P 500</b> and <b>Nasdaq-100 (QQQ)</b> rows are benchmarks. Click a row to open the company.</p></div>' +
      '<div class="ret-toolbar">' +
      '<div class="ret-segwrap">' + winBtns + '</div>' +
      '<div class="ret-segwrap">' + modeBtns + '</div>' +
      '<input type="text" id="ret-filter" class="ret-filterbox" placeholder="Filter by company, ticker, or sector…" oninput="retFilter(this.value)" value="' + (st.q || "") + '">' +
      "</div>" +
      '<div class="ret-chips">' + grpBtns + '</div>' +
      '<div class="ret-coverage"><span class="ret-covlabel">Coverage</span> <span class="ret-covbadge">' + ncov + " of " + ntot + " with data</span> · prices through " + (data.px_through || data.as_of || "") +
      " · forward P/E = NTM; EPS implied = price ÷ fwd P/E · " + (st.mode === "peryear" ? "annualized" : "full-period cumulative") + "</div>";

    var ths =
      "<thead>" +
      '<tr class="ret-suphdr"><th colspan="5"></th>' +
      '<th colspan="3" class="ret-brk ret-brk-first ret-brk-super">Return Breakdown</th></tr>' +
      "<tr>" +
      '<th class="ret-co">Company</th><th class="ret-tkh">Ticker</th><th class="ret-sec">Sector</th>' +
      th("fwd", "Fwd P/E", "ret-num") +
      th("total", "Total Return", "ret-num ret-total") +
      th("earn", "Earnings", "ret-num ret-brk ret-brk-first") +
      th("rerate", "Re-rating", "ret-num ret-brk") +
      th("cap", "Dividends + Net Buybacks", "ret-num ret-brk") +
      "</tr></thead>";

    function tr(r, v, bench, divCls) {
      var cls = bench ? ("ret-row ret-bench" + (divCls ? " " + divCls : "")) : "ret-row";
      var click = bench ? "" : ' onclick="openCompany(\'' + r.ticker + '\')"';
      var fwd = (r.fwd_pe != null && !bench) ? r.fwd_pe.toFixed(1) + "x" : (bench ? (r.fwd_pe ? r.fwd_pe.toFixed(1) + "x" : "—") : "—");
      var aibadge = AISET[r.ticker] && !bench ? ' <span class="ret-ai">⚡</span>' : "";
      return "<tr class='" + cls + "'" + click + ">" +
        '<td class="ret-co">' + (r.name || r.ticker) + aibadge + "</td>" +
        '<td class="ret-tk">' + r.ticker + "</td>" +
        '<td class="ret-sec">' + (bench ? "Index" : (r.sector || "—")) + "</td>" +
        '<td class="ret-num ret-fwd">' + fwd + "</td>" +
        '<td class="ret-num ret-total">' + pct(v.total, true) + "</td>" +
        // indices tambem decompoem: fwd P/E do SPX/NDX (Bloomberg BEST_PE_RATIO) da o EPS forward implicito.
        // Indice nao recompra acao -> a coluna "Dividends + Net Buybacks" e so dividendo.
        '<td class="ret-num ret-brk ret-brk-first">' + pct(v.earn) + "</td>" +
        '<td class="ret-num ret-brk">' + pct(v.rerate) + "</td>" +
        '<td class="ret-num ret-brk">' + pct(v.cap) + "</td>" +
        "</tr>";
    }

    // Ordenado por Total Return DESC, os benchmarks saem do topo e assumem seu RANK: a linha do S&P
    // vira o divisor vermelho (acima = bateu o indice, abaixo = perdeu); o QQQ vira um divisor discreto.
    // Em qualquer outra ordenacao eles voltam fixos no topo (comparar rank so faz sentido no ranking).
    var byTotalDesc = (st.sortKey === "total" && st.sortDir < 0);
    // fwd P/E do indice vive dentro da janela (e um NIVEL atual, igual em todas — pega da janela corrente)
    var spFpe = ((data.sp || {})[st.win] || {}).fwd_pe, qqqFpe = ((data.qqq || {})[st.win] || {}).fwd_pe;
    var spRow = sp ? tr({ ticker: "SPX", name: "S&P 500", fwd_pe: spFpe }, sp, true, byTotalDesc ? "ret-divider" : "") : "";
    var qqqRow = qqq ? tr({ ticker: "QQQ", name: "Nasdaq-100 (QQQ)", fwd_pe: qqqFpe }, qqq, true, byTotalDesc ? "ret-divider2" : "") : "";
    var coRows = rows.map(function (x) { return { html: tr(x.r, x.v, false), total: x.v.total }; });
    var body = "<tbody>";
    if (byTotalDesc) {
      // insere cada benchmark na posicao do seu retorno (o maior primeiro, p/ os indices nao se cruzarem)
      var marks = [];
      if (sp) marks.push({ html: spRow, total: sp.total });
      if (qqq) marks.push({ html: qqqRow, total: qqq.total });
      marks.sort(function (a, b) { return (b.total || -1e9) - (a.total || -1e9); });
      var out = coRows.slice(), ins;
      marks.forEach(function (m) {
        for (ins = 0; ins < out.length; ins++) if (out[ins].total == null || out[ins].total < m.total) break;
        out.splice(ins, 0, m);
      });
      body += out.map(function (x) { return x.html; }).join("");
    } else {
      body += spRow + qqqRow + coRows.map(function (x) { return x.html; }).join("");
    }
    body += "</tbody>";

    c.innerHTML = head +
      '<div class="ic-sec-bar">Return Breakdown — Earnings × Re-rating × Capital Return</div>' +
      '<div class="table-wrap ret-table-wrap"><table class="ret-table">' + colgroup + ths + body + "</table></div>" +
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
