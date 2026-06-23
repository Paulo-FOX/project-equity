/* Project Equity — aba Valuation: P/E histórico (Forward NTM since 2021 / Trailing 12M since IPO)
   + tabela de crescimento (CAGR · consenso · FOX). */
(function () {
  "use strict";
  var VAL = window.EQ_VAL || {};
  var cur = { ticker: null, metric: "forward", range: "MAX" };
  var RANGES = { forward: ["MAX", "5Y", "2Y", "1Y"], trailing: ["MAX", "10Y", "5Y", "2Y"] };
  var METRIC_LABEL = { forward: "Forward P/E (NTM consensus)", trailing: "Trailing P/E (12M)" };

  var MO = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  function fmtDate(iso) { var p = String(iso).split("-"); return p.length === 3 ? MO[+p[1] - 1] + " " + p[2] + ", " + p[0] : iso; }
  function pe(v) { return v == null ? "—" : v.toFixed(1) + "x"; }
  function pct(v) { return v == null ? "—" : (v > 0 ? "+" : "") + v + "%"; }

  function curSeriesAll() { var d = VAL[cur.ticker]; return d && d.pe && d.pe[cur.metric] ? d.pe[cur.metric] : null; }

  function filterRange(series, range) {
    if (range === "MAX" || !series.length) return series;
    var yrs = { "1Y": 1, "2Y": 2, "3Y": 3, "5Y": 5, "10Y": 10 }[range] || 99;
    var last = new Date(series[series.length - 1][0]);
    var cut = new Date(last.getFullYear() - yrs, last.getMonth(), last.getDate()).toISOString().slice(0, 10);
    return series.filter(function (p) { return p[0] >= cut; });
  }

  function stats(series) {
    var v = series.map(function (p) { return p[1]; });
    var avg = v.reduce(function (a, b) { return a + b; }, 0) / v.length;
    var sd = Math.sqrt(v.reduce(function (a, b) { return a + (b - avg) * (b - avg); }, 0) / v.length);
    return { avg: avg, low: Math.min.apply(null, v), high: Math.max.apply(null, v), sigma: sd };
  }

  function card(label, value, sub, vcls, accent) {
    return '<div class="kpi-card" style="border-left-color:' + (accent || "#1b3454") + '">' +
      '<div class="kpi-label">' + label + '</div><div class="kpi-val ' + (vcls || "") + '">' + value + "</div>" +
      (sub ? '<div class="kpi-sub">' + sub + "</div>" : "") + "</div>";
  }

  /* ---------- SOTP / EV-Sales view (empresas deficitárias sem P/E, ex SpaceX) ---------- */
  function fT(b) { // valor em $B -> string $xT / $xB
    if (b == null) return "—";
    return b >= 1000 ? "$" + (b / 1000).toFixed(2) + "T" : "$" + Math.round(b) + "B";
  }
  function sotpBars(parts, marks, maxv) {
    var w = 1000, rowH = 46, padL = 210, padR = 24, padT = 10;
    var h = padT + parts.length * rowH + 70;
    var iw = w - padL - padR;
    var X = function (v) { return padL + (v / maxv) * iw; };
    // grid (escala $B)
    var grid = "", stepB = maxv > 2000 ? 500 : 250;
    for (var g = 0; g <= maxv; g += stepB) {
      grid += '<line x1="' + X(g).toFixed(1) + '" x2="' + X(g).toFixed(1) + '" y1="' + padT + '" y2="' + (padT + parts.length * rowH) + '" stroke="#f1f3f5"/>' +
        '<text x="' + X(g).toFixed(1) + '" y="' + (padT + parts.length * rowH + 16) + '" text-anchor="middle" font-size="10" fill="#94a3b8">' + fT(g) + "</text>";
    }
    var bars = parts.map(function (p, i) {
      var y = padT + i * rowH + 8, bh = 22;
      var x0 = X(p.low_b), x1 = X(p.high_b);
      var col = p.color || "#1b3454";
      return '<rect x="' + x0.toFixed(1) + '" y="' + y + '" width="' + Math.max(2, x1 - x0).toFixed(1) + '" height="' + bh + '" rx="3" fill="' + col + '" opacity="0.85" data-eqtip="' + p.name + ": " + fT(p.low_b) + "–" + fT(p.high_b) + '"/>' +
        '<text x="' + (padL - 10) + '" y="' + (y + 15) + '" text-anchor="end" font-size="11" font-weight="600" fill="#1b3454">' + p.name + "</text>" +
        '<text x="' + (x1 + 6).toFixed(1) + '" y="' + (y + 15) + '" font-size="10" fill="#475569">' + fT(p.low_b) + "–" + fT(p.high_b) + "</text>";
    }).join("");
    var markLines = (marks || []).map(function (m) {
      var x = X(m.v);
      return '<line x1="' + x.toFixed(1) + '" x2="' + x.toFixed(1) + '" y1="' + padT + '" y2="' + (padT + parts.length * rowH + 28) + '" stroke="' + m.color + '" stroke-width="1.4" stroke-dasharray="5 3"/>' +
        '<text x="' + x.toFixed(1) + '" y="' + (padT + parts.length * rowH + 40) + '" text-anchor="middle" font-size="9.5" font-weight="600" fill="' + m.color + '">' + m.label + " " + fT(m.v) + "</text>";
    }).join("");
    return '<svg viewBox="0 0 ' + w + " " + h + '" width="100%">' + grid + bars + markLines + "</svg>";
  }
  function renderSOTPView(ticker, d) {
    var s = d.sotp;
    var _lv = window.liveMkt && window.liveMkt(ticker);
    var liveMc = _lv && _lv.mktcap ? _lv.mktcap / 1e9 : s.mkt_cap_b;
    var evSalesNow = (liveMc / s.rev_fy25);
    var evSales26 = (liveMc / s.rev_fy26e);
    var header = '<div class="val-head"><h2 class="val-title">' + d.name + " (" + ticker + ') — Valuation</h2>' +
      '<div class="val-subh">Loss-making → no P/E band. Lens: <b>EV/Revenue + Sum-of-the-Parts (SOTP)</b> · ' + (s.as_of || "Jun 2026") + "</div></div>";
    var cards = '<div class="kpi-row val-cards">' +
      card("MKT CAP (live)", fT(liveMc), "vs IPO " + fT(s.ipo_mktcap_b), "", "#1b3454") +
      card("MKT CAP / REV FY25", "~" + evSalesNow.toFixed(0) + "x", "$" + s.rev_fy25.toFixed(1) + "B revenue", "neg", "#dc2626") +
      card("MKT CAP / REV FY26E", "~" + evSales26.toFixed(0) + "x", "~$" + s.rev_fy26e.toFixed(0) + "B revenue", "neg", "#dc2626") +
      card("SOTP BASE (FOX)", fT(s.base_low_b) + "–" + fT(s.base_high_b), "vs live " + (liveMc / ((s.base_low_b + s.base_high_b) / 2)).toFixed(1) + "x", "pos", "#16a34a") +
      "</div>";
    var marks = [
      {label: "IPO", v: s.ipo_mktcap_b, color: "#1b3454"},
      {label: "Live", v: liveMc, color: "#16a34a"},
      {label: "Morningstar DCF", v: s.morningstar_b, color: "#dc2626"},
      {label: "ARK 2030", v: s.ark_b, color: "#9333ea"}
    ];
    var maxv = Math.ceil((Math.max(s.ark_b, liveMc, s.parts.reduce(function (a, p) { return a + p.high_b; }, 0)) * 1.05) / 500) * 500;
    var chart = '<div class="chart-box val-chart-box"><div class="cb-title" style="padding:10px 14px 0;font-weight:600;color:#1b3454">Sum-of-the-Parts ($B) — range by segment + value markers</div>' +
      sotpBars(s.parts, marks, maxv) +
      '<div class="val-note" style="margin:0 14px 12px">SOTP is an <b>analyst estimate</b>, explicitly labeled, not company data. Sum of ranges = ' + fT(s.parts.reduce(function (a, p) { return a + p.low_b; }, 0)) + "–" + fT(s.parts.reduce(function (a, p) { return a + p.high_b; }, 0)) + ".</div></div>";
    var partNotes = '<div class="table-wrap"><table class="val-tbl"><thead><tr><th>Part</th><th class="num">Range</th><th>Rationale</th></tr></thead><tbody>' +
      s.parts.map(function (p) {
        return "<tr><td class='vm'>" + p.name + "</td><td class='num'>" + fT(p.low_b) + "–" + fT(p.high_b) + "</td><td>" + (p.note || "") + "</td></tr>";
      }).join("") + "</tbody></table></div>";
    // comps EV/Sales
    var comps = "";
    if (d.comps && d.comps.names) {
      var maxc = Math.max.apply(null, d.comps.ev_sales);
      comps = '<div class="ov-sec-label" style="margin-top:20px">Public comparables — EV/Revenue</div>' +
        '<div class="peers-wrap">' + d.comps.names.map(function (nm, i) {
          var self = i === 0;
          return '<div class="peer-row' + (self ? " peer-self" : "") + '" data-eqtip="' + nm + ": " + d.comps.ev_sales[i] + 'x EV/Sales · $' + d.comps.rev_b[i] + 'B rev"><span class="peer-tk">' + nm +
            '</span><div class="peer-track"><div class="peer-bar" style="width:' + (d.comps.ev_sales[i] / maxc * 100).toFixed(0) + '%"></div></div><span class="peer-pe">' + d.comps.ev_sales[i] + "x</span></div>";
        }).join("") + "</div>" +
        (d.comps.note ? '<div class="val-note">' + d.comps.note + "</div>" : "");
    }
    var growth = "";
    if (d.rows && d.rows.length) {
      var thead = "<tr><th>Metric</th><th class='num'>CAGR 2Y</th><th class='num'>YoY FY25</th><th class='num cons'>FY26E cons.</th></tr>";
      var tbody = d.rows.map(function (r) {
        return "<tr><td class='vm'>" + r.metric + "</td><td class='num g'>" + pct(r.cagr2) + "</td><td class='num g'>" + pct(r.yoy) + "</td><td class='num cons'>" + (r.cons1 || "—") + "</td></tr>";
      }).join("");
      growth = '<div class="ov-sec-label" style="margin-top:20px">Growth</div><div class="table-wrap"><table class="val-tbl"><thead>' + thead + "</thead><tbody>" + tbody + "</tbody></table></div>";
    }
    var note = '<div class="val-note">' + (s.note_html || "") + "</div>";
    return "<div class='val-tab'>" + header + cards + chart + partNotes + comps + growth + note + "</div>";
  }

  window.renderVal = function (ticker) {
    var d = VAL[ticker];
    if (!d) return null;
    if (d.ev_sales_view && d.sotp) return renderSOTPView(ticker, d);
    cur.ticker = ticker;
    cur.metric = (d.pe && d.pe.forward) ? "forward" : "trailing";
    cur.range = "MAX";

    // metric toggle (só mostra os que existem)
    var mt = ["forward", "trailing"].filter(function (m) { return d.pe && d.pe[m]; }).map(function (m) {
      return '<button class="val-metric-btn' + (m === cur.metric ? " active" : "") + '" onclick="valSetMetric(\'' + m + '\')">' +
        (m === "forward" ? "Forward (NTM)" : "Trailing (12M)") + "</button>";
    }).join("");

    var header = '<div class="val-head"><h2 class="val-title">' + d.name + " (" + ticker + ')</h2>' +
      '<div class="val-metric-toggle">' + mt + '</div><div class="val-subh" id="val-subh"></div></div>';

    // tabela de crescimento
    var yoyLab = "FY" + String(d.latest_fy).slice(2) + " YoY";
    var thead = "<tr><th>Metric</th><th class='num'>CAGR 10Y</th><th class='num'>CAGR 5Y</th><th class='num'>" + yoyLab + "</th>" +
      "<th class='num cons'>FY+1e cons.</th><th class='num cons'>FY+2e cons.</th>" +
      "<th class='num ours'>FY+1e FOX</th><th class='num ours'>FY+2e FOX</th></tr>";
    var tbody = d.rows.map(function (r) {
      var tip = r.rationale ? ' data-eqtip="' + r.rationale.replace(/"/g, "&quot;") + '"' : "";
      return "<tr><td class='vm'>" + r.metric + "</td><td class='num g'>" + pct(r.cagr10) + "</td><td class='num g'>" + pct(r.cagr5) +
        "</td><td class='num g'>" + pct(r.yoy) + "</td><td class='num cons'>" + pct(r.cons1) + "</td><td class='num cons'>" + pct(r.cons2) +
        "</td><td class='num ours'" + tip + ">" + pct(r.ours1) + "</td><td class='num ours'" + tip + ">" + pct(r.ours2) + "</td></tr>";
    }).join("");
    var table = "<div class='table-wrap'><table class='val-tbl'><thead>" + thead + "</thead><tbody>" + tbody + "</tbody></table></div>";

    var note = "<div class='val-note'>Historical (≤FY" + String(d.latest_fy).slice(2) + ") = <b>SEC EDGAR</b> (historical EPS uses Net income as a proxy — splits distort per-share EPS). " +
      "Forward <b>cons.</b> = <b>Bloomberg BEst</b> (1FY/2FY); EBIT cons. = — (not researched). <b>Green columns (FOX)</b> = our estimates — <b>hover</b> for the rationale. " +
      "<b>Chart:</b> Forward (NTM) only exists since 2021 on Bloomberg; Trailing (12M) goes back to the IPO — use the toggle.</div>";

    return "<div class='val-tab'>" + header +
      "<div class='kpi-row val-cards' id='val-cards'></div>" + table + note +
      "<div class='val-ranges' id='val-ranges'></div>" +
      "<div class='chart-box val-chart-box'><div id='val-chart'></div></div></div>";
  };

  window.valSetMetric = function (m) {
    cur.metric = m;
    cur.range = (m === "trailing") ? "10Y" : "MAX";
    document.querySelectorAll(".val-metric-btn").forEach(function (b) {
      b.classList.toggle("active", b.textContent.indexOf(m === "forward" ? "Forward" : "Trailing") >= 0);
    });
    refresh();
  };
  window.valSetRange = function (r) { cur.range = r; refresh(); };
  window.setupVal = function () { refresh(); };

  function refresh() {
    var pk = curSeriesAll(); if (!pk) return;
    var d = VAL[cur.ticker];
    // subtitle
    var sub = document.getElementById("val-subh");
    if (sub) sub.textContent = METRIC_LABEL[cur.metric] + " · " + pk.first_year + " → " +
      String(pk.last_date).slice(0, 4) + " · semanal · " + pk.n + " pontos";
    // ranges
    var rc = document.getElementById("val-ranges");
    if (rc) rc.innerHTML = RANGES[cur.metric].map(function (r) {
      return '<button class="val-range-btn' + (r === cur.range ? " active" : "") + '" onclick="valSetRange(\'' + r + '\')">' + r + "</button>";
    }).join("");
    // cards (stats sobre a janela exibida)
    var shown = filterRange(pk.series, cur.range);
    var st = stats(shown);
    var live = pk.live;
    var vsavg = st.avg ? Math.round((live / st.avg - 1) * 100) : null;
    var cc = document.getElementById("val-cards");
    var rlab = cur.range === "MAX" ? "(since " + pk.first_year + ")" : "(" + cur.range + ")";
    if (cc) cc.innerHTML =
      card((cur.metric === "forward" ? "CURRENT FWD P/E" : "CURRENT P/E"), pe(live),
        (vsavg != null ? (vsavg > 0 ? "+" : "") + vsavg + "% vs avg · live" : ""), "", "#1b3454") +
      card("AVG " + rlab, pe(st.avg), "±1σ = " + pe(st.sigma), "neg", "#dc2626") +
      card("LOW " + rlab, pe(st.low), "minimum", "pos", "#16a34a") +
      card("HIGH " + rlab, pe(st.high), "maximum", "neg", "#dc2626");
    drawChart(shown, st);
  }

  function drawChart(series, st) {
    var box = document.getElementById("val-chart"); if (!box || series.length < 2) { if (box) box.innerHTML = ""; return; }
    var avg = st.avg, sig1 = st.avg + st.sigma;
    var vals = series.map(function (p) { return p[1]; });
    var w = 1000, h = 340, pad = { l: 44, r: 58, t: 14, b: 26 };
    var iw = w - pad.l - pad.r, ih = h - pad.t - pad.b;
    var min = Math.min.apply(null, vals), max = Math.max.apply(null, vals);
    max = Math.max(max, sig1); min = Math.min(min, avg);
    var range = (max - min) || 1;
    var X = function (i) { return pad.l + (i / (series.length - 1)) * iw; };
    var Y = function (v) { return pad.t + ih - (v - min) / range * ih; };
    var pts = series.map(function (p, i) { return X(i).toFixed(1) + "," + Y(p[1]).toFixed(1); }).join(" ");
    var step = max - min > 120 ? 40 : (max - min > 50 ? 20 : 10);
    var grid = "";
    for (var g = Math.ceil(min / step) * step; g <= max; g += step) {
      grid += '<line x1="' + pad.l + '" x2="' + (w - pad.r) + '" y1="' + Y(g).toFixed(1) + '" y2="' + Y(g).toFixed(1) + '" stroke="#f1f3f5"/>' +
        '<text x="' + (pad.l - 6) + '" y="' + (Y(g) + 3).toFixed(1) + '" text-anchor="end" font-size="10" fill="#94a3b8">' + g + "x</text>";
    }
    var avgL = '<line x1="' + pad.l + '" x2="' + (w - pad.r) + '" y1="' + Y(avg).toFixed(1) + '" y2="' + Y(avg).toFixed(1) + '" stroke="#dc2626" stroke-width="1.2" stroke-dasharray="6 4"/>' +
      '<text x="' + (w - pad.r + 4) + '" y="' + (Y(avg) + 3).toFixed(1) + '" font-size="10" fill="#dc2626">Avg ' + avg.toFixed(1) + "x</text>";
    var sigL = '<line x1="' + pad.l + '" x2="' + (w - pad.r) + '" y1="' + Y(sig1).toFixed(1) + '" y2="' + Y(sig1).toFixed(1) + '" stroke="#9ca3af" stroke-dasharray="2 3"/>' +
      '<text x="' + (w - pad.r + 4) + '" y="' + (Y(sig1) + 3).toFixed(1) + '" font-size="10" fill="#9ca3af">+1σ ' + sig1.toFixed(1) + "x</text>";
    var xLab = "";
    [0, Math.floor(series.length / 2), series.length - 1].forEach(function (i) {
      xLab += '<text x="' + X(i).toFixed(1) + '" y="' + (h - 7) + '" text-anchor="middle" font-size="10" fill="#94a3b8">' + String(series[i][0]).slice(0, 7) + "</text>";
    });
    // marcador do valor atual na ponta da linha
    var li = series.length - 1, lx = X(li), ly = Y(series[li][1]), lv = series[li][1];
    var endMark = '<circle cx="' + lx.toFixed(1) + '" cy="' + ly.toFixed(1) + '" r="4.5" fill="#16a34a" stroke="#fff" stroke-width="1.5"/>' +
      '<rect x="' + (lx + 7).toFixed(1) + '" y="' + (ly - 11).toFixed(1) + '" width="46" height="22" rx="4" fill="#16a34a"/>' +
      '<text x="' + (lx + 30).toFixed(1) + '" y="' + (ly + 4).toFixed(1) + '" text-anchor="middle" font-size="12.5" font-weight="700" fill="#fff">' + lv.toFixed(1) + "x</text>";
    var guide = '<line class="vhg" x1="0" x2="0" y1="' + pad.t + '" y2="' + (pad.t + ih) + '" stroke="#94a3b8" stroke-dasharray="3 3" visibility="hidden"/>' +
      '<circle class="vhd" r="4" fill="#1b3454" stroke="#fff" stroke-width="1.5" visibility="hidden"/>';
    box.innerHTML = '<svg id="val-svg" viewBox="0 0 ' + w + " " + h + '" width="100%" style="cursor:crosshair">' + grid +
      '<polyline fill="none" stroke="#1b3454" stroke-width="1.3" points="' + pts + '"/>' + avgL + sigL + xLab + endMark + guide + "</svg>";
    wireHover(document.getElementById("val-svg"), series, w, pad, iw, X, Y);
  }

  function wireHover(svg, series, w, pad, iw, X, Y) {
    if (!svg) return;
    var guide = svg.querySelector(".vhg"), dot = svg.querySelector(".vhd"), box = svg.parentNode;
    var tip = box.querySelector(".chart-tip");
    if (!tip) { tip = document.createElement("div"); tip.className = "chart-tip"; box.appendChild(tip); }
    var n = series.length;
    svg.addEventListener("mousemove", function (e) {
      var r = svg.getBoundingClientRect();
      var i = Math.round(((e.clientX - r.left) / r.width * w - pad.l) / iw * (n - 1));
      i = Math.max(0, Math.min(n - 1, i));
      var gx = X(i), gy = Y(series[i][1]);
      guide.setAttribute("x1", gx); guide.setAttribute("x2", gx); guide.setAttribute("visibility", "visible");
      dot.setAttribute("cx", gx); dot.setAttribute("cy", gy); dot.setAttribute("visibility", "visible");
      tip.innerHTML = "<b>" + series[i][1].toFixed(1) + "x</b><span>" + fmtDate(series[i][0]) + "</span>";
      tip.style.display = "block";
      var pr = box.getBoundingClientRect();
      var left = e.clientX - pr.left + 14; if (left > pr.width - 90) left = e.clientX - pr.left - 90;
      tip.style.left = left + "px"; tip.style.top = Math.max(4, e.clientY - pr.top - 6) + "px";
    });
    svg.addEventListener("mouseleave", function () {
      guide.setAttribute("visibility", "hidden"); dot.setAttribute("visibility", "hidden"); tip.style.display = "none";
    });
  }
})();
