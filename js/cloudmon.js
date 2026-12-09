/* Project Equity — Industries > Hyperscalers Cloud: graficos v2 (mesmo visual do FOX Cloud Monitor).
   Le window.EQ_IND['cloud'].monitor (gerado por build_ind_cloud.py a partir da planilha do Cloud Monitor).
   SVG puro (offline), hover via data-eqtip (tooltip.js). window.cloudMonitorHTML(m) devolve o HTML. */
(function () {
  "use strict";
  var CO = ["AWS", "Azure", "Google Cloud", "Oracle"], B3 = ["AWS", "Azure", "Google Cloud"];
  var COL = { "AWS": "#D9731F", "Azure": "#2F6FDB", "Google Cloud": "#159A68", "Oracle": "#B8367A" };
  var TINT = { "AWS": "#F6D9BF", "Azure": "#CBDAF6", "Google Cloud": "#BFE5D6", "Oracle": "#EBC6DA" };
  var INK = "#1B2030", INK2 = "#5B6172", GRID = "#E9EBF2", FONT = "font-family:'Segoe UI',Inter,system-ui,sans-serif";

  function pct(v, d) { return v == null ? "—" : (v * 100).toFixed(d == null ? 1 : d) + "%"; }
  function bil(v, d) { return v == null ? "—" : "$" + v.toFixed(d == null ? 1 : d) + "B"; }
  function pp(v) { return v == null ? "—" : (v >= 0 ? "+" : "") + (v * 100).toFixed(1) + " pp"; }
  function lastIdx(a) { for (var i = a.length - 1; i >= 0; i--) if (a[i] != null) return i; return -1; }
  function niceStep(span, n) {
    var raw = span / (n || 5), p = Math.pow(10, Math.floor(Math.log10(raw))), m = raw / p;
    return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 2.5 ? 2.5 : m <= 5 ? 5 : 10) * p;
  }
  function ticks(mn, mx, n) {
    var st = niceStep(mx - mn, n), t = [], v = Math.floor(mn / st + 1e-9) * st;
    while (true) { t.push(+v.toFixed(10)); if (v >= mx - st * 1e-6 || t.length > 20) break; v += st; }
    return t;
  }
  function legend(cos, names) {
    return '<div class="cm2-legend">' + cos.map(function (c, i) {
      return '<span><i style="background:' + COL[c] + '"></i>' + (names ? names[i] : c) + "</span>";
    }).join("") + "</div>";
  }
  function svg(w, h, body) {
    return '<svg viewBox="0 0 ' + w + " " + h + '" width="100%" style="' + FONT + ';display:block">' + body + "</svg>";
  }
  function yGrid(t, Y, x0, x1, fmt) {
    return t.map(function (v) {
      return '<line x1="' + x0 + '" x2="' + x1 + '" y1="' + Y(v) + '" y2="' + Y(v) + '" stroke="' + GRID + '"/>' +
        '<text x="' + (x0 - 8) + '" y="' + (Y(v) + 5) + '" font-size="14" fill="' + INK2 + '" text-anchor="end">' + fmt(v) + "</text>";
    }).join("");
  }
  function xLab(labels, X, y, every) {
    var n = labels.length, ev = every || (n <= 10 ? 1 : n <= 20 ? 3 : 4);
    return labels.map(function (l, i) {
      return (n - 1 - i) % ev ? "" : '<text x="' + X(i) + '" y="' + y + '" font-size="14" fill="' + INK2 + '" text-anchor="middle">' + l + "</text>";
    }).join("");
  }
  // colunas invisiveis de hover: uma por trimestre, tooltip com todos os players
  function hoverCols(labels, X, top, bot, rows) {
    var n = labels.length, gw = n > 1 ? (X(1) - X(0)) : 40;
    return labels.map(function (l, i) {
      var tip = "<b>" + l + "</b><br>" + rows(i).filter(Boolean).join("<br>");
      return '<rect x="' + (X(i) - gw / 2) + '" y="' + top + '" width="' + gw + '" height="' + (bot - top) +
        '" fill="transparent" data-eqtip="' + tip.replace(/"/g, "&quot;") + '"/>';
    }).join("");
  }

  // ---------- linhas com rotulo direto no fim
  function lineChart(L, S, key, cos, o) {
    o = o || {};
    var w = o.w || 1060, h = o.h || 380, pad = { l: 64, r: o.right || 190, t: 14, b: 36 };
    var all = [];
    cos.forEach(function (c) { S[c][key].forEach(function (v) { if (v != null) all.push(v); }); });
    var mn = o.min0 ? 0 : Math.min.apply(null, all), mx = Math.max.apply(null, all);
    var t = ticks(Math.min(mn, o.min0 ? 0 : mn), mx, 5); mn = t[0]; mx = Math.max(t[t.length - 1], mx);
    var iw = w - pad.l - pad.r, ih = h - pad.t - pad.b;
    var X = function (i) { return pad.l + (L.length < 2 ? iw / 2 : i / (L.length - 1) * iw); };
    var Y = function (v) { return pad.t + ih - (v - mn) / (mx - mn) * ih; };
    var body = yGrid(t, Y, pad.l, pad.l + iw, o.tick);
    var ends = [];
    cos.forEach(function (c, ci) {
      var pts = [];
      S[c][key].forEach(function (v, i) { if (v != null) pts.push(X(i).toFixed(1) + "," + Y(v).toFixed(1)); });
      body += '<polyline fill="none" stroke="' + COL[c] + '" stroke-width="2.8" stroke-linejoin="round" stroke-linecap="round" points="' + pts.join(" ") + '"/>';
      var k = lastIdx(S[c][key]);
      if (k >= 0) {
        body += '<circle cx="' + X(k) + '" cy="' + Y(S[c][key][k]) + '" r="5.5" fill="' + COL[c] + '" stroke="#fff" stroke-width="2"/>';
        ends.push({ y: Y(S[c][key][k]), x: X(k), t: (o.names ? o.names[ci] : c) + "  " + o.fmt(S[c][key][k]) });
      }
    });
    ends.sort(function (a, b) { return a.y - b.y; });
    for (var i = 1; i < ends.length; i++) if (ends[i].y - ends[i - 1].y < 21) ends[i].y = ends[i - 1].y + 21;
    ends.forEach(function (e) {
      body += '<text x="' + (pad.l + iw + 14) + '" y="' + (e.y + 5) + '" font-size="15" font-weight="700" fill="' + INK + '">' + e.t + "</text>";
    });
    body += '<line x1="' + pad.l + '" x2="' + (pad.l + iw) + '" y1="' + (pad.t + ih) + '" y2="' + (pad.t + ih) + '" stroke="#C9CDD8"/>';
    body += xLab(L, X, h - 10, o.every);
    body += hoverCols(L, X, pad.t, pad.t + ih, function (i) {
      return cos.map(function (c, ci) { var v = S[c][key][i]; return v == null ? null : (o.names ? o.names[ci] : c) + ": " + o.fmt(v); });
    });
    return legend(cos, o.names) + svg(w, h, body);
  }

  // ---------- barras agrupadas (ultimos n trimestres)
  function groupBars(L, S, key, cos, o) {
    o = o || {};
    var n = o.last || 8, i0 = L.length - n, labs = L.slice(i0);
    var w = o.w || 520, h = o.h || 340, pad = { l: 60, r: 10, t: 14, b: 36 };
    var all = [0];
    cos.forEach(function (c) { S[c][key].slice(i0).forEach(function (v) { if (v != null) all.push(v); }); });
    var t = ticks(Math.min.apply(null, all), Math.max.apply(null, all), 5), mn = t[0], mx = t[t.length - 1];
    var iw = w - pad.l - pad.r, ih = h - pad.t - pad.b, gw = iw / n, bw = gw * 0.8 / cos.length;
    var X = function (i) { return pad.l + gw * i + gw / 2; };
    var Y = function (v) { return pad.t + ih - (v - mn) / (mx - mn) * ih; };
    var body = yGrid(t, Y, pad.l, pad.l + iw, o.tick);
    labs.forEach(function (l, i) {
      cos.forEach(function (c, j) {
        var v = S[c][key][i0 + i]; if (v == null) return;
        var x = X(i) - gw * 0.4 + j * bw, y = Math.min(Y(v), Y(0)), hh = Math.abs(Y(v) - Y(0));
        body += '<rect x="' + (x + 1) + '" y="' + y + '" width="' + (bw - 2) + '" height="' + Math.max(hh, 0.5) + '" rx="2.5" fill="' + COL[c] + '"/>';
      });
    });
    body += '<line x1="' + pad.l + '" x2="' + (pad.l + iw) + '" y1="' + Y(0) + '" y2="' + Y(0) + '" stroke="#C9CDD8"/>';
    body += xLab(labs, X, h - 10, o.every || (n > 10 ? 2 : 1));
    body += hoverCols(labs, X, pad.t, pad.t + ih, function (i) {
      return cos.map(function (c) { var v = S[c][key][i0 + i]; return v == null ? null : c + ": " + o.fmt(v); });
    });
    return legend(cos) + svg(w, h, body);
  }

  // ---------- 100% empilhado (share marginal das 3)
  function stack100(L, S) {
    var idx = []; L.forEach(function (_, i) { if (S.AWS.marg3[i] != null) idx.push(i); }); idx = idx.slice(-12);
    var w = 600, h = 380, pad = { l: 54, r: 6, t: 10, b: 36 }, iw = w - pad.l - pad.r, ih = h - pad.t - pad.b, gw = iw / idx.length;
    var Y = function (v) { return pad.t + ih - v * ih; }, X = function (k) { return pad.l + gw * k + gw / 2; };
    var body = yGrid([0, 0.25, 0.5, 0.75, 1], Y, pad.l, pad.l + iw, function (v) { return (v * 100) + "%"; });
    idx.forEach(function (i, k) {
      var base = 0;
      B3.forEach(function (c) {
        var v = S[c].marg3[i], y0 = Y(base + v), hh = Y(base) - Y(base + v);
        body += '<rect x="' + (X(k) - gw * 0.38) + '" y="' + y0 + '" width="' + gw * 0.76 + '" height="' + Math.max(hh - 2, 0) + '" fill="' + COL[c] + '"/>';
        if (v >= 0.07) body += '<text x="' + X(k) + '" y="' + (y0 + hh / 2 + 5) + '" font-size="14" font-weight="700" fill="#fff" text-anchor="middle">' + (v * 100).toFixed(0) + "</text>";
        base += v;
      });
    });
    var labs = idx.map(function (i) { return L[i]; });
    body += xLab(labs, X, h - 10, 1);
    body += hoverCols(labs, X, pad.t, pad.t + ih, function (k) { return B3.map(function (c) { return c + ": " + pct(S[c].marg3[idx[k]]); }); });
    return legend(B3) + svg(w, h, body);
  }

  // ---------- share do mercado vs share do crescimento (ultimo trimestre com os 4)
  function stockVsMarg(L, S) {
    var i = L.length - 1;
    while (i > 0 && CO.some(function (c) { return S[c].marg_share[i] == null; })) i--;
    var cos = CO.slice().sort(function (a, b) { return S[b].share[i] - S[a].share[i]; });
    var mx = 0; cos.forEach(function (c) { mx = Math.max(mx, S[c].share[i], S[c].marg_share[i]); }); mx *= 1.75;
    var w = 460, rowH = 88, h = cos.length * rowH + 20, x0 = 112, iw = w - x0 - 10;
    var X = function (v) { return x0 + v / mx * iw; }, body = "";
    cos.forEach(function (c, k) {
      var y = 10 + k * rowH, s = S[c].share[i], m = S[c].marg_share[i], d = m - s;
      body += '<text x="' + (x0 - 10) + '" y="' + (y + 40) + '" font-size="15" font-weight="700" fill="' + INK + '" text-anchor="end">' + c.replace("Google Cloud", "Google") + "</text>";
      body += '<rect x="' + x0 + '" y="' + (y + 8) + '" width="' + (X(s) - x0) + '" height="26" rx="3" fill="' + TINT[c] + '"/>';
      body += '<text x="' + (X(s) + 6) + '" y="' + (y + 26) + '" font-size="14" fill="' + INK2 + '">' + pct(s) + "</text>";
      body += '<rect x="' + x0 + '" y="' + (y + 40) + '" width="' + (X(m) - x0) + '" height="26" rx="3" fill="' + COL[c] + '"/>';
      body += '<text x="' + (X(m) + 6) + '" y="' + (y + 58) + '" font-size="14" font-weight="700" fill="' + INK + '">' + pct(m) + "  (" + (d >= 0 ? "+" : "") + (d * 100).toFixed(1) + " pp)</text>";
    });
    return { html: svg(w, h, body), per: L[i] };
  }

  // ---------- mini barras L12M
  function miniBars(L, vals, c) {
    var w = 260, h = 170, pad = { l: 50, r: 16, t: 8, b: 26 }, all = vals.filter(function (v) { return v != null; });
    var t = ticks(0, Math.max.apply(null, all), 3), mx = t[t.length - 1];
    var iw = w - pad.l - pad.r, ih = h - pad.t - pad.b, gw = iw / L.length;
    var X = function (i) { return pad.l + gw * i + gw / 2; }, Y = function (v) { return pad.t + ih - v / mx * ih; };
    var body = yGrid(t, Y, pad.l, pad.l + iw, function (v) { return "$" + v.toFixed(0) + "B"; });
    vals.forEach(function (v, i) { if (v != null) body += '<rect x="' + (X(i) - gw * 0.36) + '" y="' + Y(v) + '" width="' + gw * 0.72 + '" height="' + (Y(0) - Y(v)) + '" rx="2" fill="' + COL[c] + '"/>'; });
    body += xLab(L, X, h - 6, 6);
    body += hoverCols(L, X, pad.t, pad.t + ih, function (i) { return [c + " L12M: " + bil(vals[i])]; });
    return svg(w, h, body);
  }

  window.cloudMonitorHTML = function (m) {
    var L = m.labels, S = m.series, h = "";
    var rows = CO.map(function (co) {
      var s = S[co], i = lastIdx(s.revenue); if (i < 0) return null;
      var g = s.growth[i], gp = i > 0 ? s.growth[i - 1] : null;
      return { co: co, per: L[i], rev: s.revenue[i], g: g, acc: (g != null && gp != null) ? g - gp : null, nn: s.net_new[i],
               share: s.share[i], marg: s.marg_share[i], oim: s.oi_margin[i], capex: s.capex_l12m[i] };
    }).filter(Boolean).sort(function (a, b) { return b.rev - a.rev; });

    // KPI
    h += '<div class="ind-sec-label">Scoreboard — ' + m.latest + ' <span>latest quarter each player reported · marginal share = slice of the NEW (YoY) revenue of the four · light bar = stock share</span></div>';
    h += '<div class="cm2-kpis">' + rows.map(function (r) {
      return '<div class="cm2-kpi" style="--c:' + COL[r.co] + '"><div class="cm2-co">' + r.co + "<span>" + r.per + "</span></div>" +
        '<div class="cm2-rv">' + bil(r.rev) + "</div>" +
        '<div class="cm2-gr"><b>' + pct(r.g, 0) + "</b> YoY " + (r.acc == null ? "" : '<span class="cm2-badge ' + (r.acc >= 0 ? "pos" : "neg") + '">' + (r.acc >= 0 ? "▲ " : "▼ ") + pp(r.acc) + "</span>") + "</div>" +
        '<div class="cm2-bar">Stock share<b>' + pct(r.share) + '</b><span><i class="soft" style="width:' + (r.share || 0) * 200 + '%"></i></span></div>' +
        '<div class="cm2-bar">Marginal share<b>' + pct(r.marg) + '</b><span><i style="width:' + (r.marg || 0) * 200 + '%"></i></span></div>' +
        '<div class="cm2-bar cm2-nn">New revenue YoY<b>' + bil(r.nn) + "</b></div></div>";
    }).join("") + "</div>";

    // crescimento + heat
    var lead = rows.filter(function (r) { return B3.indexOf(r.co) >= 0; }).sort(function (a, b) { return b.g - a.g; })[0];
    h += '<div class="ind-sec-label">Growth <span>' + m.latest + ": " + lead.co + " leads the hyperscalers at " + pct(lead.g, 0) + " YoY — " +
      rows.map(function (r) { return r.co + " " + pct(r.g, 0); }).join(" · ") + " · hover for detail</span></div>";
    var hi = L.map(function (_, i) { return i; }).slice(-8), all = [];
    CO.forEach(function (c) { hi.forEach(function (i) { if (S[c].growth[i] != null) all.push(S[c].growth[i]); }); });
    var gmx = Math.max.apply(null, all);
    var heat = '<table class="cm2-heat"><thead><tr><th>YoY</th>' + hi.map(function (i) { return "<th>" + L[i] + "</th>"; }).join("") + "</tr></thead><tbody>" +
      CO.map(function (c) {
        return '<tr><td class="cm2-hc"><i style="background:' + COL[c] + '"></i>' + c + "</td>" + hi.map(function (i) {
          var v = S[c].growth[i]; if (v == null) return "<td>—</td>";
          var a = Math.max(6, Math.min(85, Math.round(v / gmx * 85)));
          return '<td style="background:color-mix(in srgb,' + COL[c] + " " + a + '%,transparent)">' + (v * 100).toFixed(0) + "%</td>";
        }).join("") + "</tr>";
      }).join("") + "</tbody></table>";
    h += '<div class="ind-2col cm2-2col"><div class="chart-box"><div class="cm2-t">YoY revenue growth</div><div class="cm2-s">Quarter vs same quarter a year earlier · since 1Q22</div>' +
      lineChart(L, S, "growth", CO, { w: 520, h: 380, right: 160, min0: true, fmt: function (v) { return pct(v, 0); }, tick: function (v) { return (v * 100).toFixed(0) + "%"; } }) +
      '</div><div class="chart-box"><div class="cm2-t">YoY by quarter</div><div class="cm2-s">Last 8 quarters · stronger color = faster growth</div><div class="table-wrap">' + heat + "</div></div></div>";

    // share marginal
    var mi = []; L.forEach(function (_, i) { if (S.AWS.marg3[i] != null) mi.push(i); });
    var ml = mi[mi.length - 1], m4 = mi[mi.length - 5];
    var srt = B3.slice().sort(function (a, b) { return S[b].marg3[ml] - S[a].marg3[ml]; });
    h += '<div class="ind-sec-label">Marginal share <span>of every new YoY dollar among the hyperscalers in ' + L[ml] + ", " + srt[0] + " took " + pct(S[srt[0]].marg3[ml], 0) + ", " +
      srt.slice(1).map(function (c) { return c + " " + pct(S[c].marg3[ml], 0); }).join(" and ") + " · a year earlier (" + L[m4] + "): " +
      B3.map(function (c) { return c + " " + pct(S[c].marg3[m4], 0); }).join(", ") + "</span></div>";
    var svm = stockVsMarg(L, S);
    h += '<div class="cm2-32"><div class="chart-box"><div class="cm2-t">Who takes each new dollar — hyperscalers</div><div class="cm2-s">Composition of YoY new revenue across AWS, Azure and Google Cloud (sums to 100%)</div>' + stack100(L, S) +
      '</div><div class="chart-box"><div class="cm2-t">Stock vs growth share — ' + svm.per + '</div><div class="cm2-s">Light = share of the four\'s revenue · solid = share of the NEW revenue. Solid &gt; light = gaining share</div>' + svm.html + "</div></div>";
    h += '<div class="chart-box" style="margin-top:14px"><div class="cm2-t">Market share — stock</div><div class="cm2-s">Share of the four players\' combined quarterly revenue · the 3Q24 step is Oracle entering the denominator (series starts there)</div>' +
      lineChart(L, S, "share", CO, { h: 330, fmt: function (v) { return pct(v); }, tick: function (v) { return (v * 100).toFixed(0) + "%"; } }) + "</div>";

    // receita
    var k = L.length - 1;
    h += '<div class="ind-sec-label">Revenue <span>Azure estimated from the growth Microsoft discloses · ' + L[k] + " new revenue: " +
      CO.slice().sort(function (a, b) { return (S[b].net_new[k] || 0) - (S[a].net_new[k] || 0); }).map(function (c) { return c + " " + bil(S[c].net_new[k]); }).join(" · ") + "</span></div>";
    h += '<div class="ind-2col cm2-2col"><div class="chart-box"><div class="cm2-t">Quarterly cloud revenue (US$B)</div><div class="cm2-s">Since 1Q22</div>' +
      lineChart(L, S, "revenue", CO, { w: 520, h: 360, right: 175, min0: true, fmt: function (v) { return bil(v); }, tick: function (v) { return "$" + v.toFixed(0) + "B"; } }) +
      '</div><div class="chart-box"><div class="cm2-t">New revenue YoY (US$B)</div><div class="cm2-s">Quarter revenue minus the same quarter a year earlier · last 8</div>' +
      groupBars(L, S, "net_new", CO, { w: 520, h: 360, fmt: function (v) { return bil(v); }, tick: function (v) { return "$" + v.toFixed(0) + "B"; } }) + "</div></div>";

    // escala
    h += '<div class="ind-sec-label">Scale <span>trailing-12-month revenue (sum of 4 quarters) and size relative to AWS</span></div><div class="cm2-4">' +
      CO.map(function (c) {
        var s = S[c].l12m, j = lastIdx(s), g = (j >= 4 && s[j - 4]) ? s[j] / s[j - 4] - 1 : null;
        return '<div class="chart-box"><div class="cm2-t" style="display:flex;justify-content:space-between"><span>' + c + "</span><span>" + bil(s[j], 0) + '</span></div><div class="cm2-s">L12M' + (g == null ? "" : " · " + (g >= 0 ? "+" : "") + (g * 100).toFixed(0) + "% YoY") + "</div>" + miniBars(L, s, c) + "</div>";
      }).join("") + "</div>";
    h += '<div class="chart-box" style="margin-top:14px"><div class="cm2-t">Size relative to AWS</div><div class="cm2-s">Azure and Google Cloud quarterly revenue as % of AWS</div>' +
      lineChart(L, S, "pct_of_aws", ["Azure", "Google Cloud"], { h: 320, right: 200, fmt: function (v) { return pct(v, 0); }, tick: function (v) { return (v * 100).toFixed(0) + "%"; } }) + "</div>";

    // rentabilidade
    var two = ["AWS", "Google Cloud"];
    h += '<div class="ind-sec-label">Profitability <span>only AWS and Google Cloud disclose a segment operating income every quarter — Azure and Oracle do not</span></div>';
    h += '<div class="ind-2col cm2-2col"><div class="chart-box"><div class="cm2-t">Segment operating income (US$B)</div><div class="cm2-s">Quarterly · since 1Q22</div>' +
      groupBars(L, S, "oi", two, { w: 520, h: 320, last: L.length, every: 3, fmt: function (v) { return bil(v); }, tick: function (v) { return "$" + v.toFixed(0) + "B"; } }) +
      '</div><div class="chart-box"><div class="cm2-t">Segment operating margin</div><div class="cm2-s">Operating income ÷ segment revenue</div>' +
      lineChart(L, S, "oi_margin", two, { w: 520, h: 320, right: 165, fmt: function (v) { return pct(v, 0); }, tick: function (v) { return (v * 100).toFixed(0) + "%"; } }) + "</div></div>";

    // capex
    var nm = ["Amazon", "Microsoft", "Alphabet", "Oracle"];
    h += '<div class="ind-sec-label">Capex <span>parent-company TOTAL capex, trailing 12 months (SEC XBRL cash flow) — no cloud-only capex is disclosed; Amazon includes logistics</span></div>';
    h += '<div class="chart-box">' + lineChart(L, S, "capex_l12m", CO, { h: 360, right: 190, min0: true, names: nm, fmt: function (v) { return "$" + v.toFixed(0) + "B"; }, tick: function (v) { return "$" + v.toFixed(0) + "B"; } }) + "</div>";
    h += '<div class="hyp-note">Charts: ' + m.source + ". Azure = revenue estimated from Microsoft's disclosed growth rate (dollars not disclosed). Oracle = Total Cloud (IaaS+SaaS), " +
      "series from 3Q24, fiscal calendar ~1 month ahead (FQ1 → 3Q). Marginal share = (revenue_t − revenue_t−4) ÷ (market_t − market_t−4).</div>";
    return h;
  };
})();
