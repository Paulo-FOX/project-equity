/* Project Equity — aba Earnings Review (super deep-dive trimestral + tese + trade idea). */
(function () {
  "use strict";
  var ER = window.EQ_ER || {};

  function fBig(v) { if (v == null) return "—"; if (v >= 1e12) return "$" + (v / 1e12).toFixed(2) + "T"; if (v >= 1e9) return "$" + (v / 1e9).toFixed(0) + "B"; return "$" + (v / 1e6).toFixed(0) + "M"; }
  function pct(v) { return v == null ? "—" : (v > 0 ? "+" : "") + v + "%"; }

  // multi-line YoY/margem com dots interativos (data-eqtip via tooltip global)
  function lineChart(labels, lines, yfmt, h) {
    h = h || 240;
    var w = 1000, pad = { l: 46, r: 14, t: 16, b: 30 }, iw = w - pad.l - pad.r, ih = h - pad.t - pad.b;
    var all = [];
    lines.forEach(function (l) { l.data.forEach(function (v) { if (v != null) all.push(v); }); });
    if (!all.length) return "";
    var min = Math.min.apply(null, all), max = Math.max.apply(null, all);
    min = Math.min(min, 0); var range = (max - min) || 1;
    var n = labels.length;
    var X = function (i) { return pad.l + (n < 2 ? 0 : i / (n - 1) * iw); };
    var Y = function (v) { return pad.t + ih - (v - min) / range * ih; };
    var zero = (min < 0 && max > 0) ? '<line x1="' + pad.l + '" x2="' + (w - pad.r) + '" y1="' + Y(0).toFixed(1) + '" y2="' + Y(0).toFixed(1) + '" stroke="#e5e7eb"/>' : "";
    var yl = "";
    for (var k = 0; k <= 4; k++) { var gv = min + range * k / 4; yl += '<text x="' + (pad.l - 6) + '" y="' + (Y(gv) + 3).toFixed(1) + '" text-anchor="end" font-size="9" fill="#94a3b8">' + yfmt(gv) + "</text>"; }
    var body = lines.map(function (l) {
      var pts = [], dots = "";
      l.data.forEach(function (v, i) {
        if (v == null) return;
        pts.push(X(i).toFixed(1) + "," + Y(v).toFixed(1));
        dots += '<circle class="ml-dot" cx="' + X(i).toFixed(1) + '" cy="' + Y(v).toFixed(1) + '" r="2.6" fill="' + l.color + '" data-eqtip="' + labels[i] + " · " + l.name + ": " + yfmt(v) + '"/>';
      });
      return '<polyline fill="none" stroke="' + l.color + '" stroke-width="1.6" ' + (l.dashed ? 'stroke-dasharray="4 3" ' : "") + 'points="' + pts.join(" ") + '"/>' + dots;
    }).join("");
    var xl = "";
    for (var i = 0; i < n; i += Math.ceil(n / 8)) xl += '<text x="' + X(i).toFixed(1) + '" y="' + (h - 10) + '" text-anchor="middle" font-size="8.5" fill="#94a3b8">' + labels[i] + "</text>";
    var leg = '<div class="ml-legend">' + lines.map(function (l) { return '<span class="ml-leg"><span class="ml-sw" style="background:' + l.color + (l.dashed ? ";opacity:.6" : "") + '"></span>' + l.name + "</span>"; }).join("") + "</div>";
    return '<svg viewBox="0 0 ' + w + " " + h + '" width="100%">' + zero + yl + body + xl + "</svg>" + leg;
  }

  // barras (valor $B, eixo esq) + linha (%, eixo dir) — ex.: Revenue + Gross Margin (o grafico do ciclo)
  function barLineChart(labels, barData, lineData, barName, lineName) {
    var bvals = barData.filter(function (v) { return v != null; });
    if (!bvals.length) return "";
    var h = 280, w = 1000, pad = { l: 46, r: 40, t: 16, b: 30 }, iw = w - pad.l - pad.r, ih = h - pad.t - pad.b;
    var bmax = Math.max.apply(null, bvals) * 1.1, bmin = Math.min(0, Math.min.apply(null, bvals)), br = (bmax - bmin) || 1;
    var lvals = lineData.filter(function (v) { return v != null; });
    var lmin = Math.min(0, lvals.length ? Math.min.apply(null, lvals) : 0), lmax = (lvals.length ? Math.max.apply(null, lvals) : 1) * 1.05 || 1, lr = (lmax - lmin) || 1;
    var n = labels.length, bw = iw / n;
    var Yb = function (v) { return pad.t + ih - (v - bmin) / br * ih; };
    var Yl = function (v) { return pad.t + ih - (v - lmin) / lr * ih; };
    var bars = "", pts = [], dots = "", xl = "", i;
    for (i = 0; i < n; i++) {
      var v = barData[i];
      if (v != null) {
        var x = pad.l + i * bw + bw * 0.2, bwid = bw * 0.6, y0 = Yb(Math.max(v, 0)), bh = Math.abs(Yb(v) - Yb(0));
        bars += '<rect class="sb-seg" x="' + x.toFixed(1) + '" y="' + y0.toFixed(1) + '" width="' + bwid.toFixed(1) + '" height="' + Math.max(bh, 0.4).toFixed(1) + '" fill="#1b3454" data-eqtip="' + labels[i] + " · " + barName + ": $" + v.toFixed(1) + 'B"/>';
      }
      var lv = lineData[i];
      if (lv != null) { var cx = pad.l + i * bw + bw / 2; pts.push(cx.toFixed(1) + "," + Yl(lv).toFixed(1)); dots += '<circle class="ml-dot" cx="' + cx.toFixed(1) + '" cy="' + Yl(lv).toFixed(1) + '" r="2.6" fill="#dc2626" data-eqtip="' + labels[i] + " · " + lineName + ": " + Math.round(lv) + '%"/>'; }
      if (i % Math.ceil(n / 8) === 0) xl += '<text x="' + (pad.l + i * bw + bw / 2).toFixed(1) + '" y="' + (h - 10) + '" text-anchor="middle" font-size="8.5" fill="#94a3b8">' + labels[i] + "</text>";
    }
    var leg = '<div class="ml-legend"><span class="ml-leg"><span class="ml-sw" style="background:#1b3454"></span>' + barName + '</span><span class="ml-leg"><span class="ml-sw" style="background:#dc2626"></span>' + lineName + "</span></div>";
    return '<svg viewBox="0 0 ' + w + " " + h + '" width="100%">' + bars + '<polyline fill="none" stroke="#dc2626" stroke-width="1.8" points="' + pts.join(" ") + '"/>' + dots + xl + "</svg>" + leg;
  }

  // barras trimestrais verde(+)/vermelho(-) — ex.: Net income, FCF (mostra a virada do ciclo)
  function barChart(labels, data, name) {
    var vals = data.filter(function (v) { return v != null; });
    if (!vals.length) return "";
    var h = 220, w = 1000, pad = { l: 46, r: 14, t: 16, b: 30 }, iw = w - pad.l - pad.r, ih = h - pad.t - pad.b;
    var mx = Math.max.apply(null, vals), mn = Math.min(0, Math.min.apply(null, vals)), range = (mx - mn) || 1;
    var n = labels.length, bw = iw / n, Y = function (v) { return pad.t + ih - (v - mn) / range * ih; };
    var bars = "", xl = "", i;
    for (i = 0; i < n; i++) {
      var v = data[i];
      if (v != null) {
        var x = pad.l + i * bw + bw * 0.2, bwid = bw * 0.6, y0 = Y(Math.max(v, 0)), bh = Math.abs(Y(v) - Y(0));
        bars += '<rect class="sb-seg" x="' + x.toFixed(1) + '" y="' + y0.toFixed(1) + '" width="' + bwid.toFixed(1) + '" height="' + Math.max(bh, 0.4).toFixed(1) + '" fill="' + (v >= 0 ? "#16a34a" : "#dc2626") + '" data-eqtip="' + labels[i] + " · " + name + ": $" + v.toFixed(2) + 'B"/>';
      }
      if (i % Math.ceil(n / 8) === 0) xl += '<text x="' + (pad.l + i * bw + bw / 2).toFixed(1) + '" y="' + (h - 10) + '" text-anchor="middle" font-size="8.5" fill="#94a3b8">' + labels[i] + "</text>";
    }
    var zero = '<line x1="' + pad.l + '" x2="' + (w - pad.r) + '" y1="' + Y(0).toFixed(1) + '" y2="' + Y(0).toFixed(1) + '" stroke="#e5e7eb"/>';
    return '<svg viewBox="0 0 ' + w + " " + h + '" width="100%">' + zero + bars + xl + "</svg>";
  }

  // ── GOLD-STANDARD: barras em NÍVEL absoluto (eixo esq) + linha YoY% (eixo dir) + banda de guidance âmbar ──
  function yoyArr(a) {
    return a.map(function (v, i) { return (i >= 4 && v != null && a[i - 4] != null && a[i - 4] !== 0) ? Math.round((v / a[i - 4] - 1) * 1000) / 10 : null; });
  }
  function qChart(labels, barData, opts) {
    opts = opts || {};
    var bvals = barData.filter(function (v) { return v != null; });
    if (!bvals.length) return "";
    var guide = opts.guide, line = opts.line, fmtBar = opts.fmtBar || function (v) { return v; };
    var LC = opts.lineColor || "#dc2626";
    var h = 280, w = 1000, pad = { l: 50, r: line ? 40 : 16, t: 16, b: 30 }, iw = w - pad.l - pad.r, ih = h - pad.t - pad.b;
    var n = labels.length, slots = n + (guide ? 1 : 0), bw = iw / slots;
    var glo = guide ? Math.min(guide.low, guide.high) : 0, ghi = guide ? Math.max(guide.low, guide.high) : 0;
    var bmax = Math.max.apply(null, bvals); if (guide) bmax = Math.max(bmax, ghi); bmax *= 1.1;
    var bmin = Math.min(0, Math.min.apply(null, bvals)), br = (bmax - bmin) || 1;
    var Yb = function (v) { return pad.t + ih - (v - bmin) / br * ih; };
    var Yl = null, lmin = 0, lmax = 1, lr = 1;
    if (line) { var lv = line.filter(function (v) { return v != null; }); lmin = Math.min(0, lv.length ? Math.min.apply(null, lv) : 0); lmax = (lv.length ? Math.max.apply(null, lv) : 1) * 1.05 || 1; lr = (lmax - lmin) || 1; Yl = function (v) { return pad.t + ih - (v - lmin) / lr * ih; }; }
    var bars = "", pts = [], dots = "", xl = "", i;
    // rótulos de valor ($B) em cima das barras: todos quando poucos; senão 1 a cada N + o último
    var lastIdx = -1;
    for (i = n - 1; i >= 0; i--) { if (barData[i] != null) { lastIdx = i; break; } }
    var nBars = barData.filter(function (v) { return v != null; }).length;
    var labEvery = nBars <= 16 ? 1 : Math.ceil(nBars / 10);
    var labFmt = function (v) { var a = Math.abs(v); return a >= 100 ? Math.round(v) : (a >= 10 ? (Math.round(v * 10) / 10) : (Math.round(v * 100) / 100)); };
    var vlabels = "";
    for (i = 0; i < n; i++) {
      var v = barData[i];
      if (v != null) { var x = pad.l + i * bw + bw * 0.18, bwid = bw * 0.64, y0 = Yb(Math.max(v, 0)), bh = Math.abs(Yb(v) - Yb(0));
        bars += '<rect class="sb-seg" x="' + x.toFixed(1) + '" y="' + y0.toFixed(1) + '" width="' + bwid.toFixed(1) + '" height="' + Math.max(bh, 0.4).toFixed(1) + '" fill="' + (v < 0 ? "#dc2626" : "#1b3454") + '" data-eqtip="' + labels[i] + " · " + opts.barName + ": " + fmtBar(v) + '"/>';
        if (i % labEvery === 0 || i === lastIdx) {
          var ly0 = v >= 0 ? (y0 - 4) : (y0 + bh + 9);
          vlabels += '<text x="' + (x + bwid / 2).toFixed(1) + '" y="' + ly0.toFixed(1) + '" text-anchor="middle" font-size="8" font-weight="' + (i === lastIdx ? "700" : "500") + '" fill="' + (i === lastIdx ? "#0f2647" : "#64748b") + '">' + labFmt(v) + "</text>";
        }
      }
      if (line && line[i] != null) { var cx = pad.l + i * bw + bw / 2; pts.push(cx.toFixed(1) + "," + Yl(line[i]).toFixed(1)); dots += '<circle class="ml-dot" cx="' + cx.toFixed(1) + '" cy="' + Yl(line[i]).toFixed(1) + '" r="2.4" fill="' + LC + '" data-eqtip="' + labels[i] + " · " + opts.lineName + ": " + (line[i] > 0 ? "+" : "") + line[i] + '%"/>'; }
      if (i % Math.ceil(n / 8) === 0) xl += '<text x="' + (pad.l + i * bw + bw / 2).toFixed(1) + '" y="' + (h - 10) + '" text-anchor="middle" font-size="8.5" fill="#94a3b8">' + labels[i] + "</text>";
    }
    var yl = "", k;
    for (k = 0; k <= 4; k++) { var gv = bmin + br * k / 4; yl += '<text x="' + (pad.l - 6) + '" y="' + (Yb(gv) + 3).toFixed(1) + '" text-anchor="end" font-size="9" fill="#94a3b8">' + fmtBar(gv) + "</text>"; }
    var yr = "";
    if (line) for (k = 0; k <= 4; k++) { var rv = lmin + lr * k / 4; yr += '<text x="' + (w - pad.r + 6) + '" y="' + (Yl(rv) + 3).toFixed(1) + '" text-anchor="start" font-size="9" fill="#94a3b8">' + Math.round(rv) + '%</text>'; }
    var gsvg = "";
    if (guide) {
      var gx = pad.l + n * bw + bw / 2, yLo = Yb(glo), yHi = Yb(ghi), yMid = Yb((glo + ghi) / 2), last = -1, j;
      for (j = n - 1; j >= 0; j--) { if (barData[j] != null) { last = j; break; } }
      if (last >= 0) { var lx = pad.l + last * bw + bw / 2, ly = Yb(barData[last]); gsvg += '<line x1="' + lx.toFixed(1) + '" y1="' + ly.toFixed(1) + '" x2="' + gx.toFixed(1) + '" y2="' + yMid.toFixed(1) + '" stroke="#f59e0b" stroke-width="1.5" stroke-dasharray="3 3"/>'; }
      gsvg += '<line x1="' + gx.toFixed(1) + '" y1="' + yHi.toFixed(1) + '" x2="' + gx.toFixed(1) + '" y2="' + yLo.toFixed(1) + '" stroke="#f59e0b" stroke-width="2.6"/>';
      gsvg += '<path d="M' + gx.toFixed(1) + ' ' + (yMid - 5).toFixed(1) + ' L' + (gx + 5).toFixed(1) + ' ' + yMid.toFixed(1) + ' L' + gx.toFixed(1) + ' ' + (yMid + 5).toFixed(1) + ' L' + (gx - 5).toFixed(1) + ' ' + yMid.toFixed(1) + ' Z" fill="#f59e0b" data-eqtip="' + (guide.label || "Guide") + ": " + fmtBar(glo) + "–" + fmtBar(ghi) + '"/>';
      gsvg += '<text x="' + gx.toFixed(1) + '" y="' + (h - 10) + '" text-anchor="middle" font-size="8.5" fill="#f59e0b">' + (guide.label || "") + "</text>";
    }
    var leg = '<span class="ml-leg"><span class="ml-sw" style="background:#1b3454"></span>' + opts.barName + "</span>";
    if (line) leg += '<span class="ml-leg"><span class="ml-sw" style="background:' + LC + '"></span>' + opts.lineName + "</span>";
    if (guide) leg += '<span class="ml-leg"><span class="ml-sw" style="background:#f59e0b"></span>' + (opts.guideName || "Guidance") + "</span>";
    return '<svg viewBox="0 0 ' + w + " " + h + '" width="100%">' + yl + yr + bars + '<polyline fill="none" stroke="' + LC + '" stroke-width="1.8" points="' + pts.join(" ") + '"/>' + dots + vlabels + gsvg + xl + "</svg>" + '<div class="ml-legend">' + leg + "</div>";
  }
  function fmtMoney(q) { return function (v) { return q.cur + (Math.round(v * 10) / 10) + q.unit; }; }
  function fmtEps(q) { return function (v) { return q.eps_cur + (Math.round(v * 100) / 100); }; }
  function goldCard(t, svg) { return svg ? '<div class="ic-card"><div class="ic-card-title">' + t + "</div>" + svg + "</div>" : ""; }
  function has(a, n) { return (a || []).filter(function (v) { return v != null; }).length >= (n || 6); }
  function goldHeadCharts(q) {
    var gmap = {}, per = null;
    if (q.guide && q.guide.bands) { per = q.guide.period; q.guide.bands.forEach(function (b) { gmap[b.chart] = { low: b.low, high: b.high }; }); }
    var fm = fmtMoney(q), fe = fmtEps(q), U = q.cur + q.unit;
    var revG = gmap.rev ? { label: per, low: gmap.rev.low, high: gmap.rev.high } : null;
    var oiG = gmap.oi ? { label: per, low: gmap.oi.low, high: gmap.oi.high } : null;
    var cRev = qChart(q.labels, q.rev, { barName: "Revenue", lineName: "YoY %", line: yoyArr(q.rev), fmtBar: fm, guide: revG, guideName: (per || "") + " guide" });
    var cOi = qChart(q.labels, q.op_inc, { barName: "Op. income", lineName: "YoY %", line: yoyArr(q.op_inc), fmtBar: fm, guide: oiG, guideName: (per || "") + " guide" });
    var cNi = qChart(q.labels, q.ni, { barName: "Net income", lineName: "YoY %", line: yoyArr(q.ni), fmtBar: fm });
    var cEps = has(q.eps, 8) ? qChart(q.labels, q.eps, { barName: "EPS", lineName: "YoY %", line: yoyArr(q.eps), fmtBar: fe }) : "";
    return goldCard("Revenue (" + U + ") + YoY% — " + q.labels.length + " quarters" + (revG ? " · amber = " + per + " guide" : ""), cRev) +
      '<div class="chart-row">' + goldCard("Operating income (" + U + ") + YoY%" + (oiG ? " · amber = " + per + " guide" : ""), cOi) + goldCard("Net income (" + U + ") + YoY%", cNi) + "</div>" +
      (cEps ? goldCard("Diluted EPS (" + q.eps_cur + "/ADR) + YoY%", cEps) : "");
  }
  function goldSegCharts(q) {
    // segmento (ex. AWS: barras rev + linha de MARGEM do segmento) + advertising — padrão da referência
    var fm = fmtMoney(q), U = q.cur + q.unit, out = "";
    var segLine = has(q.seg_margin) ? q.seg_margin : q.hpc_pct;
    var segLineName = q.seg_line_name || (has(q.seg_margin) ? q.seg_name + " op margin %" : q.seg_name + " % of revenue");
    if (has(q.hpc)) out += goldCard(q.seg_name + " (" + U + ") — revenue + " + segLineName,
      qChart(q.labels, q.hpc, { barName: q.seg_name, lineName: segLineName, line: segLine, fmtBar: fm, lineColor: "#FF6B35" }));
    if (has(q.adv)) out += goldCard((q.adv_name || "Advertising") + " (" + U + ") + YoY%",
      qChart(q.labels, q.adv, { barName: q.adv_name || "Advertising", lineName: "YoY %", line: yoyArr(q.adv), fmtBar: fm }));
    return out ? '<div class="chart-row">' + out + "</div>" : "";
  }
  function goldFinCharts(q) {
    var fm = fmtMoney(q), U = q.cur + q.unit;
    var cMgn = lineChart(q.labels, [
      { name: "Gross margin %", color: "#1b3454", data: q.gm },
      { name: "Operating margin %", color: "#dc2626", data: q.opm },
      { name: "Net margin %", color: "#0d9488", data: q.npm }
    ], function (v) { return Math.round(v) + "%"; }, 240);
    var hasSegHere = !q.seg_in_ops && has(q.hpc);
    var cSeg = hasSegHere ? qChart(q.labels, q.hpc, { barName: q.seg_name, lineName: q.seg_name + " %", line: q.hpc_pct, fmtBar: fm }) : "";
    var cFcf = has(q.fcf, 8) ? qChart(q.labels, q.fcf, { barName: "FCF", fmtBar: fm }) : "";
    var cCash = "";
    if (has(q.ocf, 6) && has(q.capex, 6)) {
      var pctRev = q.capex.map(function (v, i) { return (v != null && q.rev[i]) ? Math.round(v / q.rev[i] * 100) : null; });
      cCash = dualBarChart(q.labels, [
        { name: "Operating cash flow", color: "#1b3454", data: q.ocf },
        { name: "Capex", color: "#FF6B35", data: q.capex }
      ], { line: pctRev, lineName: "Capex % of revenue", fmtBar: fm });
    }
    return goldCard("Margins (%) — Gross / Operating / Net · " + q.labels.length + " quarters", cMgn) +
      '<div class="chart-row">' + (cSeg ? goldCard(q.seg_name + " (" + U + ") + % of revenue", cSeg) : "") +
      goldCard("Free cash flow (" + U + ")", cFcf) + "</div>" +
      goldCard("Operating cash flow vs. capex (" + U + ") + capex % of revenue — the FCF squeeze", cCash);
  }
  // duas séries de barras lado a lado + linha % no eixo direito (ex.: OCF vs capex)
  function dualBarChart(labels, series, opts) {
    opts = opts || {};
    var idx = [];
    labels.forEach(function (l, i) { if (series.some(function (s) { return s.data[i] != null; })) idx.push(i); });
    if (idx.length < 4) return "";
    var labs = idx.map(function (i) { return labels[i]; });
    var h = 280, w = 1000, pad = { l: 50, r: opts.line ? 40 : 16, t: 16, b: 30 }, iw = w - pad.l - pad.r, ih = h - pad.t - pad.b;
    var all = [];
    series.forEach(function (s) { idx.forEach(function (i) { if (s.data[i] != null) all.push(s.data[i]); }); });
    var mx = Math.max.apply(null, all) * 1.08, mn = Math.min(0, Math.min.apply(null, all)), r = (mx - mn) || 1;
    var n = labs.length, bw = iw / n, Y = function (v) { return pad.t + ih - (v - mn) / r * ih; };
    var Yl = null, lmin = 0, lmax = 1, lr = 1;
    if (opts.line) { var lv = idx.map(function (i) { return opts.line[i]; }).filter(function (v) { return v != null; }); lmin = 0; lmax = (lv.length ? Math.max.apply(null, lv) : 1) * 1.15 || 1; lr = lmax - lmin; Yl = function (v) { return pad.t + ih - (v - lmin) / lr * ih; }; }
    var bars = "", xl = "", pts = [], dots = "", vlabels = "";
    var labEvery = n <= 10 ? 1 : Math.ceil(n / 7);
    var labFmt = function (v) { var a = Math.abs(v); return a >= 100 ? Math.round(v) : (Math.round(v * 10) / 10); };
    for (var j = 0; j < n; j++) {
      var i = idx[j], m = series.length, seg = bw * 0.72 / m;
      var doLab = (j % labEvery === 0 || j === n - 1);
      for (var s = 0; s < m; s++) {
        var v = series[s].data[i];
        if (v == null) continue;
        var x = pad.l + j * bw + bw * 0.14 + s * seg;
        bars += '<rect class="sb-seg" x="' + x.toFixed(1) + '" y="' + Y(Math.max(v, 0)).toFixed(1) + '" width="' + (seg * 0.92).toFixed(1) + '" height="' + Math.max(Math.abs(Y(v) - Y(0)), 0.4).toFixed(1) + '" fill="' + series[s].color + '" data-eqtip="' + labs[j] + " · " + series[s].name + ": " + (opts.fmtBar ? opts.fmtBar(v) : v) + '"/>';
        if (doLab) vlabels += '<text x="' + (x + seg * 0.46).toFixed(1) + '" y="' + (Y(Math.max(v, 0)) - 3).toFixed(1) + '" text-anchor="middle" font-size="7.2" font-weight="' + (j === n - 1 ? "700" : "500") + '" fill="' + (j === n - 1 ? "#0f2647" : "#64748b") + '">' + labFmt(v) + "</text>";
      }
      if (opts.line && opts.line[i] != null) { var cx = pad.l + j * bw + bw / 2; pts.push(cx.toFixed(1) + "," + Yl(opts.line[i]).toFixed(1)); dots += '<circle class="ml-dot" cx="' + cx.toFixed(1) + '" cy="' + Yl(opts.line[i]).toFixed(1) + '" r="2.4" fill="#dc2626" data-eqtip="' + labs[j] + " · " + opts.lineName + ": " + opts.line[i] + '%"/>'; }
      if (j % Math.ceil(n / 8) === 0) xl += '<text x="' + (pad.l + j * bw + bw / 2).toFixed(1) + '" y="' + (h - 10) + '" text-anchor="middle" font-size="8.5" fill="#94a3b8">' + labs[j] + "</text>";
    }
    var yl = "";
    for (var k = 0; k <= 4; k++) { var gv = mn + r * k / 4; yl += '<text x="' + (pad.l - 6) + '" y="' + (Y(gv) + 3).toFixed(1) + '" text-anchor="end" font-size="9" fill="#94a3b8">' + (opts.fmtBar ? opts.fmtBar(gv) : Math.round(gv)) + "</text>"; }
    var yr = "";
    if (opts.line) for (k = 0; k <= 4; k++) { var rv = lmin + lr * k / 4; yr += '<text x="' + (w - pad.r + 6) + '" y="' + (Yl(rv) + 3).toFixed(1) + '" text-anchor="start" font-size="9" fill="#94a3b8">' + Math.round(rv) + '%</text>'; }
    var zero = '<line x1="' + pad.l + '" x2="' + (w - pad.r) + '" y1="' + Y(0).toFixed(1) + '" y2="' + Y(0).toFixed(1) + '" stroke="#e5e7eb"/>';
    var leg = '<div class="ml-legend">' + series.map(function (s) { return '<span class="ml-leg"><span class="ml-sw" style="background:' + s.color + '"></span>' + s.name + "</span>"; }).join("") +
      (opts.line ? '<span class="ml-leg"><span class="ml-sw" style="background:#dc2626"></span>' + opts.lineName + "</span>" : "") + "</div>";
    return '<svg viewBox="0 0 ' + w + " " + h + '" width="100%">' + zero + yl + yr + bars + '<polyline fill="none" stroke="#dc2626" stroke-width="1.8" points="' + pts.join(" ") + '"/>' + dots + vlabels + xl + "</svg>" + leg;
  }
  // caixa de key message no topo (padrão da referência): tom → cor do veredito
  var KEYMSG_TONES = {
    pos: ["#1E7145", "#F2FBF5"], neg: ["#B3261E", "#FBF3F2"],
    mixed: ["#1E3A5F", "#F5F8FC"], warn: ["#B3801E", "#FBF8F2"]
  };
  function keymsgBox(html, tone) {
    var t = KEYMSG_TONES[tone] || KEYMSG_TONES.mixed;
    return '<div class="er-keymsg" style="border:1.5px solid ' + t[0] + ";border-left:6px solid " + t[0] + ";background:" + t[1] +
      ';border-radius:6px;padding:10px 14px;margin:2px 0 14px;font-size:1.04em;line-height:1.55"><b>⚡ Key message:</b> ' + html + "</div>";
  }

  function bar(label) { return '<div class="ic-sec-bar">' + label + "</div>"; }

  window.renderER = function (ticker) {
    var d = ER[ticker];
    if (!d) return null;
    var h = d.header || {};
    // preco/mkt cap LIVE do Home (EOD diario); EV recalculado = mkt cap live + net debt do build
    var _lv = window.liveMkt && window.liveMkt(ticker);
    var epx = _lv ? _lv.price : h.price;
    var emc = _lv ? _lv.mktcap : h.mktcap;
    var eev = (_lv && h.ev != null && h.mktcap) ? (_lv.mktcap + (h.ev - h.mktcap)) : h.ev;
    var banner = '<div class="ic-banner"><h2>' + d.name + " (" + ticker + ") — " + d.quarter_label + " Earnings Review</h2>" +
      '<div class="ic-thesis">' + d.reported + "</div></div>" +
      (d.keymsg_html ? keymsgBox(d.keymsg_html, d.keymsg_tone) : "") +
      '<div class="ic-statbox">Price <b>' + (epx != null ? "$" + epx.toFixed(2) : "—") + "</b> &nbsp;|&nbsp; Mkt Cap <b>" + fBig(emc) +
      "</b> &nbsp;|&nbsp; EV <b>" + fBig(eev) + "</b> &nbsp;|&nbsp; Fwd P/E <b>" + (h.fwd_pe != null ? h.fwd_pe.toFixed(1) + "x" : "—") + "</b></div>";

    // KPI cards
    var kpis = '<div class="er-kpi-row">' + d.kpis.map(function (k) {
      return '<div class="kpi-card" style="border-left-color:#16a34a"><div class="kpi-label">' + k.label + '</div><div class="kpi-val">' + k.value + '</div><div class="kpi-sub">' + (k.sub || "") + "</div></div>";
    }).join("") + "</div>";

    // 1. Headline
    var labels = d.charts.trio.map(function (t) { return t.label; });
    var trioChart = lineChart(labels, [
      { name: "Revenue YoY%", color: "#1b3454", data: d.charts.trio.map(function (t) { return t.rev; }) },
      { name: "Op. Income YoY%", color: "#16a34a", data: d.charts.trio.map(function (t) { return t.oi; }) },
      { name: "Net Income YoY%", color: "#16a34a", dashed: true, data: d.charts.trio.map(function (t) { return t.ni; }) }
    ], function (v) { return Math.round(v) + "%"; });
    var cagrTable = '<table class="er-cagr"><thead><tr><th></th><th>CAGR 10Y</th><th>CAGR 5Y</th><th>CAGR 2Y</th><th>Latest Q YoY</th></tr></thead><tbody>' +
      d.cagr.map(function (r) { return "<tr><td>" + r.label + "</td><td>" + pct(r.c10) + "</td><td>" + pct(r.c5) + "</td><td>" + pct(r.c2) + "</td><td class='er-q'>" + pct(r.q) + "</td></tr>"; }).join("") + "</tbody></table>";
    var callouts = d.callouts_html.map(function (c) { return '<div class="er-callout">⚠️ ' + c + "</div>"; }).join("");
    // grafico-assinatura: Revenue ($B) barras + GAAP Gross Margin % linha (historico longo trimestral)
    var ch = d.charts || {};
    var gmMap = {}; (ch.gm || []).forEach(function (x) { gmMap[x[0]] = x[1]; });
    var revLabels = (ch.rev || []).map(function (x) { return x[0]; });
    var revGmChart = (ch.rev && ch.rev.length) ? barLineChart(revLabels, ch.rev.map(function (x) { return x[1]; }),
      revLabels.map(function (l) { return gmMap[l] != null ? gmMap[l] : null; }), "Revenue ($B)", "Gross Margin % (GAAP)") : "";
    var revGmCard = revGmChart ? '<div class="ic-card"><div class="ic-card-title">Revenue ($B) and GAAP Gross Margin % — quarterly history</div>' + revGmChart + "</div>" : "";
    var q = ch.q;
    var headCharts = q ? goldHeadCharts(q) : (revGmCard +
      '<div class="ic-card"><div class="ic-card-title">YoY Revenue / Op. Income / Net Income</div>' + trioChart + "</div>");
    var sec1, sec2;
    if (d.expectations_html) {
      // layout expectations-first (padrão da referência): o que estava em jogo → o que saiu → por que a ação mexeu
      if (q) q.seg_in_ops = true;   // segmento plota na seção 2; não repetir na 3
      sec1 = bar("1. Expectations vs. Reported — What Moved the Stock") +
        '<div class="er-prose">' + d.exec_html + "</div>" + d.expectations_html + callouts;
      sec2 = bar("2. Operating Results") + headCharts +
        '<div class="er-cagr-wrap">' + cagrTable + "</div>" +
        '<div class="er-prose">' + d.operating_html + "</div>" + (q ? goldSegCharts(q) : "");
    } else {
      sec1 = bar("1. Headline — Executive Summary") + headCharts +
        '<div class="er-cagr-wrap">' + cagrTable + "</div>" + '<div class="er-prose">' + d.exec_html + "</div>" + callouts;
      sec2 = bar("2. Operating Results") + '<div class="er-prose">' + d.operating_html + "</div>";
    }

    // 3. Margins & Financials
    var mt = d.margins_table || {};
    var mtbl = "";
    if (mt.cols && mt.rows && mt.rows.length) {
      // suporta 2 formatos: rows como ARRAY [label, val, ...] (cols já inclui 'Metric') OU OBJETO {label, vals[], yoy}
      var _arr = Array.isArray(mt.rows[0]);
      var _hd = _arr
        ? mt.cols.map(function (c, i) { return i === 0 ? "<th>" + c + "</th>" : "<th class='num'>" + c + "</th>"; }).join("")
        : "<th>Metric</th>" + mt.cols.map(function (c) { return "<th class='num'>" + c + "</th>"; }).join("");
      var _bd = mt.rows.map(function (r) {
        if (_arr) {
          var subA = String(r[0]).indexOf("↳") === 0;
          return "<tr class='" + (subA ? "er-sub" : "") + "'>" + r.map(function (c, i) { return i === 0 ? "<td>" + c + "</td>" : "<td class='num'>" + c + "</td>"; }).join("") + "</tr>";
        }
        var sub = String(r.label).indexOf("↳") === 0;
        return "<tr class='" + (sub ? "er-sub" : "") + "'><td>" + r.label + "</td>" + (r.vals || []).map(function (v) { return "<td class='num'>" + v + "</td>"; }).join("") +
          "<td class='num er-yoy'>" + (r.yoy || "") + "</td></tr>";
      }).join("");
      mtbl = '<div class="table-wrap"><table class="er-mtbl"><thead><tr>' + _hd + "</tr></thead><tbody>" + _bd + "</tbody></table></div>";
    }
    var opmMap = {}; (ch.opm || []).forEach(function (x) { opmMap[x[0]] = x[1]; });
    var mLabels = (ch.gm || []).map(function (x) { return x[0]; });
    var marginsChart = mLabels.length ? lineChart(mLabels, [
      { name: "Gross Margin % (GAAP)", color: "#1b3454", data: (ch.gm || []).map(function (x) { return x[1]; }) },
      { name: "Operating Margin % (GAAP)", color: "#dc2626", data: mLabels.map(function (l) { return opmMap[l] != null ? opmMap[l] : null; }) }
    ], function (v) { return Math.round(v) + "%"; }, 240) : "";
    var niChart = (ch.ni && ch.ni.length) ? barChart(ch.ni.map(function (x) { return x[0]; }), ch.ni.map(function (x) { return x[1]; }), "Net income ($B)") : "";
    var fcfChart = (ch.fcf && ch.fcf.length >= 10) ? barChart(ch.fcf.map(function (x) { return x[0]; }), ch.fcf.map(function (x) { return x[1]; }), "Free cash flow ($B)") : "";
    var finCharts = q ? goldFinCharts(q) : (
      (marginsChart ? '<div class="ic-card"><div class="ic-card-title">Margins (%) — GAAP Gross &amp; Operating, quarterly history</div>' + marginsChart + "</div>" : "") +
      '<div class="chart-row">' +
      (niChart ? '<div class="ic-card"><div class="ic-card-title">Net income ($B) — quarterly (red = loss)</div>' + niChart + "</div>" : "") +
      (fcfChart ? '<div class="ic-card"><div class="ic-card-title">Free cash flow ($B) — quarterly (red = negative)</div>' + fcfChart + "</div>" : "") +
      "</div>");
    var sec3 = bar("3. Margins and Financials") + mtbl + '<div class="er-prose">' + d.margins_html + "</div>" + finCharts;

    // 4. Guidance
    var sec4 = bar("4. Guidance and Outlook") + '<div class="er-prose">' + d.guidance_html + "</div>";

    // 5. Conference Call
    var quotes = d.cc.quotes.map(function (qt) { return '<blockquote class="er-quote">“' + qt + "”</blockquote>"; }).join("");
    var notes = d.cc.notes.map(function (nn) { return '<div class="er-note"><span class="er-note-t">' + nn.topic + "</span>" + nn.html + "</div>"; }).join("");
    var qa = d.cc.qa.map(function (x) { return '<div class="er-qa"><div class="er-q-q">Q: ' + x.q + "</div><div class='er-q-a'>" + x.html + "</div></div>"; }).join("");
    var sec5 = bar("5. Conference Call — Key Points") + '<div class="er-prose">' + d.cc.headline_html + "</div>" + quotes +
      '<div class="er-sublabel">Notes by topic</div>' + notes + '<div class="er-sublabel">Q&amp;A — what mattered</div>' + qa;

    // 6. Thesis Update + Trade Idea
    var act = (d.trade.action || "").toUpperCase();
    var acls = act.indexOf("COMPRAR") >= 0 ? "buy" : (act.indexOf("VENDER") >= 0 || act.indexOf("REDUZIR") >= 0 || act.indexOf("REALIZAR") >= 0) ? "sell" : "hold";
    var trade = '<div class="er-trade er-trade-' + acls + '"><div class="er-trade-head"><span class="er-trade-lbl">TRADE IDEA</span><span class="er-trade-act">' + d.trade.action + "</span></div>" +
      '<div class="er-trade-body">' + d.trade.rationale_html + "</div></div>";
    var sec6 = bar("6. Thesis Update") +
      '<div class="er-thesis-grid">' +
        '<div class="er-th-card"><div class="er-th-t">Core thesis</div>' + d.thesis.core + "</div>" +
        '<div class="er-th-card"><div class="er-th-t">New drivers</div>' + d.thesis.drivers + "</div>" +
        '<div class="er-th-card er-bear"><div class="er-th-t">Bear case / risks</div>' + d.thesis.bear + "</div>" +
        '<div class="er-th-card"><div class="er-th-t">Monitor next quarter</div>' + d.thesis.monitor + "</div>" +
      "</div>" + trade;

    var src = '<div class="ic-src" style="margin-top:18px">OFFICIAL SOURCE — ' + d.source + "</div>";

    // cabecalho FOX (so na impressao) + botao Salvar PDF
    var printHeader = '<div class="ind-print-header"><img src="assets/fox-logo.svg" alt="FOX" class="ind-print-logo">' +
      '<div class="ind-print-meta"><b>' + d.name + " (" + ticker + ") — " + d.quarter_label + " Earnings Review</b>" +
      "<span>Fox Investimentos · " + d.reported + "</span></div></div>";
    var pdfBar = '<div class="er-pdf-bar"><button class="ind-pdf-btn" onclick="window.print()" title="Save/print this Earnings Review as PDF">⎙ Save PDF</button></div>';

    return "<div class='er-tab'>" + printHeader + pdfBar + banner + kpis + sec1 + sec2 + sec3 + sec4 + sec5 + sec6 + src + "</div>";
  };
})();
