/* Project Equity — aba Industries: comparativos setoriais com charts interativos (SVG, offline). */
(function () {
  "use strict";
  var IND = window.EQ_IND || {};
  var HATCHN = 0; // ids unicos p/ patterns de hachura (guidance bars)

  // ---------- chart helpers v2 (nov/2026 — mesmo visual do FOX Cloud Monitor) ----------
  // SVG nativo + hover via data-eqtip. viewBox na largura real do container (1080 cheio / 540 no par)
  // para a fonte sair em tamanho de leitura; ticks "redondos"; rotulo direto no fim de cada linha;
  // coluna de hover por periodo com todos os players; cores de serie = as do builder (identidade da empresa).
  var INK = "#1B2030", INK2 = "#5B6172", GRIDC = "#E9EBF2", AXIS = "#C9CDD8";
  var FONT = "font-family:'Segoe UI',Inter,system-ui,sans-serif";
  function esc(t) { return String(t).replace(/"/g, "&quot;"); }
  function legend(series) {
    return '<div class="cm2-legend">' + series.map(function (s) {
      return '<span><i style="background:' + s.color + '"></i>' + s.name + "</span>";
    }).join("") + "</div>";
  }
  function niceTicks(mn, mx, n) {
    var span = (mx - mn) || Math.abs(mx) || 1, raw = span / (n || 5), p = Math.pow(10, Math.floor(Math.log10(raw))), r = raw / p;
    var st = (r <= 1 ? 1 : r <= 2 ? 2 : r <= 2.5 ? 2.5 : r <= 5 ? 5 : 10) * p;
    var t = [], v = Math.floor(mn / st + 1e-9) * st;
    while (true) { t.push(+v.toFixed(10)); if (v >= mx - st * 1e-6 || t.length > 20) break; v += st; }
    return t;
  }
  function gridY(t, Y, x0, x1, fmt, fs) {
    return t.map(function (v) {
      var y = Y(v).toFixed(1);
      return '<line x1="' + x0 + '" x2="' + x1 + '" y1="' + y + '" y2="' + y + '" stroke="' + GRIDC + '"/>' +
        '<text x="' + (x0 - 8) + '" y="' + (+y + 5) + '" text-anchor="end" font-size="' + fs + '" fill="' + INK2 + '">' + fmt(v) + "</text>";
    }).join("");
  }
  function xLabels(labels, X, y, fs, maxN) {
    var n = labels.length, ev = Math.max(1, Math.ceil(n / (maxN || 10))), s = "";
    for (var i = 0; i < n; i++) if ((n - 1 - i) % ev === 0)
      s += '<text x="' + X(i).toFixed(1) + '" y="' + y + '" text-anchor="' + (i === n - 1 && n > 4 ? "end" : "middle") + '" font-size="' + fs + '" fill="' + INK2 + '">' + labels[i] + "</text>";
    return s;
  }
  function hoverCols(labs, X, top, bot, rows) {
    var n = labs.length, gw = n > 1 ? Math.abs(X(1) - X(0)) : 40, s = "";
    for (var i = 0; i < n; i++) {
      var r = rows(i).filter(Boolean);
      if (!r.length) continue;
      s += '<rect x="' + (X(i) - gw / 2).toFixed(1) + '" y="' + top + '" width="' + gw.toFixed(1) + '" height="' + (bot - top) +
        '" fill="transparent" data-eqtip="' + esc("<b>" + labs[i] + "</b><br>" + r.join("<br>")) + '"/>';
    }
    return s;
  }
  function svgWrap(w, h, body) {
    return '<svg viewBox="0 0 ' + w + " " + h + '" width="100%" style="' + FONT + ';display:block">' + body + "</svg>";
  }
  function range(series, zero) {
    var all = [];
    series.forEach(function (s) { s.values.forEach(function (v) { if (v != null) all.push(v); }); });
    var mn = Math.min.apply(null, all), mx = Math.max.apply(null, all);
    if (zero) mn = Math.min(0, mn);
    return [mn, mx];
  }
  // normaliza guidance: `guides` (multi-player) OU o legado `guidance` (single) → array
  function normGuides(opts) {
    if (opts.guides && opts.guides.length) return opts.guides;
    if (opts.guidance) return [opts.guidance];
    return [];
  }
  function guideLabels(gs) {
    var gl = [];
    gs.forEach(function (g) { if (gl.indexOf(g.label) < 0) gl.push(g.label); });
    return gl;
  }
  function dims(opts) {
    var w = opts.w || 1080, small = w < 700;
    return { w: w, fs: small ? 13.5 : 14, lfs: small ? 13.5 : 15, maxX: small ? 7 : 12 };
  }

  function multiLine(labels, series, opts) {
    opts = opts || {};
    var gs = normGuides(opts), glabs = guideLabels(gs), origN = labels.length;
    var labs = labels, series0 = series;
    if (glabs.length) {
      labs = labels.concat(glabs);
      series = series.map(function (s) {
        var v = s.values.slice();
        glabs.forEach(function (gl) {
          var mid = null;
          gs.forEach(function (g) { if (g.label === gl && g.series === s.name && g.yoy_mid != null) mid = g.yoy_mid; });
          v.push(mid);
        });
        return { name: s.name, color: s.color, values: v };
      });
    }
    var D = dims(opts), w = D.w, h = opts.h || (w < 700 ? 330 : 340);
    var unit = opts.pct ? "%" : (opts.dollar ? "B" : "");
    var fmt = opts.pct ? function (v) { return (+v).toFixed(Math.abs(v) < 10 && v % 1 ? 1 : 0) + "%"; }
      : (opts.dollar ? function (v) { return (v < 0 ? "-$" : "$") + Math.abs(+v).toFixed(Math.abs(v) < 10 && v % 1 ? 1 : 0) + (opts.log ? "" : "B"); } : function (v) { return (+v).toFixed(v % 1 ? 1 : 0); });
    var vfmt = function (v) { return opts.pct ? (+v).toFixed(1).replace(/\.0$/, "") + "%" : (opts.dollar ? (v < 0 ? "-$" : "$") + Math.abs(v) + "B" : String(v)); };
    // espaco a direita p/ os rotulos diretos: medido pelo maior rotulo real (nome curto + ultimo valor)
    var maxLab = 0;
    series0.forEach(function (s) {
      var k = Math.min(s.values.length, origN) - 1; while (k >= 0 && s.values[k] == null) k--;
      if (k >= 0) maxLab = Math.max(maxLab, (s.name.split(" (")[0] + "  " + vfmt(s.values[k])).length);
    });
    var pad = { l: 58, r: Math.min(w * 0.42, 30 + maxLab * D.lfs * 0.6), t: 12, b: 34 }, iw = w - pad.l - pad.r, ih = h - pad.t - pad.b;
    var lg = opts.log, n = labs.length, mn, mx, t;
    var L = Math.log10;
    if (lg) {
      var av = []; series.forEach(function (s) { s.values.forEach(function (v) { if (v != null && v > 0) av.push(v); }); });
      mn = Math.pow(10, Math.floor(L(Math.min.apply(null, av))));
      var top = Math.max.apply(null, av), e10 = Math.pow(10, Math.floor(L(top)));
      mx = [1, 2, 5, 10].map(function (m) { return m * e10; }).filter(function (v) { return v >= top; })[0];  // teto = proximo tick 1-2-5
    } else {
      var r = range(series, opts.zero); mn = r[0]; mx = r[1];
      gs.forEach(function (g) {
        if (g.yoy_lo != null) mn = Math.min(mn, g.yoy_lo);
        if (g.yoy_hi != null) mx = Math.max(mx, g.yoy_hi);
      });
      t = niceTicks(mn, mx, 5); mn = t[0]; mx = t[t.length - 1];
    }
    var X = function (i) { return pad.l + (n < 2 ? iw / 2 : i / (n - 1) * iw); };
    var Y = lg ? function (v) { return pad.t + ih - (L(v) - L(mn)) / (L(mx) - L(mn)) * ih; }
               : function (v) { return pad.t + ih - (v - mn) / (mx - mn) * ih; };
    var body = lg ? logYAxis(mn, mx, pad, iw, Y, fmt, D.fs) : gridY(t, Y, pad.l, pad.l + iw, fmt, D.fs);
    if (mn < 0 && mx > 0) body += '<line x1="' + pad.l + '" x2="' + (pad.l + iw) + '" y1="' + Y(0).toFixed(1) + '" y2="' + Y(0).toFixed(1) + '" stroke="' + AXIS + '"/>';
    // faixa dos periodos de guidance (sombreada) — deixa claro o que e projecao
    if (glabs.length) body += '<rect x="' + (X(origN) - (X(1) - X(0)) / 2).toFixed(1) + '" y="' + pad.t + '" width="' + (X(n - 1) - X(origN) + (X(1) - X(0))).toFixed(1) +
      '" height="' + ih + '" fill="#FFF7E6"/>';
    var ends = [];
    series.forEach(function (s, si) {
      var pts = [], gpts = [];
      s.values.forEach(function (v, i) {
        if (v == null) return;
        (i < origN ? pts : gpts).push(X(i).toFixed(1) + "," + Y(v).toFixed(1));
      });
      if (pts.length > 1) body += '<polyline fill="none" stroke="' + s.color + '" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round" points="' + pts.join(" ") + '"/>';
      if (gpts.length && pts.length) body += '<polyline fill="none" stroke="' + s.color + '" stroke-width="2.2" stroke-dasharray="5 4" points="' + [pts[pts.length - 1]].concat(gpts).join(" ") + '"/>';
      var li = origN - 1; while (li >= 0 && s.values[li] == null) li--;
      if (li >= 0) {
        var lv = s.values[li];
        body += '<circle cx="' + X(li).toFixed(1) + '" cy="' + Y(lv).toFixed(1) + '" r="5" fill="' + s.color + '" stroke="#fff" stroke-width="2"/>';
        ends.push({ y: Y(lv), t: s.name.split(" (")[0] + "  " + vfmt(lv), c: s.color });
      }
    });
    ends.sort(function (a, b) { return a.y - b.y; });
    var gap = D.lfs + 5;
    for (var k = 1; k < ends.length; k++) if (ends[k].y - ends[k - 1].y < gap) ends[k].y = ends[k - 1].y + gap;
    var over = ends.length ? ends[ends.length - 1].y - (pad.t + ih) : 0;
    if (over > 0) ends.forEach(function (e) { e.y -= over; });
    ends.forEach(function (e) {
      body += '<rect x="' + (pad.l + iw + 10) + '" y="' + (e.y - 4).toFixed(1) + '" width="8" height="8" rx="4" fill="' + e.c + '"/>' +
        '<text x="' + (pad.l + iw + 22) + '" y="' + (e.y + 5).toFixed(1) + '" font-size="' + D.lfs + '" font-weight="700" fill="' + INK + '">' + e.t + "</text>";
    });
    // guidance: whisker lo-hi tracejado no slot do guide
    gs.forEach(function (g) {
      if (g.yoy_lo == null || g.yoy_hi == null) return;
      var gx = X(origN + glabs.indexOf(g.label)), col = "#16a34a";
      series0.forEach(function (s) { if (s.name === g.series) col = s.color; });
      var gunit = opts.guideUnit || "% a/a";
      var tip = g.series + " guidance " + g.label + ": " + (g.yoy_lo >= 0 && gunit.indexOf("a/a") >= 0 ? "+" : "") + g.yoy_lo + "–" + g.yoy_hi + gunit + (g.source ? " — " + g.source : "");
      body += '<line x1="' + gx.toFixed(1) + '" x2="' + gx.toFixed(1) + '" y1="' + Y(g.yoy_lo).toFixed(1) + '" y2="' + Y(g.yoy_hi).toFixed(1) + '" stroke="' + col + '" stroke-width="3" stroke-linecap="round" data-eqtip="' + esc(tip) + '"/>';
    });
    body += '<line x1="' + pad.l + '" x2="' + (pad.l + iw) + '" y1="' + (pad.t + ih) + '" y2="' + (pad.t + ih) + '" stroke="' + AXIS + '"/>';
    body += xLabels(labs, X, h - 9, D.fs, D.maxX);
    body += hoverCols(labs, X, pad.t, pad.t + ih, function (i) {
      if (i >= origN) return [];   // slot de guidance: o tooltip e o do whisker (com a fonte)
      return series.map(function (s) { var v = s.values[i]; return v == null ? null : s.name + ": " + vfmt(v); });
    });
    return legend(series0) + svgWrap(w, h, body);
  }
  function logYAxis(mn, mx, pad, iw, Y, fmt, fs) {
    var t = [];
    for (var e = Math.floor(Math.log10(mn)); e <= Math.ceil(Math.log10(mx)); e++)
      [1, 2, 5].forEach(function (m) { var v = m * Math.pow(10, e); if (v >= mn && v <= mx) t.push(v); });
    return gridY(t, Y, pad.l, pad.l + iw, fmt, fs || 14);
  }

  function groupedBars(labels, series, opts) {
    opts = opts || {};
    var gs = normGuides(opts), glabs = guideLabels(gs), origN = labels.length;
    var labs = labels, ser = series;
    if (glabs.length) {
      labs = labels.concat(glabs);
      ser = series.map(function (s) {
        var v = s.values.slice();
        glabs.forEach(function (gl) {
          var mid = null;
          gs.forEach(function (g) { if (g.label === gl && g.series === s.name && g.mid != null) mid = g.mid; });
          v.push(mid);
        });
        return { name: s.name, color: s.color, values: v };
      });
    }
    var D = dims(opts), w = D.w, h = opts.h || (w < 700 ? 330 : 340);
    var pad = { l: 58, r: 12, t: 22, b: 34 }, iw = w - pad.l - pad.r, ih = h - pad.t - pad.b;
    var r = range(ser, true), mx = r[1], mn = Math.min(0, r[0]);
    gs.forEach(function (g) { if (g.hi != null) mx = Math.max(mx, g.hi); });
    var t = niceTicks(mn, mx, 5); mn = t[0]; mx = t[t.length - 1];
    var n = labs.length, m = ser.length, gw = iw / n, inner = gw * (n > 16 ? 0.86 : 0.78), bw = inner / m;
    var Y = function (v) { return pad.t + ih - (v - mn) / (mx - mn) * ih; };
    var X = function (i) { return pad.l + i * gw + gw / 2; };
    var fmt = function (v) { return (v < 0 ? "-$" : "$") + Math.abs(+v).toFixed(v % 1 && Math.abs(v) < 10 ? 1 : 0) + "B"; };
    var pid = "indhatch" + (HATCHN++);
    var body = glabs.length
      ? '<defs><pattern id="' + pid + '" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="6" stroke="#ffffff" stroke-width="2.5"/></pattern></defs>'
      : "";
    body += gridY(t, Y, pad.l, pad.l + iw, fmt, D.fs);
    var rad = Math.min(3, bw / 4);
    for (var i = 0; i < n; i++) for (var j = 0; j < m; j++) {
      var v = ser[j].values[i]; if (v == null) continue;
      var x = X(i) - inner / 2 + j * bw, y0 = Math.min(Y(v), Y(0)), hh = Math.max(Math.abs(Y(v) - Y(0)), 0.5);
      var gap = bw > 6 ? 1 : 0;
      if (i >= origN) {
        var tip = ser[j].name + " guidance " + labs[i] + ": $" + v + "B";
        gs.forEach(function (g) {
          if (g.label === labs[i] && g.series === ser[j].name)
            tip = g.series + " guidance " + g.label + ": $" + (g.lo != null ? g.lo + "–" + g.hi : v) + "B" + (g.source ? " — " + g.source : "");
        });
        body += '<rect x="' + (x + gap).toFixed(1) + '" y="' + y0.toFixed(1) + '" width="' + (bw - 2 * gap).toFixed(1) + '" height="' + hh.toFixed(1) + '" rx="' + rad + '" opacity="0.5" fill="' + ser[j].color + '" data-eqtip="' + esc(tip) + '"/>' +
          '<rect x="' + (x + gap).toFixed(1) + '" y="' + y0.toFixed(1) + '" width="' + (bw - 2 * gap).toFixed(1) + '" height="' + hh.toFixed(1) + '" fill="url(#' + pid + ')" pointer-events="none"/>';
      } else {
        body += '<rect x="' + (x + gap).toFixed(1) + '" y="' + y0.toFixed(1) + '" width="' + (bw - 2 * gap).toFixed(1) + '" height="' + hh.toFixed(1) + '" rx="' + rad + '" fill="' + ser[j].color + '"/>';
      }
    }
    // whisker lo–hi de cada guide, no slot do seu label / serie
    gs.forEach(function (g) {
      if (g.lo == null || g.hi == null) return;
      var mj = 0; for (var k = 0; k < ser.length; k++) if (ser[k].name === g.series) mj = k;
      var cx = X(origN + glabs.indexOf(g.label)) - inner / 2 + mj * bw + bw / 2;
      var wt = esc(g.series + " guidance " + g.label + ": $" + g.lo + "–" + g.hi + "B" + (g.source ? " — " + g.source : ""));
      body += '<line x1="' + cx.toFixed(1) + '" x2="' + cx.toFixed(1) + '" y1="' + Y(g.lo).toFixed(1) + '" y2="' + Y(g.hi).toFixed(1) + '" stroke="' + INK + '" stroke-width="1.6"/>' +
        '<line x1="' + (cx - 5).toFixed(1) + '" x2="' + (cx + 5).toFixed(1) + '" y1="' + Y(g.hi).toFixed(1) + '" y2="' + Y(g.hi).toFixed(1) + '" stroke="' + INK + '" stroke-width="1.6"/>' +
        '<line x1="' + (cx - 5).toFixed(1) + '" x2="' + (cx + 5).toFixed(1) + '" y1="' + Y(g.lo).toFixed(1) + '" y2="' + Y(g.lo).toFixed(1) + '" stroke="' + INK + '" stroke-width="1.6" data-eqtip="' + wt + '"/>';
    });
    // valor do ultimo periodo reportado: so quando cabe (barras largas)
    if (bw >= 22) for (var j2 = 0; j2 < m; j2++) {
      var li2 = origN - 1; while (li2 >= 0 && ser[j2].values[li2] == null) li2--;
      if (li2 < 0) continue;
      var lv = ser[j2].values[li2];
      body += '<text x="' + (X(li2) - inner / 2 + j2 * bw + bw / 2).toFixed(1) + '" y="' + (Y(lv) - 5).toFixed(1) + '" text-anchor="middle" font-size="' + (D.fs - 1) + '" font-weight="700" fill="' + INK + '">' + lv + "</text>";
    }
    body += '<line x1="' + pad.l + '" x2="' + (pad.l + iw) + '" y1="' + Y(0).toFixed(1) + '" y2="' + Y(0).toFixed(1) + '" stroke="' + AXIS + '"/>';
    body += xLabels(labs, X, h - 9, D.fs, D.maxX);
    body += hoverCols(labs, X, pad.t, pad.t + ih, function (i) {
      if (i >= origN) return [];   // slot de guidance: tooltip proprio (barra hachurada + whisker)
      return ser.map(function (s) { var v = s.values[i]; return v == null ? null : s.name + ": $" + v + "B"; });
    });
    return legend(series) + svgWrap(w, h, body);
  }

  // ---------- blocos ----------
  function homeMap() {
    var hm = {}, rows = (window.EQ_HOME && window.EQ_HOME.rows) || [];
    rows.forEach(function (r) { if (r && r.ticker) hm[r.ticker] = r; });
    return hm;
  }
  function bullets(title, arr, sub) {
    var lbl = title ? '<div class="ind-sec-label">' + title + (sub ? ' <span>' + sub + "</span>" : "") + "</div>" : "";
    return lbl + '<ul class="ind-bullets">' + arr.map(function (b) { return "<li>" + b + "</li>"; }).join("") + "</ul>";
  }
  function advBox(cls, title, arr) {
    return '<div class="ind-adv ' + cls + '"><div class="ind-adv-t">' + title + "</div><ul>" +
      arr.map(function (b) { return "<li>" + b + "</li>"; }).join("") + "</ul></div>";
  }
  function cardHtml(c, hm) {
    var yv = c.ytd, live = hm[c.ticker];
    if (live && live.ytd != null) yv = Math.round(live.ytd * 10) / 10; // YTD vivo do EQ_HOME (fallback: data file)
    var ytd = yv == null ? '<span class="muted">—</span>' : '<span class="' + (yv >= 0 ? "pos" : "neg") + '">' + (yv > 0 ? "+" : "") + yv + "%</span>";
    return '<div class="ind-card' + (c.private ? " ind-card-priv" : "") + '"><div class="ind-card-h">' + c.name + ' <span class="ind-card-tk">' + c.ticker + (c.private ? " · Privada" : "") + "</span></div>" +
      (c.sub ? '<div class="ind-card-sub">' + c.sub + "</div>" : "") +
      '<div class="ind-card-row"><span>Mkt Cap</span><b>' + c.mktcap + "</b></div>" +
      '<div class="ind-card-row"><span>EV</span><b>' + c.ev + "</b></div>" +
      '<div class="ind-card-row"><span>' + (c.rev_label || "FY26E Rev") + "</span><b>" + (c.rev || "—") + "</b></div>" +
      '<div class="ind-card-row"><span>YTD</span><b>' + ytd + "</b></div></div>";
  }
  function chartPair(left, right) {
    return '<div class="ind-2col"><div class="chart-box">' + left + "</div><div class=\"chart-box\">" + right + "</div></div>";
  }
  function indToggle() {
    var m = window._indMode || "quarterly";
    return '<div class="ind-toggle">' +
      '<button class="' + (m === "quarterly" ? "active" : "") + '" onclick="indSetMode(\'quarterly\')">Quarterly</button>' +
      '<button class="' + (m === "annual" ? "active" : "") + '" onclick="indSetMode(\'annual\')">Annual</button></div>';
  }
  window.indSetMode = function (m) {
    window._indMode = m;
    if (window.selectIndustry && window._indKey) window.selectIndustry(window._indKey);
  };

  window.renderIndustry = function (key) {
    var d = IND[key];
    if (!d) return '<div class="ind-wrap"><div class="ind-empty">Report coming soon.</div></div>';
    var hm = homeMap();
    var h = "";
    // cabecalho que SO aparece na impressao (PDF) — branding FOX
    h += '<div class="ind-print-header"><img src="assets/fox-logo.svg" alt="FOX" class="ind-print-logo">' +
      '<div class="ind-print-meta"><b>' + d.title + " — " + d.kind + "</b><span>" + d.subtitle +
      " · Fox Investimentos · gerado " + (d.as_of || "") + "</span></div></div>";
    h += '<div class="ind-head"><div><h2>' + d.title + " — " + d.kind + "</h2><div class=\"ind-sub\">" + d.subtitle + "</div></div>" +
      '<button class="ind-pdf-btn" onclick="window.print()" title="Save/print this report as PDF">⎙ Salvar PDF</button></div>';
    h += '<div class="ind-cards" style="grid-template-columns:repeat(' + Math.min(d.cards.length, 5) + ',1fr)">' +
      d.cards.map(function (c) { return cardHtml(c, hm); }).join("") + "</div>";
    // linha "as of" (uma vez, sob os cards) quando ha YTD vivo do EQ_HOME
    var covered = d.cards.filter(function (c) { return !!hm[c.ticker]; });
    if (covered.length && window.EQ_HOME && window.EQ_HOME.as_of)
      h += '<div class="ind-asof">Mkt data / YTD as of ' + window.EQ_HOME.as_of + "</div>";
    // cross-read chips: cards cobertos no Home → IC/ER da empresa
    if (covered.length)
      h += '<div class="ind-chips">' + covered.map(function (c) {
        return '<button class="ind-chip" onclick="openCompany(\'' + c.ticker + '\')">' + c.ticker + " · IC/ER</button>";
      }).join("") + "</div>";
    if (d.ad_revenue) h += indToggle();
    if (d.trends && d.trends.length) h += advBox("ind-adv-trends", "📈 Key trends", d.trends);
    if (d.concerns && d.concerns.length) h += advBox("ind-adv-concerns", "⚠️ Key analyst concerns", d.concerns);
    h += bullets("The state of play", d.state_of_play);
    if (d.ad_revenue) {
      var ann = (window._indMode === "annual") && d.ad_revenue_annual;
      var rev = ann ? d.ad_revenue_annual : d.ad_revenue;
      var yo = ann ? d.ad_yoy_annual : d.ad_yoy;
      var labs = ann ? rev.years : rev.quarters;
      var gds = ann ? [] : (d.guides || (d.guidance ? [d.guidance] : []));
      var sub = ann ? (d.revenue_sub_annual || "$B/ano") : (d.revenue_sub || "$B/quarter · guidance as a range");
      // full-width empilhado: opt-in (revenue_stack) OU automatico quando o par 2-col ficaria denso demais
      var stack = d.revenue_stack === true || rev.series.length * labs.length > 70;
      var pw = stack ? 1080 : 540;   // largura real do container -> fonte em tamanho de leitura
      var barsC = groupedBars(labs, rev.series, { guides: gds, w: pw, h: stack ? 360 : 340 });
      var yoyC = multiLine(labs, yo.series, { pct: true, zero: true, guides: gds, w: pw, h: stack ? 360 : 340 });
      h += '<div class="ind-sec-label">' + (d.revenue_title || "Ad Revenue") + " <span>(" + sub + ") — passe o mouse</span></div>" +
        (stack
          ? '<div class="chart-box">' + barsC + '</div><div class="chart-box" style="margin-top:14px">' + yoyC + "</div>"
          : chartPair(barsC, yoyC));
    }
    // graficos v2 (FOX Cloud Monitor) — hoje so a Hyperscalers Cloud (js/cloudmon.js)
    if (d.monitor && window.cloudMonitorHTML) h += window.cloudMonitorHTML(d.monitor);
    if (d.operating_trends) h += bullets("Operating trends", d.operating_trends);
    if (d.op_margin) {
      // op_margin_guides: guidance de MARGEM (banda em p.p., ex.: TSMC GM 65-67%) — a linha ja e nivel,
      // entao lo/hi entram direto (mapeados p/ os campos yoy_* que o multiLine ja sabe desenhar).
      var mg = (d.op_margin_guides || []).map(function (g) {
        return { series: g.series, label: g.label, source: g.source,
                 yoy_lo: g.lo, yoy_hi: g.hi,
                 yoy_mid: (g.mid != null ? g.mid : ((g.lo != null && g.hi != null) ? (g.lo + g.hi) / 2 : null)) };
      });
      h += '<div class="ind-sec-label">' + (d.op_margin_title || "Operating Margin") + " <span>" + (d.op_margin_sub || "(%) — proxy consolidado") + "</span></div>" +
        '<div class="chart-box">' + multiLine(d.op_margin.quarters, d.op_margin.series,
          { pct: true, zero: true, guides: mg, guideUnit: "%" }) + "</div>";
    }
    if (d.margin_notes) h += bullets(d.margin_notes_title || "Margens", d.margin_notes);
    // blocos extras especificos do setor (engagement, backlog/RPO, capex, etc.)
    (d.extra || []).forEach(function (blk) {
      h += '<div class="ind-sec-label">' + blk.title + (blk.sub ? " <span>" + blk.sub + "</span>" : "") + "</div>";
      if (blk.kind === "matrix" && blk.rows) {
        var hd = "<tr><th>" + (blk.row_label || "Empresa") + "</th>" + blk.dims.map(function (x) { return "<th>" + x + "</th>"; }).join("") + "</tr>";
        var rws = blk.rows.map(function (r) {
          return "<tr" + (r.highlight ? ' class="cm-self"' : "") + "><td><b>" + r.name + "</b></td>" + r.cells.map(function (x) { return "<td>" + x + "</td>"; }).join("") + "</tr>";
        }).join("");
        h += '<div class="table-wrap"><table class="cm-tbl"><thead>' + hd + "</thead><tbody>" + rws + "</tbody></table></div>";
      } else if (blk.series && blk.labels) {
        var ch = blk.kind === "bars" ? groupedBars(blk.labels, blk.series, blk.opts || {}) : multiLine(blk.labels, blk.series, blk.opts || {});
        h += '<div class="chart-box">' + ch + "</div>";
      }
      if (blk.notes && blk.notes.length) h += bullets(blk.notes_title || "", blk.notes);
      if (blk.note) h += '<div class="hyp-note">' + blk.note + "</div>";
    });
    if (d.excluded) h += '<div class="ind-excluded">Excluded: ' + d.excluded + "</div>";
    h += '<div class="ic-sources"><div class="ic-sources-t">Data sources</div>' + d.sources + "</div>";
    return '<div class="ind-wrap">' + h + "</div>";
  };
})();
