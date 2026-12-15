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
    var h = opts.h || 280, w = 1000, pad = { l: 50, r: line ? 40 : 16, t: 16, b: 30 }, iw = w - pad.l - pad.r, ih = h - pad.t - pad.b;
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
    var H = 340;   // gráficos grandes (padrão da referência)
    var cRev = qChart(q.labels, q.rev, { h: H, barName: "Revenue", lineName: "YoY %", line: yoyArr(q.rev), fmtBar: fm, guide: revG, guideName: (per || "") + " guide" });
    var cOi = qChart(q.labels, q.op_inc, { h: H, barName: "Op. income", lineName: "YoY %", line: yoyArr(q.op_inc), fmtBar: fm, guide: oiG, guideName: (per || "") + " guide" });
    var cNi = qChart(q.labels, q.ni, { h: H, barName: "Net income", lineName: "YoY %", line: yoyArr(q.ni), fmtBar: fm });
    var cEps = has(q.eps, 8) ? qChart(q.labels, q.eps, { h: H, barName: "EPS", lineName: "YoY %", line: yoyArr(q.eps), fmtBar: fe }) : "";
    return goldCard("Revenue (" + U + ") + YoY% — " + q.labels.length + " quarters" + (revG ? " · amber = " + per + " guide" : ""), cRev) +
      goldCard("Operating income (" + U + ") + YoY%" + (oiG ? " · amber = " + per + " guide" : ""), cOi) +
      goldCard("Net income (" + U + ") + YoY%", cNi) +
      (cEps ? goldCard("Diluted EPS (" + q.eps_cur + ") + YoY%", cEps) : "");
  }
  function goldSegCharts(q) {
    // segmento (ex. AWS: barras rev + linha de MARGEM do segmento) + advertising — padrão da referência
    var fm = fmtMoney(q), U = q.cur + q.unit, out = "";
    var segLine = has(q.seg_margin) ? q.seg_margin : q.hpc_pct;
    var segLineName = q.seg_line_name || (has(q.seg_margin) ? q.seg_name + " op margin %" : q.seg_name + " % of revenue");
    if (has(q.hpc)) out += goldCard(q.seg_name + " (" + U + ") — revenue + " + segLineName,
      qChart(q.labels, q.hpc, { h: 340, barName: q.seg_name, lineName: segLineName, line: segLine, fmtBar: fm, lineColor: "#FF6B35" }));
    if (has(q.adv)) out += goldCard((q.adv_name || "Advertising") + " (" + U + ") + YoY%",
      qChart(q.labels, q.adv, { h: 340, barName: q.adv_name || "Advertising", lineName: "YoY %", line: yoyArr(q.adv), fmtBar: fm }));
    return out;
  }
  function goldFinCharts(q) {
    var fm = fmtMoney(q), U = q.cur + q.unit;
    var cMgn = lineChart(q.labels, [
      { name: "Gross margin %", color: "#1b3454", data: q.gm },
      { name: "Operating margin %", color: "#dc2626", data: q.opm },
      { name: "Net margin %", color: "#0d9488", data: q.npm }
    ], function (v) { return Math.round(v) + "%"; }, 320);
    var hasSegHere = !q.seg_in_ops && has(q.hpc);
    var cSeg = hasSegHere ? qChart(q.labels, q.hpc, { h: 340, barName: q.seg_name, lineName: q.seg_name + " %", line: q.hpc_pct, fmtBar: fm }) : "";
    var cFcf = has(q.fcf, 8) ? qChart(q.labels, q.fcf, { h: 340, barName: "FCF", fmtBar: fm }) : "";
    var cCash = "";
    if (has(q.ocf, 6) && has(q.capex, 6)) {
      var pctRev = q.capex.map(function (v, i) { return (v != null && q.rev[i]) ? Math.round(v / q.rev[i] * 100) : null; });
      cCash = dualBarChart(q.labels, [
        { name: "Operating cash flow", color: "#1b3454", data: q.ocf },
        { name: "Capex", color: "#FF6B35", data: q.capex }
      ], { h: 340, line: pctRev, lineName: "Capex % of revenue", fmtBar: fm });
    }
    return goldCard("Margins (%) — Gross / Operating / Net · " + q.labels.length + " quarters", cMgn) +
      (cSeg ? goldCard(q.seg_name + " (" + U + ") + % of revenue", cSeg) : "") +
      goldCard("Free cash flow (" + U + ")", cFcf) +
      goldCard("Operating cash flow vs. capex (" + U + ") + capex % of revenue — the FCF squeeze", cCash);
  }
  // duas séries de barras lado a lado + linha % no eixo direito (ex.: OCF vs capex)
  function dualBarChart(labels, series, opts) {
    opts = opts || {};
    var idx = [];
    labels.forEach(function (l, i) { if (series.some(function (s) { return s.data[i] != null; })) idx.push(i); });
    if (idx.length < 4) return "";
    var labs = idx.map(function (i) { return labels[i]; });
    var h = opts.h || 280, w = 1000, pad = { l: 50, r: opts.line ? 40 : 16, t: 16, b: 30 }, iw = w - pad.l - pad.r, ih = h - pad.t - pad.b;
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

  function bar(label, id) { return '<div class="ic-sec-bar"' + (id ? ' id="' + id + '"' : "") + '>' + label + "</div>"; }

  // ── DEEP HISTORY (estilo earnings-companion): primitivas novas ──────────────────────────
  // barras EMPILHADAS (ex.: system + IBM) com rótulo do total
  function stackChart(labels, series, opts) {
    opts = opts || {};
    var n = labels.length, h = opts.h || 300, w = 1000, pad = { l: 50, r: 16, t: 18, b: 30 }, iw = w - pad.l - pad.r, ih = h - pad.t - pad.b;
    var totals = labels.map(function (_, i) { return series.reduce(function (a, s) { return a + (s.data[i] || 0); }, 0); });
    var mx = Math.max.apply(null, totals) * 1.12 || 1, Y = function (v) { return pad.t + ih - v / mx * ih; };
    var bw = iw / n, bars = "", xl = "", vl = "";
    var labEvery = n <= 14 ? 1 : Math.ceil(n / 10);
    for (var i = 0; i < n; i++) {
      var acc = 0;
      for (var s = 0; s < series.length; s++) {
        var v = series[s].data[i];
        if (!v) continue;
        var y1 = Y(acc + v), hh = Y(acc) - Y(acc + v);
        bars += '<rect class="sb-seg" x="' + (pad.l + i * bw + bw * 0.16).toFixed(1) + '" y="' + y1.toFixed(1) + '" width="' + (bw * 0.68).toFixed(1) + '" height="' + Math.max(hh, 0.4).toFixed(1) + '" fill="' + series[s].color + '" data-eqtip="' + labels[i] + " · " + series[s].name + ": " + (opts.fmt ? opts.fmt(v) : v) + '"/>';
        acc += v;
      }
      if (acc && (i % labEvery === 0 || i === n - 1)) vl += '<text x="' + (pad.l + i * bw + bw / 2).toFixed(1) + '" y="' + (Y(acc) - 4).toFixed(1) + '" text-anchor="middle" font-size="8" font-weight="' + (i === n - 1 ? "700" : "500") + '" fill="' + (i === n - 1 ? "#0f2647" : "#64748b") + '">' + (Math.abs(acc) >= 100 ? Math.round(acc) : Math.round(acc * 10) / 10) + "</text>";
      if (i % Math.ceil(n / 8) === 0) xl += '<text x="' + (pad.l + i * bw + bw / 2).toFixed(1) + '" y="' + (h - 10) + '" text-anchor="middle" font-size="8.5" fill="#94a3b8">' + labels[i] + "</text>";
    }
    var yl = "";
    for (var k = 0; k <= 4; k++) { var gv = mx * k / 4; yl += '<text x="' + (pad.l - 6) + '" y="' + (Y(gv) + 3).toFixed(1) + '" text-anchor="end" font-size="9" fill="#94a3b8">' + (opts.fmt ? opts.fmt(gv) : Math.round(gv)) + "</text>"; }
    var leg = '<div class="ml-legend">' + series.map(function (s) { return '<span class="ml-leg"><span class="ml-sw" style="background:' + s.color + '"></span>' + s.name + "</span>"; }).join("") + "</div>";
    return '<svg viewBox="0 0 ' + w + " " + h + '" width="100%">' + yl + bars + vl + xl + "</svg>" + leg;
  }
  // guide (marca/banda âmbar) vs actual (ponto) — o gráfico "a empresa sandbagga?"
  function rangeDotChart(labels, lo, hi, act, opts) {
    opts = opts || {};
    var n = labels.length, h = opts.h || 300, w = 1000, pad = { l: 50, r: 16, t: 18, b: 30 }, iw = w - pad.l - pad.r, ih = h - pad.t - pad.b;
    var all = [];
    [lo, hi, act].forEach(function (a) { a.forEach(function (v) { if (v != null) all.push(v); }); });
    if (!all.length) return "";
    var mn = Math.min.apply(null, all) * 0.92, mx = Math.max.apply(null, all) * 1.06, r = (mx - mn) || 1;
    var Y = function (v) { return pad.t + ih - (v - mn) / r * ih; };
    var bw = iw / n, body = "", xl = "";
    for (var i = 0; i < n; i++) {
      var cx = pad.l + i * bw + bw / 2;
      if (lo[i] != null && hi[i] != null) {
        var same = lo[i] === hi[i];
        var yL = Y(lo[i]), yH = Y(hi[i]);
        body += same
          ? '<line x1="' + (cx - bw * 0.26).toFixed(1) + '" x2="' + (cx + bw * 0.26).toFixed(1) + '" y1="' + yL.toFixed(1) + '" y2="' + yL.toFixed(1) + '" stroke="#f59e0b" stroke-width="2.2" data-eqtip="' + labels[i] + ' · guide: ' + (opts.fmt ? opts.fmt(lo[i]) : lo[i]) + '"/>'
          : '<rect x="' + (cx - bw * 0.2).toFixed(1) + '" y="' + yH.toFixed(1) + '" width="' + (bw * 0.4).toFixed(1) + '" height="' + Math.max(yL - yH, 1.5).toFixed(1) + '" fill="#f59e0b" opacity="0.55" rx="2" data-eqtip="' + labels[i] + ' · guide: ' + (opts.fmt ? opts.fmt(lo[i]) : lo[i]) + "–" + (opts.fmt ? opts.fmt(hi[i]) : hi[i]) + '"/>';
      }
      if (act[i] != null) {
        var col = "#1b3454";
        if (lo[i] != null) col = act[i] >= (hi[i] != null ? hi[i] : lo[i]) ? "#16a34a" : (act[i] < lo[i] ? "#dc2626" : "#1b3454");
        body += '<circle class="ml-dot" cx="' + cx.toFixed(1) + '" cy="' + Y(act[i]).toFixed(1) + '" r="3.1" fill="' + col + '" stroke="#fff" stroke-width="0.8" data-eqtip="' + labels[i] + " · real: " + (opts.fmt ? opts.fmt(act[i]) : act[i]) + '"/>';
      }
      if (i % Math.ceil(n / 9) === 0) xl += '<text x="' + cx.toFixed(1) + '" y="' + (h - 10) + '" text-anchor="middle" font-size="8.5" fill="#94a3b8">' + labels[i] + "</text>";
    }
    var yl = "";
    for (var k = 0; k <= 4; k++) { var gv = mn + r * k / 4; yl += '<text x="' + (pad.l - 6) + '" y="' + (Y(gv) + 3).toFixed(1) + '" text-anchor="end" font-size="9" fill="#94a3b8">' + (opts.fmt ? opts.fmt(gv) : Math.round(gv)) + "</text>"; }
    var leg = '<div class="ml-legend"><span class="ml-leg"><span class="ml-sw" style="background:#f59e0b"></span>Guide (marca/banda do tri anterior)</span>' +
      '<span class="ml-leg"><span class="ml-sw" style="background:#16a34a"></span>Real ≥ topo</span><span class="ml-leg"><span class="ml-sw" style="background:#1b3454"></span>dentro</span><span class="ml-leg"><span class="ml-sw" style="background:#dc2626"></span>abaixo</span></div>';
    return '<svg viewBox="0 0 ' + w + " " + h + '" width="100%">' + yl + body + xl + "</svg>" + leg;
  }
  // mix 100% empilhado (%, séries somam ~100)
  function shareChart(labels, series, opts) {
    opts = opts || {};
    var n = labels.length, h = opts.h || 280, w = 1000, pad = { l: 40, r: 16, t: 14, b: 30 }, iw = w - pad.l - pad.r, ih = h - pad.t - pad.b;
    var bw = iw / n, body = "", xl = "";
    for (var i = 0; i < n; i++) {
      var sum = series.reduce(function (a, s) { return a + (s.data[i] || 0); }, 0) || 1;
      var acc = 0;
      for (var s = 0; s < series.length; s++) {
        var v = series[s].data[i] || 0;
        if (!v) continue;
        var y0 = pad.t + ih * (1 - (acc + v) / sum), hh = ih * v / sum;
        body += '<rect class="sb-seg" x="' + (pad.l + i * bw + bw * 0.12).toFixed(1) + '" y="' + y0.toFixed(1) + '" width="' + (bw * 0.76).toFixed(1) + '" height="' + Math.max(hh, 0.4).toFixed(1) + '" fill="' + series[s].color + '" data-eqtip="' + labels[i] + " · " + series[s].name + ": " + v + '%"/>';
        acc += v;
      }
      if (i % Math.ceil(n / 8) === 0) xl += '<text x="' + (pad.l + i * bw + bw / 2).toFixed(1) + '" y="' + (h - 10) + '" text-anchor="middle" font-size="8.5" fill="#94a3b8">' + labels[i] + "</text>";
    }
    var yl = "";
    [0, 25, 50, 75, 100].forEach(function (p) { yl += '<text x="' + (pad.l - 6) + '" y="' + (pad.t + ih * (1 - p / 100) + 3).toFixed(1) + '" text-anchor="end" font-size="9" fill="#94a3b8">' + p + "%</text>"; });
    var leg = '<div class="ml-legend">' + series.map(function (s) { return '<span class="ml-leg"><span class="ml-sw" style="background:' + s.color + '"></span>' + s.name + "</span>"; }).join("") + "</div>";
    return '<svg viewBox="0 0 ' + w + " " + h + '" width="100%">' + yl + body + xl + "</svg>" + leg;
  }
  function takeCard(title, take, svg) {
    if (!svg) return "";
    return '<div class="ic-card">' + (take ? '<div class="er-take">' + take + "</div>" : "") + '<div class="ic-card-title">' + title + "</div>" + svg + "</div>";
  }
  // seção Deep History completa (lê window.EQ_ER_HIST[ticker]; só renderiza se existir)
  function deepHistory(ticker) {
    var H = (window.EQ_ER_HIST || {})[ticker];
    if (!H) return "";
    var T = H.take || {};
    var CUR = H.cur || "€";
    var fB = function (v) { return CUR + (Math.abs(v) >= 100 ? Math.round(v) : Math.round(v * 10) / 10) + "B"; };
    var out = bar("3b. Deep History — o ciclo completo, " + H.labels[0] + "→" + H.labels[H.labels.length - 1] + " (dados oficiais)", "er-hist");
    if (H.netsys && H.svc) out += takeCard("Receita trimestral empilhada — System sales + Installed Base Management (" + CUR + "B)", T.stack,
      stackChart(H.labels, [
        { name: "System sales", color: "#1b3454", data: H.netsys },
        { name: "Installed Base Management", color: "#f0b429", data: H.svc }
      ], { fmt: fB, h: 320 }));
    if (H.guide && H.guide.labels.length) {
      out += takeCard("Guide vs. entregue — total net sales, tri a tri (âmbar = guide dado no tri anterior; 4Q26 = pendente)", T.guide,
        rangeDotChart(H.guide.labels, H.guide.lo, H.guide.hi, H.guide.act, { fmt: fB, h: 320 }));
      var gmPairs = H.guide.labels.map(function (_, i) { return H.guide.gm_guid[i] != null || H.guide.gm_act[i] != null; });
      if (gmPairs.some(Boolean)) out += takeCard("Guide vs. entregue — gross margin (%)", null,
        rangeDotChart(H.guide.labels, H.guide.gm_guid, H.guide.gm_guid, H.guide.gm_act, { fmt: function (v) { return Math.round(v * 10) / 10 + "%"; }, h: 260 }));
    }
    var MIXC = ["#dd6b20", "#2563eb", "#7c3aed", "#0d9488", "#94a3b8", "#1b3454", "#d6336c"];
    var mk = function (obj) { return Object.keys(obj).map(function (k, i) { return { name: k, color: MIXC[i % MIXC.length], data: obj[k] }; }); };
    if (H.tech) out += takeCard("Mix por TECNOLOGIA — % do net system sales (EUV = a tese)", T.mix, shareChart(H.labels, mk(H.tech), { h: 320 }));
    if (H.enduse) out += takeCard("Mix por END-USE — Logic vs Memory (% do net system sales)", null, shareChart(H.labels, mk(H.enduse), { h: 280 }));
    if (H.region) out += takeCard("Mix por REGIÃO (ship-to) — o ciclo da China visível", null, shareChart(H.labels, mk(H.region), { h: 320 }));
    if (H.units) out += takeCard("Unidades vendidas por tipo (litografia)", T.units, stackChart(H.labels, mk(H.units), { fmt: function (v) { return Math.round(v) + "u"; }, h: 330 }));
    (H.mix || []).forEach(function (mx) {   // blocos de mix GENÉRICOS por ticker: [{title, take, series:{nome:vals}}]
      out += takeCard(mx.title, mx.take || null, shareChart(H.labels, mk(mx.series), { h: 300 }));
    });
    if (H.bookings && H.bookings.some(function (v) { return v != null; })) {
      out += takeCard("Net bookings (€B) — a série oficial, até a ASML parar de divulgar (4T25)", T.bk,
        stackChart(H.labels, [{ name: "Net bookings (oficial, FS Excel)", color: "#7c3aed", data: H.bookings }], { fmt: fB, h: 320 }));
    }
    if (H.cliab) out += takeCard("Contract liabilities (" + CUR + "B) — down payments: o proxy de bookings da era pós-disclosure", T.cash,
      stackChart(H.labels, [{ name: "Contract liabilities (fim do tri)", color: "#0d9488", data: H.cliab }], { fmt: fB, h: 300 }));
    var EXF = H.ext || H;
    if (EXF.fcf && EXF.ni) out += takeCard("FCF vs Net income (" + CUR + "B) — " + EXF.labels[0] + "→" + EXF.labels[EXF.labels.length - 1] + " · leia o FCF no ano, não no tri", T.fcf2 || null,
      dualBarChart(EXF.labels, [
        { name: "Free cash flow", color: "#1b3454", data: EXF.fcf },
        { name: "Net income", color: "#16a34a", data: EXF.ni }
      ], { fmtBar: fB, h: 330 }));
    if (H.bb || H.div) out += takeCard("Capital return por tri (" + CUR + "B) — buyback + dividendo", T.ret,
      stackChart(H.labels, [
        { name: "Buyback", color: "#1b3454", data: H.bb || [] },
        { name: "Dividendo", color: "#f0b429", data: H.div || [] }
      ], { fmt: fB, h: 300 }));
    if (H.pe) out += takeCard("P/E trailing — fim de ano, " + H.pe.years[0] + "→hoje", T.pe,
      lineChart(H.pe.years, [
        { name: "P/E trailing (fim de ano)", color: "#1b3454", data: H.pe.trail },
        { name: "P/E forward", color: "#dc2626", dashed: true, data: H.pe.fwd }
      ], function (v) { return Math.round(v) + "x"; }, 300));
    if (H.annual) {
      var av = H.annual, bandNote = "banda 2030 do CMD: €" + av.target_lo + "–" + av.target_hi + "B · " + (av.note_2026 || "");
      out += takeCard("Receita ANUAL vs o modelo 2030 (€B) — " + bandNote, T.annual,
        stackChart(av.years, [{ name: "Total net sales (anual)", color: "#1b3454", data: av.vals }], { fmt: fB, h: 260 }));
    }
    out += '<div class="ic-src">' + H.src + " · gerado " + H.asof + " (build_er_hist.py)</div>";
    return out;
  }
  // ── sparkline p/ dentro dos KPI cards (últimos 10 tri) ──
  function sparkSvg(vals) {
    var v = (vals || []).filter(function (x) { return x != null; });
    if (v.length < 4) return "";
    var last = v.slice(-10), n = last.length;
    var mn = Math.min.apply(null, last), mx = Math.max.apply(null, last), r = (mx - mn) || 1;
    var w = 110, h = 26;
    var pts = last.map(function (x, i) { return (i / (n - 1) * w).toFixed(1) + "," + (h - 3 - (x - mn) / r * (h - 6)).toFixed(1); });
    var col = last[n - 1] >= last[0] ? "#16a34a" : "#dc2626";
    var lp = pts[n - 1].split(",");
    return '<svg class="kpi-spark" viewBox="0 0 ' + w + " " + h + '" width="' + w + '" height="' + h + '"><polyline fill="none" stroke="' + col + '" stroke-width="1.6" points="' + pts.join(" ") + '"/><circle cx="' + lp[0] + '" cy="' + lp[1] + '" r="2.2" fill="' + col + '"/></svg>';
  }
  function sparkFor(label, q, H) {
    var L = (label || "").toUpperCase();
    var E = H && (H.ext || H);
    var pick = function (a) { return (a && a.filter(function (x) { return x != null; }).length >= 4) ? a : null; };
    if (/FCF|FREE CASH/.test(L)) return pick(q ? q.fcf : (E && E.fcf));
    if (/GROSS/.test(L)) return pick(q ? q.gm : (E && E.gm));
    if (/OP\.? ?MARGIN|OPERATING MARGIN/.test(L)) return pick(q && q.opm);
    if (/EPS/.test(L)) return pick(q && q.eps);
    if (/NET INCOME|NET CASH/.test(L)) return pick(q ? q.ni : (E && E.ni));
    if (/REVENUE|NET SALES|^SALES|FY2?\d/.test(L)) return pick(q ? q.rev : (E && E.tot));
    return null;
  }
  // ── heatmap de aceleração: 12 tri × métricas, célula colorida por YoY (divergente) ou nível de margem (Δ QoQ) ──
  function heatCell(v, kind) {
    if (v == null) return "<td class='num'>—</td>";
    var bg = "", txt = "";
    if (kind === "yoy") {
      var a = Math.min(Math.abs(v) / 120, 1) * 0.5 + 0.06;
      bg = v >= 0 ? "rgba(22,163,74," + a.toFixed(2) + ")" : "rgba(220,38,38," + a.toFixed(2) + ")";
      txt = (v > 0 ? "+" : "") + Math.round(v);
    } else {
      txt = (Math.round(v * 10) / 10);
      bg = "rgba(27,52,84,0.10)";
    }
    return "<td class='num' style='background:" + bg + "'>" + txt + "</td>";
  }
  function heatmapHtml(q, H) {
    var labels, rows = [];
    var add = function (name, vals, kind) { if (vals && vals.filter(function (x) { return x != null; }).length >= 6) rows.push({ n: name, v: vals, k: kind }); };
    if (q) {
      labels = q.labels;
      add("Revenue YoY %", yoyArr(q.rev), "yoy");
      add("Op income YoY %", yoyArr(q.op_inc), "yoy");
      add("Net income YoY %", yoyArr(q.ni), "yoy");
      add("EPS YoY %", yoyArr(q.eps), "yoy");
      add("Gross margin %", q.gm, "lvl");
      add("Op margin %", q.opm, "lvl");
      add("FCF YoY %", yoyArr(q.fcf), "yoy");
    } else if (H) {
      var E = H.ext || H;
      labels = E.labels;
      add("Revenue YoY %", yoyArr(E.tot), "yoy");
      add("Gross margin %", E.gm, "lvl");
      add("Net income YoY %", yoyArr(E.ni), "yoy");
      add("FCF YoY %", yoyArr(E.fcf), "yoy");
    }
    if (!rows.length) return "";
    var N = Math.min(12, labels.length);
    var sl = labels.slice(-N);
    var head = "<th>Métrica</th>" + sl.map(function (l) { return "<th class='num'>" + l + "</th>"; }).join("");
    var body = rows.map(function (r) {
      return "<tr><td>" + r.n + "</td>" + r.v.slice(-N).map(function (v) { return heatCell(v, r.k); }).join("") + "</tr>";
    }).join("");
    return '<div class="ic-card er-heat"><div class="ic-card-title">⚡ Mapa de aceleração — últimos ' + N + " trimestres (verde = crescendo, intensidade = magnitude)</div>" +
      '<div class="table-wrap"><table class="er-mtbl"><thead><tr>' + head + "</tr></thead><tbody>" + body + "</tbody></table></div></div>";
  }
  // ── sidebar fixa de decisão (telas largas) ──
  function sideHtml(d, epx, emc, eev, fwdpe) {
    var b = d.bar || {};
    var out = "";
    if (b.reaction) {
      var r = b.reaction, v = r.pct;
      var col = v == null ? "#64748b" : (v >= 0 ? "#1E7145" : "#B3261E");
      out += '<div class="er-side-box"><div class="er-side-t">Reação (EOD)</div><div class="er-side-rx" style="color:' + col + '">' +
        (v == null ? "⏳ pendente" : (v >= 0 ? "+" : "") + v.toFixed(1) + "%") + "</div>" +
        (r.close ? '<div class="er-side-sub">' + r.close + (r.prev ? " vs " + r.prev : "") + "</div>" : "") + "</div>";
    }
    if (b.next && b.next.length) {
      out += '<div class="er-side-box"><div class="er-side-t">A régua do próximo tri</div>' +
        b.next.slice(0, 5).map(function (r) { return '<div class="er-side-row"><span>' + r[0] + "</span><b>" + (r[2] || "") + "</b></div>"; }).join("") + "</div>";
    }
    var rt = (d.thesis && d.thesis.rating && d.thesis.rating.label) || "";
    var act = d.trade && d.trade.action || "";
    if (rt || act) {
      out += '<div class="er-side-box"><div class="er-side-t">Rating / Trade</div>' +
        (rt ? '<div class="er-side-chip">' + rt + "</div>" : "") + (act ? '<div class="er-side-sub" style="margin-top:6px"><b>' + act + "</b></div>" : "") + "</div>";
    }
    out += '<div class="er-side-box"><div class="er-side-t">Snapshot</div>' +
      [["Preço", epx != null ? "$" + epx.toFixed(2) : "—"], ["Mkt cap", fBig(emc)], ["EV", fBig(eev)], ["Fwd P/E", fwdpe != null ? fwdpe.toFixed(1) + "x" : "—"]]
        .map(function (r) { return '<div class="er-side-row"><span>' + r[0] + "</span><b>" + r[1] + "</b></div>"; }).join("") + "</div>";
    return out;
  }

  // gold: consenso vs reportado vs guide + reação de preço (SÓ EOD) + a régua do próximo tri
  function barBox(b) {
    if (!b) return "";
    function tbl(title, cols, rows) {
      if (!rows || !rows.length) return "";
      return '<div class="er-bar-t">' + title + '</div><div class="table-wrap"><table class="er-mtbl er-bar-tbl"><thead><tr>' +
        cols.map(function (c, i) { return i === 0 ? "<th>" + c + "</th>" : "<th class='num'>" + c + "</th>"; }).join("") + "</tr></thead><tbody>" +
        rows.map(function (r) { return "<tr>" + r.map(function (c, i) {
          var cls = i === 0 ? "" : " class='num" + (i === r.length - 1 && /^[+]/.test(String(c)) ? " er-pos" : (i === r.length - 1 && /^[−-]/.test(String(c)) ? " er-neg" : "")) + "'";
          return "<td" + cls + ">" + c + "</td>"; }).join("") + "</tr>"; }).join("") + "</tbody></table></div>";
    }
    var rx = "";
    if (b.reaction) {
      var r = b.reaction, v = r.pct;
      var col = v == null ? "#64748b" : (v >= 0 ? "#1E7145" : "#B3261E");
      rx = '<div class="er-bar-rx" style="border-left:5px solid ' + col + '"><span class="er-bar-rxv" style="color:' + col + '">' +
        (v == null ? "⏳ pendente" : ((v >= 0 ? "+" : "") + v.toFixed(1) + "%")) + "</span><span class='er-bar-rxl'>" + (r.label || "Reação (fechamento)") +
        (r.close != null ? " · fechou " + r.close + (r.prev != null ? " vs " + r.prev : "") : "") + (r.note ? " — " + r.note : "") + "</span></div>";
    }
    return '<div class="er-bar"><div class="er-bar-h">📏 Reaction &amp; where the bar sits</div>' + rx +
      tbl("O que estava na mesa vs o que saiu", ["Métrica", "Consenso", "Reportado", "Δ"], b.cons) +
      tbl("A régua do próximo trimestre", ["Métrica", "Consenso pré-print", "Guide", "Δ"], b.next) +
      (b.note ? '<p class="er-bar-note">' + b.note + "</p>" : "") + "</div>";
  }

  // ===== ER v5 — molde Victor Borba (BTG), aprovado 10-Dez-2026 =====
  // Ordem: chips → 1 Sumário (nota X/10) → 2 Real vs estimativas → 3 Scorecard do preview → 4 Revisão FOX →
  // 4b Sell-side (Gmail) → 5 Itens para debater → 6 Data flags → Apêndices (gráficos, call, histórico, tese) → Fontes.
  function v5Cell(c, head, isFox) {
    var s = c == null ? "—" : String(c);
    var dcol = /^(Δ|vs|Guide vs|Real vs|FOX vs)/i.test(head || "");
    var cls = [];
    if (dcol && /^\+/.test(s)) cls.push("er-pos");
    else if (dcol && /^[−-]\d/.test(s)) cls.push("er-neg");
    if (isFox) cls.push("v5-fox");
    return "<td class='num" + (cls.length ? " " + cls.join(" ") : "") + "'>" + s + "</td>";
  }
  function v5Table(t) {
    if (!t || !t.rows || !t.rows.length) return "";
    var fox = t.fox_cols || [];
    var head = t.cols.map(function (c, i) { return "<th class='" + (i === 0 ? "" : "num") + (fox.indexOf(i) >= 0 ? " v5-fox" : "") + "'>" + c + "</th>"; }).join("");
    var body = t.rows.map(function (r) {
      var cells = Array.isArray(r) ? r : r.cells, total = !Array.isArray(r) && r.total;
      var sub = String(cells[0]).indexOf("↳") === 0;
      return "<tr class='" + (total ? "v5-total" : "") + (sub ? " er-sub" : "") + "'>" + cells.map(function (c, i) {
        if (i === 0) return "<td class='v5-metric'>" + c + "</td>";
        if (!Array.isArray(r) && r.cls && r.cls[i] === "v5-txt") return "<td class='v5-txt'>" + c + "</td>";
        if (!Array.isArray(r) && r.cls && r.cls[i]) return "<td class='num " + r.cls[i] + "'>" + c + "</td>";
        return v5Cell(c, t.cols[i], fox.indexOf(i) >= 0);
      }).join("") + "</tr>";
    }).join("");
    return (t.title ? '<div class="v5-h3">' + t.title + "</div>" : "") +
      '<div class="table-wrap v5-scroll"><table class="er-mtbl v5-tbl">' + (t.caption ? "<caption>" + t.caption + "</caption>" : "") +
      "<thead><tr>" + head + "</tr></thead><tbody>" + body + "</tbody></table></div>" +
      (t.legend_html ? '<div class="v5-legend">' + t.legend_html + "</div>" : "");
  }
  function v5List(arr, ordered) {
    if (!arr || !arr.length) return "";
    var tg = ordered ? "ol" : "ul";
    return "<" + tg + " class='v5-tight'>" + arr.map(function (x) { return "<li>" + x + "</li>"; }).join("") + "</" + tg + ">";
  }
  function v5Html(d, ticker, parts) {
    var v = d.v5;
    var TONE = { positive: "#1E7145", negative: "#B3261E", mixed: "#1E3A5F", neutral: "#B3801E" };
    var tc = TONE[v.verdict_tone || d.keymsg_tone] || "#1E3A5F";
    var chips = (v.chips || []).map(function (c, i) { return '<span class="v5-chip' + (i === 0 ? " v5-chip-score" : "") + '"' + (i === 0 ? ' style="background:' + tc + '"' : "") + ">" + c + "</span>"; }).join("");
    var head = '<div class="v5-hero"><div class="v5-sub-hdr">' + (v.subtitle_html || "") + '</div><div class="v5-chips">' + chips + "</div></div>";
    var nav = '<div class="er-nav">' + [["#v5-s1", "1 · Sumário"], ["#v5-s2", "2 · Real vs estimativas"], ["#v5-s3", "3 · Scorecard"], ["#v5-s4", "4 · Revisão FOX"], ["#v5-s4b", "4b · Sell-side"], ["#v5-deb", "Debate"], ["#v5-flags", "Data flags"], ["#v5-app", "Apêndices"]]
      .map(function (a) { return '<a class="er-nav-pill" href="' + a[0] + '">' + a[1] + "</a>"; }).join("") + "</div>";
    // 1. Sumário executivo
    var verdict = '<div class="v5-verdict" style="border-left:6px solid ' + tc + '"><div class="v5-vflex"><div class="v5-scorebox"><div class="v5-score" style="color:' + tc + '">' + (v.score != null ? v.score + "/10" : "—") + '</div><div class="v5-score-line">' + (v.score_line || "") + "</div></div>" +
      '<div class="v5-vbody">' + (v.lead_html || "") + v5List(v.summary_bullets_html) + (v.why_not_10_html ? '<p class="v5-why"><b>Por que não 10:</b> ' + v5StripP(v.why_not_10_html) + "</p>" : "") + "</div></div></div>";
    var kpis = (v.kpis || []).length ? '<div class="v5-kpis">' + v.kpis.map(function (k) { return '<div class="v5-kpi"><div class="v5-kl">' + k.l + '</div><div class="v5-kv">' + k.v + '</div><div class="v5-kd">' + (k.d || "") + "</div></div>"; }).join("") + "</div>" : "";
    var s1 = bar("1 · Sumário executivo", "v5-s1") + verdict + kpis +
      (v.happened_html && v.happened_html.length ? '<div class="v5-h4">O que de fato aconteceu</div>' + v5List(v.happened_html, true) : "") +
      (v.revision_map_html ? '<div class="v5-h4">Mapa de revisões — FOX, buy-side, sell-side</div><div class="er-prose">' + v.revision_map_html + "</div>" : "") +
      (v.comms_html ? '<div class="v5-h4">A leitura da comunicação</div><div class="er-prose">' + v.comms_html + "</div>" : "") +
      (v.price_html ? '<div class="v5-h4">Reação de preço</div>' + barBox(d.bar && d.bar.reaction ? { reaction: d.bar.reaction } : null) + '<div class="er-prose">' + v.price_html + "</div>" : "");
    // 2. Real vs estimativas
    var s2 = bar("2 · Real vs estimativas", "v5-s2") + (v.actual_vs || []).map(v5Table).join("") +
      (v.framework_html ? '<div class="v5-h3">O framework anual</div><div class="er-prose">' + v.framework_html + "</div>" : "") +
      (parts.charts ? '<div class="v5-h3">Os gráficos — nível + YoY, com a banda do guide</div>' + parts.charts : "");
    // 3. Scorecard
    var sc = v.scorecard || {};
    var PILL = { delivered: "v5-pill-buy", partial: "v5-pill-hold", missed: "v5-pill-sell", na: "v5-pill-na" };
    var scT = (sc.rows || []).length ? '<div class="table-wrap v5-scroll"><table class="er-mtbl v5-tbl v5-read"><thead><tr><th>' + (sc.col_item || "O que o preview mandou observar") + "</th><th>O que esperávamos</th><th>O que veio</th><th>Veredito</th></tr></thead><tbody>" +
      sc.rows.map(function (r) { return "<tr><td>" + v5StripP(r.item_html) + "</td><td>" + v5StripP(r.expected_html) + "</td><td>" + v5StripP(r.got_html) + "</td><td><span class='v5-pill " + (PILL[r.tone] || "v5-pill-na") + "'>" + r.verdict + "</span></td></tr>"; }).join("") + "</tbody></table></div>" : "";
    var s3 = bar("3 · Scorecard do preview", "v5-s3") + (sc.lead_html ? '<div class="er-prose">' + sc.lead_html + "</div>" : "") + scT +
      (sc.wrong_html ? '<div class="v5-h4">Onde a nossa leitura errou ou ficou incompleta</div><div class="er-prose">' + sc.wrong_html + "</div>" : "");
    // 4. Revisão FOX
    var rv = v.revision || {};
    var s4 = bar("4 · Revisão do modelo FOX", "v5-s4") + (rv.lead_html ? '<div class="er-prose">' + rv.lead_html + "</div>" : "") +
      (rv.tables || []).map(v5Table).join("") +
      (rv.blocks || []).map(function (b) { return '<div class="v5-h4">' + b.h + '</div><div class="er-prose">' + b.html + "</div>"; }).join("");
    // 4b. Sell-side
    var ss = v.sellside || {}, st = ss.table;
    var s4b = bar("4b · Sell-side depois do resultado", "v5-s4b") +
      (st ? v5Table({ cols: st.cols, rows: st.rows, caption: "Notas de " + (ss.window || "") + " lidas no Gmail (corpo do e-mail). " + (st.units || "") + " Estimativa de terceiros, não é dado oficial. “—” = o e-mail não traz o número." }) : "") +
      (ss.bullets_html ? '<div class="er-prose">' + ss.bullets_html + "</div>" : "") +
      (st && st.others && st.others.length ? '<div class="v5-h4">Desks de vendas e buy-side</div>' + v5List(st.others.map(function (o) { return "<b>" + o.broker + "</b> (" + o.kind + "): " + (o.guide_read ? o.guide_read + " " : "") + (o.take || ""); })) : "") +
      (st && st.source ? '<div class="v5-legend">Fonte: ' + st.source + "</div>" : "");
    // 5. Debate · 6. Flags
    var s5 = bar("5 · Itens para debater no comitê", "v5-deb") + v5List(v.debate_html, true);
    var s6 = bar("6 · Data flags", "v5-flags") + (v.flags || []).map(function (f, i) { return '<div class="v5-flag"><b>' + (i + 1) + " · " + f.t + ".</b> " + v5StripP(f.html) + "</div>"; }).join("");
    var app = bar("Apêndices", "v5-app") +
      '<details class="v5-det"><summary>A · A call — prepared remarks, Q&amp;A e quotes</summary>' + (parts.call || "") + "</details>" +
      '<details class="v5-det"><summary>B · Margens e financials (tabela + gráficos)</summary>' + (parts.margins || "") + "</details>" +
      (parts.hist ? '<details class="v5-det"><summary>C · Histórico longo</summary>' + parts.hist + "</details>" : "") +
      '<details class="v5-det" open><summary>D · Tese e monitoramento (vai para a wiki)</summary>' + (parts.thesis || "") + "</details>";
    var src = '<div class="ic-src" style="margin-top:18px">FONTES — ' + (v.sources_html ? v5StripP(v.sources_html) : d.source) + "</div>";
    return { head: head, nav: nav, main: s1 + s2 + s3 + s4 + s4b + s5 + s6 + app + src };
  }
  function v5StripP(h) { h = (h || "").trim(); return (h.indexOf("<p>") === 0 && h.lastIndexOf("</p>") === h.length - 4 && h.split("<p>").length === 2) ? h.slice(3, -4) : h; }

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

    // KPI cards (+ sparkline dos últimos 10 tri quando a série existe)
    var _q0 = (d.charts || {}).q;
    var _H0 = (window.EQ_ER_HIST || {})[ticker];
    var kpis = '<div class="er-kpi-row">' + d.kpis.map(function (k) {
      var sp = sparkSvg(sparkFor(k.label, _q0, _H0) || []);
      return '<div class="kpi-card" style="border-left-color:#16a34a"><div class="kpi-label">' + k.label + '</div><div class="kpi-val">' + k.value + '</div><div class="kpi-sub">' + (k.sub || "") + "</div>" + sp + "</div>";
    }).join("") + "</div>";
    var heat = heatmapHtml(_q0, _H0);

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
    // herói com histórico LONGO quando há deep-history: 31 tri de receita + GM% (substitui o trio anual curto)
    var HH = (window.EQ_ER_HIST || {})[ticker];
    var histHero = "";
    if (!q && HH) {
      var EXH = HH.ext || HH;   // série longa (2004+) quando a Fase 2 estiver gerada
      var CU = HH.cur || "€";
      var fEu = function (v) { return CU + (Math.abs(v) >= 100 ? Math.round(v) : Math.round(v * 10) / 10) + "B"; };
      histHero = '<div class="ic-card">' + (HH.take && HH.take.hero ? '<div class="er-take">' + HH.take.hero + "</div>" : "") +
        '<div class="ic-card-title">Total net sales (' + CU + 'B) + Gross margin % — ' + EXH.labels[0] + "→" + EXH.labels[EXH.labels.length - 1] + " (histórico oficial completo)</div>" +
        qChart(EXH.labels, EXH.tot, { h: 400, barName: "Total net sales", lineName: "Gross margin %", line: EXH.gm, fmtBar: fEu }) + "</div>";
    }
    var headCharts = q ? goldHeadCharts(q) : (histHero || (revGmCard +
      '<div class="ic-card"><div class="ic-card-title">YoY Revenue / Op. Income / Net Income</div>' + trioChart + "</div>"));
    var sec1, sec2;
    if (d.expectations_html) {
      // layout expectations-first (padrão da referência): o que estava em jogo → o que saiu → por que a ação mexeu
      if (q) q.seg_in_ops = true;   // segmento plota na seção 2; não repetir na 3
      sec1 = bar("1. Expectations vs. Reported — What Moved the Stock", "er-s1") + barBox(d.bar) +
        '<div class="er-prose">' + d.exec_html + "</div>" + d.expectations_html + callouts;
      sec2 = bar("2. Operating Results", "er-s2") + headCharts +
        '<div class="er-cagr-wrap">' + cagrTable + "</div>" +
        '<div class="er-prose">' + d.operating_html + "</div>" + (q ? goldSegCharts(q) : "");
    } else {
      sec1 = bar("1. Headline — Executive Summary", "er-s1") + headCharts +
        '<div class="er-cagr-wrap">' + cagrTable + "</div>" + '<div class="er-prose">' + d.exec_html + "</div>" + callouts;
      sec2 = bar("2. Operating Results", "er-s2") + '<div class="er-prose">' + d.operating_html + "</div>";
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
    var sec3 = bar("3. Margins and Financials", "er-s3") + mtbl + '<div class="er-prose">' + d.margins_html + "</div>" + finCharts;
    var sec3b = deepHistory(ticker);

    // 4. Guidance
    var sec4 = bar("4. Guidance and Outlook", "er-s4") + '<div class="er-prose">' + d.guidance_html + "</div>";

    // 5. Conference Call
    // quotes: string OU {who, text} (gold v3) — atribuição do autor
    var quotes = d.cc.quotes.map(function (qt) {
      var tx = (qt && typeof qt === "object") ? qt.text : qt, who = (qt && typeof qt === "object") ? qt.who : "";
      return '<blockquote class="er-quote">“' + tx + "”" + (who ? '<div class="er-quote-who">— ' + who + "</div>" : "") + "</blockquote>";
    }).join("");
    // gold v3.1 (padrão da referência): the call in one paragraph → key analyst concerns → guidance (explícito + call-only + leitura) → prepared remarks por tópico → Q&A → housekeeping
    var onePar = d.cc.one_par_html ? '<div class="er-prose er-onepar"><b>The call in one paragraph:</b> ' + d.cc.one_par_html + "</div>" : '<div class="er-prose">' + d.cc.headline_html + "</div>";
    var concerns = (d.cc.concerns && d.cc.concerns.length) ? '<div class="er-concerns"><div class="er-concerns-t">⚠️ Key analyst concerns (from Q&amp;A)</div><ul>' +
      d.cc.concerns.map(function (c) { return "<li>" + c + "</li>"; }).join("") + "</ul></div>" : "";
    var guideCall = d.cc.guidance_call_html ? '<div class="er-prose er-guidecall">' + d.cc.guidance_call_html + "</div>" : "";
    var house = d.cc.housekeeping_html ? '<div class="er-house"><b>Housekeeping + caveats:</b> ' + d.cc.housekeeping_html + "</div>" : "";
    var notes = '<div class="er-notegrid">' + d.cc.notes.map(function (nn) { return '<div class="er-note"><span class="er-note-t">' + nn.topic + "</span>" + nn.html + "</div>"; }).join("") + "</div>";
    var qa = '<div class="er-qagrid">' + d.cc.qa.map(function (x, i) { return '<div class="er-qa">' + (x.who ? '<div class="er-q-who">' + (i + 1) + '. ' + x.who + '</div>' : '') + '<div class="er-q-q">Q: ' + x.q + "</div><div class='er-q-a'>" + x.html + "</div></div>"; }).join("") + "</div>";
    var sec5 = bar("5. Conference Call — Key Points", "er-s5") + onePar + concerns + guideCall +
      (quotes ? '<div class="er-sublabel">Quotes</div>' + quotes : "") +
      '<div class="er-sublabel">Prepared remarks — by topic</div>' + notes +
      '<div class="er-sublabel">Q&amp;A — the exchanges that mattered</div>' + qa + house;

    // 6. Thesis Update + Trade Idea
    var act = (d.trade.action || "").toUpperCase();
    var acls = act.indexOf("COMPRAR") >= 0 ? "buy" : (act.indexOf("VENDER") >= 0 || act.indexOf("REDUZIR") >= 0 || act.indexOf("REALIZAR") >= 0) ? "sell" : "hold";
    // site público: publish_public.py esvazia o trade (carteira) → sem caixa vazia
    var trade = !d.trade.action ? "" : '<div class="er-trade er-trade-' + acls + '"><div class="er-trade-head"><span class="er-trade-lbl">TRADE IDEA</span><span class="er-trade-act">' + d.trade.action + "</span></div>" +
      '<div class="er-trade-body">' + d.trade.rationale_html + "</div></div>";
    // gold v3.2 (padrão da referência): Thesis Update em PROSA — My view / bear file / rating / monitoring — substitui o box MANTER/AUMENTAR
    var thesisProse = function (th) {
      var rt = th.rating || {};
      var lab = (rt.label || "").toLowerCase();
      var col = /positiv|buy|compr|acumul|overweight/.test(lab) ? "#1E7145" : /negativ|sell|vend|reduz|underweight/.test(lab) ? "#B3261E" : /review|revis|estudo/.test(lab) ? "#1E3A5F" : "#B3801E";
      return bar("6. Thesis Update", "er-s6") +
        '<div class="er-tp"><b>My view:</b> ' + th.view_html + "</div>" +
        (th.bear_file_html ? '<div class="er-tp"><b>What this print adds to the bear file:</b> ' + th.bear_file_html + "</div>" : "") +
        (rt.label ? '<div class="er-tp er-rating"><span class="er-rating-chip" style="background:' + col + '">Rating: ' + rt.label + "</span> " + (rt.html || "") + "</div>" : "") +
        (th.monitoring_html ? '<div class="er-tp"><b>' + (th.monitoring_label || "Monitoring into the next print") + ":</b> " + th.monitoring_html + "</div>" : "");
    };
    var sec6 = d.thesis.view_html ? thesisProse(d.thesis) : bar("6. Thesis Update", "er-s6") +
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

    // nav de âncoras (só quando há deep history — página fica longa)
    var nav = sec3b ? '<div class="er-nav">' + [["#er-s1", "Expectations"], ["#er-s2", "Operating"], ["#er-s3", "Margins"], ["#er-hist", "📊 Deep History"], ["#er-s4", "Guidance"], ["#er-s5", "Call"], ["#er-s6", "Thesis"]]
      .map(function (a) { return '<a class="er-nav-pill" href="' + a[0] + '">' + a[1] + "</a>"; }).join("") + "</div>" : "";
    var side = sideHtml(d, epx, emc, eev, h.fwd_pe);
    if (d.v5) {   // ER v5 (molde Victor): esqueleto novo; gráficos/call/histórico/tese viram apoio
      var V = v5Html(d, ticker, { charts: headCharts + (q ? goldSegCharts(q) : ""), call: sec5.replace(/ic-sec-bar/, "ic-sec-bar v5-hide"),
        margins: mtbl + '<div class="er-prose">' + d.margins_html + "</div>" + finCharts, hist: sec3b, thesis: sec6.replace(/ic-sec-bar/, "ic-sec-bar v5-hide") });
      var bannerV5 = '<div class="ic-banner"><h2>' + d.name + " (" + ticker + ") — " + d.quarter_label + " Earnings Review</h2>" +
        '<div class="ic-thesis">' + d.reported + "</div></div>" + V.head +
        '<div class="ic-statbox">Price <b>' + (epx != null ? "$" + epx.toFixed(2) : "—") + "</b> &nbsp;|&nbsp; Mkt Cap <b>" + fBig(emc) +
        "</b> &nbsp;|&nbsp; EV <b>" + fBig(eev) + "</b> &nbsp;|&nbsp; Fwd P/E <b>" + (h.fwd_pe != null ? h.fwd_pe.toFixed(1) + "x" : "—") + "</b></div>";
      return "<div class='er-tab er-v5'>" + printHeader + pdfBar + bannerV5 + V.nav +
        "<div class='er-wrap'><div class='er-maincol'>" + V.main + "</div><aside class='er-side'><div class='er-side-in'>" + side + "</div></aside></div></div>";
    }
    var main = sec1 + sec2 + sec3 + sec3b + sec4 + sec5 + sec6 + src;
    return "<div class='er-tab'>" + printHeader + pdfBar + banner + kpis + heat + nav +
      "<div class='er-wrap'><div class='er-maincol'>" + main + "</div><aside class='er-side'><div class='er-side-in'>" + side + "</div></aside></div></div>";
  };
})();
