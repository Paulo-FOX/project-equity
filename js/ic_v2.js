/* Project Equity — Investment Case: motor de graficos v2 (nov/2026; mesmo visual do FOX Cloud Monitor e da aba Industries).
   Os componentes do ic.js chamam ICV2.slot(kind, spec) no lugar de montar o SVG: o slot vira um <div> vazio que e
   desenhado DEPOIS de inserido na pagina, com o viewBox na largura real do container -> a fonte sai em tamanho de
   leitura em qualquer coluna (cheia, 2-col, mobile) e redesenha no resize. Sem dado novo: so a forma.
   Regras do padrao: um eixo so (a 2a metrica vira linha de rotulos sob as barras), rotulo direto no fim das linhas,
   grade leve, legenda de bolinhas, hover por periodo (data-eqtip / tooltip.js). Cores das series = as do IC. */
(function () {
  "use strict";
  var INK = "#1B2030", INK2 = "#5B6172", MUTED = "#8A90A2", GRID = "#E9EBF2", AXIS = "#C9CDD8", POS = "#1A7F37", NEG = "#B42318";
  var FONT = "font-family:'Segoe UI',Inter,system-ui,sans-serif";
  var store = [], ro = null;

  function esc(t) { return String(t == null ? "" : t).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;"); }
  function tw(text, fs) { return String(text).length * fs * 0.6; }           // largura aproximada de texto (digitos ~0,6em)
  // quebra um rotulo em ate `max` linhas que caibam em `width`
  function wrap(text, fs, width, max) {
    var words = String(text).split(" "), lines = [], cur = "";
    words.forEach(function (wd) {
      var t = cur ? cur + " " + wd : wd;
      if (tw(t, fs) > width && cur) { lines.push(cur); cur = wd; } else cur = t;
    });
    if (cur) lines.push(cur);
    if (lines.length > (max || 3)) { lines = lines.slice(0, max || 3); lines[lines.length - 1] += "…"; }
    return lines;
  }
  function tspans(lines, x, fs) {
    return lines.map(function (l, k) { return '<tspan x="' + x + '" dy="' + (k ? fs + 2 : 0) + '">' + esc(l) + "</tspan>"; }).join("");
  }
  function niceTicks(mn, mx, n) {
    if (!(mx > mn)) { mx = mn + (Math.abs(mn) || 1); }
    var raw = (mx - mn) / (n || 4), p = Math.pow(10, Math.floor(Math.log10(raw))), r = raw / p;
    var st = (r <= 1 ? 1 : r <= 2 ? 2 : r <= 2.5 ? 2.5 : r <= 5 ? 5 : 10) * p;
    var t = [], v = Math.floor(mn / st + 1e-9) * st;
    while (true) { t.push(+v.toFixed(10)); if (v >= mx - st * 1e-6 || t.length > 14) break; v += st; }
    return t;
  }
  function gridY(t, Y, x0, x1, fmt, fs) {
    return t.map(function (v) {
      var y = Y(v).toFixed(1);
      return '<line x1="' + x0 + '" x2="' + x1 + '" y1="' + y + '" y2="' + y + '" stroke="' + (Math.abs(v) < 1e-9 ? AXIS : GRID) + '"/>' +
        '<text x="' + (x0 - 7) + '" y="' + (+y + 4.5) + '" text-anchor="end" font-size="' + fs + '" fill="' + INK2 + '">' + fmt(v) + "</text>";
    }).join("");
  }
  function xLabels(labels, X, y, fs, w) {
    var n = labels.length, maxLen = 0;
    labels.forEach(function (l) { maxLen = Math.max(maxLen, tw(l, fs)); });
    var slot = n > 1 ? Math.abs(X(1) - X(0)) : w, ev = Math.max(1, Math.ceil((maxLen + 10) / slot)), s = "";
    for (var i = 0; i < n; i++) if ((n - 1 - i) % ev === 0)
      s += '<text x="' + X(i).toFixed(1) + '" y="' + y + '" text-anchor="middle" font-size="' + fs + '" fill="' + INK2 + '">' + esc(labels[i]) + "</text>";
    return s;
  }
  function hoverCols(labels, X, top, bot, rows) {
    var n = labels.length, gw = n > 1 ? Math.abs(X(1) - X(0)) : 60, s = "";
    for (var i = 0; i < n; i++) {
      var r = rows(i).filter(Boolean); if (!r.length) continue;
      s += '<rect x="' + (X(i) - gw / 2).toFixed(1) + '" y="' + top + '" width="' + gw.toFixed(1) + '" height="' + (bot - top) +
        '" fill="transparent" data-eqtip="' + esc("<b>" + labels[i] + "</b><br>" + r.join("<br>")) + '"/>';
    }
    return s;
  }
  function svg(w, h, body) { return '<svg viewBox="0 0 ' + w + " " + h + '" width="100%" style="' + FONT + ';display:block">' + body + "</svg>"; }
  function legend(items) {
    return '<div class="icv2-legend">' + items.map(function (it) {
      return '<span><i style="background:' + it.color + (it.dashed ? ";opacity:.5" : "") + (it.square ? ";border-radius:2px" : "") + '"></i>' + it.label + "</span>";
    }).join("") + "</div>";
  }
  function fsFor(w) { return w < 420 ? 12 : 13; }

  /* ================= desenhistas: (spec, largura) -> html ================= */
  var DRAW = {};

  // barras de uma metrica + (opcional) 2a metrica como LINHA DE ROTULOS sob o eixo (sem 2o eixo)
  DRAW.barsrow = function (s, w) {
    var fs = fsFor(w), labs = s.labels, n = labs.length, rowH = s.row ? fs + 10 : 0;
    var h = s.h || 300, pad = { l: 8, r: 8, t: 22, b: 30 + rowH }, iw = w - pad.l - pad.r, ih = h - pad.t - pad.b;
    var vals = s.values.filter(function (v) { return v != null; });
    var mx = Math.max.apply(null, vals.concat([0])), mn = Math.min.apply(null, vals.concat([0]));
    var span = (mx - mn) || 1; mx += span * 0.14; if (mn < 0) mn -= span * 0.12;
    var gw = iw / n, bw = Math.min(gw * 0.62, 64);
    var X = function (i) { return pad.l + gw * i + gw / 2; }, Y = function (v) { return pad.t + ih - (v - mn) / (mx - mn) * ih; };
    var b = '<line x1="' + pad.l + '" x2="' + (w - pad.r) + '" y1="' + Y(0).toFixed(1) + '" y2="' + Y(0).toFixed(1) + '" stroke="' + AXIS + '"/>';
    var showVal = tw(s.fmt(mx), fs - 1) < gw * 1.05;
    labs.forEach(function (l, i) {
      var v = s.values[i]; if (v == null) return;
      var y0 = Math.min(Y(v), Y(0)), bh = Math.max(Math.abs(Y(v) - Y(0)), 0.8), col = (s.colors && s.colors[i]) || s.color;
      b += '<rect x="' + (X(i) - bw / 2).toFixed(1) + '" y="' + y0.toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + bh.toFixed(1) + '" rx="3" fill="' + col + '"' + (s.est && s.est[i] ? ' opacity="0.55"' : "") + "/>";
      if (showVal || i === n - 1) b += '<text x="' + X(i).toFixed(1) + '" y="' + (v >= 0 ? Y(v) - 6 : Y(v) + fs + 3).toFixed(1) + '" text-anchor="middle" font-size="' + (fs - 1) + '" font-weight="' + (i === n - 1 ? 700 : 600) + '" fill="' + INK + '">' + s.fmt(v) + "</text>";
    });
    var xl = xLabels(labs, X, pad.t + ih + fs + 6, fs, w);
    var row = "";
    if (s.row) {
      var ry = pad.t + ih + fs + 6 + rowH;
      var showR = s.row.values.some(function (v) { return v != null; });
      if (showR) labs.forEach(function (l, i) {
        var v = s.row.values[i]; if (v == null) return;
        if (!(tw(s.row.fmt(v), fs - 1) < gw * 1.1) && i !== n - 1 && i % 2) return;
        var col = s.row.signed ? (v >= 0 ? POS : NEG) : INK2;
        row += '<text x="' + X(i).toFixed(1) + '" y="' + ry + '" text-anchor="middle" font-size="' + (fs - 1) + '" font-weight="600" fill="' + col + '">' + s.row.fmt(v) + "</text>";
      });
    }
    var hv = hoverCols(labs, X, pad.t, pad.t + ih, function (i) {
      var r = [];
      if (s.values[i] != null) r.push(s.label + ": " + s.fmt(s.values[i]));
      if (s.row && s.row.values[i] != null) r.push(s.row.label + ": " + s.row.fmt(s.row.values[i]));
      return r;
    });
    var leg = [{ label: s.label, color: s.color, square: true }];
    var note = s.row ? '<div class="icv2-rownote">Row below the axis: <b>' + s.row.label + "</b></div>" : "";
    return svg(w, h, b + xl + row + hv) + legend(leg) + note;
  };

  // linhas com rotulo direto no fim (sem colisao); x numerico ou categorico
  DRAW.lines = function (s, w) {
    var fs = fsFor(w), h = s.h || 290;
    var xsAll = []; s.lines.forEach(function (l) { l.data.forEach(function (p) { if (xsAll.indexOf(p[0]) < 0) xsAll.push(p[0]); }); });
    xsAll.sort(function (a, b) { return a - b; });
    if (!xsAll.length) return "";
    var ends = [], maxLab = 0;
    // rotulo direto: nome curto (sem o parentese) + valor; serie unica = so o valor (o titulo ja nomeia)
    var endTxt = function (l, v) {
      if (s.lines.length === 1) return s.yfmt(v);
      var nm = String(l.label).split(" (")[0];
      if (tw(nm, fs) > w * 0.3) nm = nm.slice(0, Math.max(6, Math.floor(w * 0.3 / (fs * 0.6)))) + "…";
      return nm + "  " + s.yfmt(v);
    };
    s.lines.forEach(function (l) { var lp = l.data[l.data.length - 1]; if (lp) maxLab = Math.max(maxLab, tw(endTxt(l, lp[1]), fs)); });
    var direct = s.lines.length <= 6;
    var pad = { l: 8 + tw(s.yfmt(0) + "00", fs), r: direct ? Math.min(w * 0.42, maxLab + 26) : 14, t: 12, b: 30 };
    var iw = w - pad.l - pad.r, ih = h - pad.t - pad.b;
    var all = []; s.lines.forEach(function (l) { l.data.forEach(function (p) { all.push(p[1]); }); });
    var mn = Math.min.apply(null, all), mx = Math.max.apply(null, all);
    if (s.y0) { mn = Math.min(mn, 0); mx = Math.max(mx, 0); }
    var t = niceTicks(mn, mx, 4); mn = t[0]; mx = t[t.length - 1];
    var x0 = xsAll[0], x1 = xsAll[xsAll.length - 1], rX = (x1 - x0) || 1;
    var X = function (x) { return pad.l + (x - x0) / rX * iw; }, Y = function (v) { return pad.t + ih - (v - mn) / (mx - mn) * ih; };
    pad.l = Math.max(pad.l, 16 + Math.max.apply(null, t.map(function (v) { return tw(s.yfmt(v), fs); })));
    iw = w - pad.l - pad.r;
    var b = gridY(t, Y, pad.l, pad.l + iw, s.yfmt, fs);
    s.lines.forEach(function (l) {
      var pts = l.data.map(function (p) { return X(p[0]).toFixed(1) + "," + Y(p[1]).toFixed(1); }).join(" ");
      b += '<polyline fill="none" stroke="' + l.color + '" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"' + (l.dashed ? ' stroke-dasharray="6 5"' : "") + ' points="' + pts + '"/>';
      var lp = l.data[l.data.length - 1];
      if (lp) {
        b += '<circle cx="' + X(lp[0]).toFixed(1) + '" cy="' + Y(lp[1]).toFixed(1) + '" r="5" fill="' + l.color + '" stroke="#fff" stroke-width="2"/>';
        ends.push({ y: Y(lp[1]), t: endTxt(l, lp[1]), c: l.color });
      }
    });
    if (direct) {
      ends.sort(function (a, b2) { return a.y - b2.y; });
      var gap = fs + 5;
      for (var k = 1; k < ends.length; k++) if (ends[k].y - ends[k - 1].y < gap) ends[k].y = ends[k - 1].y + gap;
      var over = ends.length ? ends[ends.length - 1].y - (pad.t + ih) : 0;
      if (over > 0) ends.forEach(function (e) { e.y -= over; });
      ends.forEach(function (e) {
        b += '<text x="' + (pad.l + iw + 12) + '" y="' + (e.y + 4.5).toFixed(1) + '" font-size="' + fs + '" font-weight="700" fill="' + INK + '">' + esc(e.t) + "</text>";
      });
    }
    var cat = xsAll.map(function (x) { return s.xlabel(x); });
    var XI = function (i) { return X(xsAll[i]); };
    b += xLabels(cat, XI, h - 9, fs, w);
    b += hoverCols(cat, XI, pad.t, pad.t + ih, function (i) {
      return s.lines.map(function (l) {
        var p = l.data.filter(function (q) { return q[0] === xsAll[i]; })[0];
        return p ? l.label + ": " + s.yfmt(p[1]) : null;
      });
    });
    return svg(w, h, b) + legend(s.lines.map(function (l) { return { label: l.label, color: l.color, dashed: l.dashed }; }));
  };

  // barras agrupadas: categorias x series (+ opcional linha de rotulos de uma 2a metrica, sem 2o eixo)
  DRAW.groups = function (s, w) {
    var fs = fsFor(w), cats = s.cats, n = cats.length, m = s.series.length, rowH = s.row ? fs + 10 : 0;
    var maxLines = 1;
    cats.forEach(function (c) { maxLines = Math.max(maxLines, wrap(c, fs, (w - 16) / n * 0.96, 3).length); });
    var h = (s.h || 300) + (maxLines - 1) * (fs + 2), pad = { l: 8, r: 8, t: 22, b: 32 + rowH + (maxLines - 1) * (fs + 2) }, iw = w - pad.l - pad.r, ih = h - pad.t - pad.b;
    var all = [0]; s.series.forEach(function (x) { x.values.forEach(function (v) { if (v != null) all.push(v); }); });
    var mx = Math.max.apply(null, all), mn = Math.min.apply(null, all), span = (mx - mn) || 1;
    mx += span * 0.16; if (mn < 0) mn -= span * 0.12;
    var gw = iw / n, inner = gw * 0.8, bw = inner / m;
    var X = function (i) { return pad.l + gw * i + gw / 2; }, Y = function (v) { return pad.t + ih - (v - mn) / (mx - mn) * ih; };
    var b = '<line x1="' + pad.l + '" x2="' + (w - pad.r) + '" y1="' + Y(0).toFixed(1) + '" y2="' + Y(0).toFixed(1) + '" stroke="' + AXIS + '"/>';
    var showVal = bw >= tw(s.fmt(mx), fs - 2) * 0.95;
    cats.forEach(function (c, i) {
      s.series.forEach(function (x, j) {
        var v = x.values[i]; if (v == null) return;
        var bx = X(i) - inner / 2 + j * bw, y0 = Math.min(Y(v), Y(0)), bh = Math.max(Math.abs(Y(v) - Y(0)), 0.8);
        var hi = s.highlight != null && s.highlight === i;
        b += '<rect x="' + (bx + 1).toFixed(1) + '" y="' + y0.toFixed(1) + '" width="' + Math.max(bw - 2, 1).toFixed(1) + '" height="' + bh.toFixed(1) + '" rx="2.5" fill="' + x.color + '"' + (s.highlight != null && !hi ? ' opacity="0.72"' : "") + "/>";
        if (showVal) b += '<text x="' + (bx + bw / 2).toFixed(1) + '" y="' + (v >= 0 ? Y(v) - 5 : Y(v) + fs + 2).toFixed(1) + '" text-anchor="middle" font-size="' + (fs - 2) + '" fill="' + INK + '">' + s.fmt(v) + "</text>";
      });
    });
    // rotulos de categoria (quebra em 2 linhas se precisar)
    cats.forEach(function (c, i) {
      var hi = s.highlight != null && s.highlight === i;
      var cl = wrap(c, fs, gw * 0.96, 3);
      b += '<text x="' + X(i).toFixed(1) + '" y="' + (pad.t + ih + fs + 5) + '" text-anchor="middle" font-size="' + fs + '" font-weight="' + (hi ? 700 : 500) + '" fill="' + (hi ? INK : INK2) + '">' + tspans(cl, X(i).toFixed(1), fs) + "</text>";
    });
    if (s.row) cats.forEach(function (c, i) {
      var v = s.row.values[i]; if (v == null) return;
      b += '<text x="' + X(i).toFixed(1) + '" y="' + (h - 6) + '" text-anchor="middle" font-size="' + (fs - 1) + '" font-weight="700" fill="' + (s.row.color || INK2) + '">' + s.row.fmt(v) + "</text>";
    });
    b += hoverCols(cats, X, pad.t, pad.t + ih, function (i) {
      var r = s.series.map(function (x) { return x.values[i] == null ? null : x.label + ": " + s.fmt(x.values[i]); });
      if (s.row && s.row.values[i] != null) r.push(s.row.label + ": " + s.row.fmt(s.row.values[i]));
      return r;
    });
    var leg = s.series.map(function (x) { return { label: x.label, color: x.color, square: true }; });
    var note = s.row ? '<div class="icv2-rownote">Row below the axis: <b>' + s.row.label + "</b></div>" : "";
    return svg(w, h, b) + (m > 1 || s.forceLegend ? legend(leg) : "") + note;
  };

  // barras horizontais (escalas muito diferentes)
  DRAW.hbars = function (s, w) {
    var fs = fsFor(w), rows = s.rows, rh = Math.max(46, fs * 3.6);
    var labW = Math.min(w * 0.44, Math.max.apply(null, rows.map(function (r) { return tw(r.label, fs); })) + 14);
    var valW = Math.max.apply(null, rows.map(function (r) { return tw(s.fmt(r.value), fs); })) + 14;
    var h = rows.length * rh + 8, iw = w - labW - valW - 6, max = Math.max.apply(null, rows.map(function (r) { return r.value; })) || 1;
    var b = "";
    rows.forEach(function (r, i) {
      var cy = 4 + i * rh + rh / 2, bh = Math.min(rh * 0.56, 26), bwid = Math.max(r.value / max * iw, 2), col = r.color || "#1E3A5F";
      var ll = wrap(r.label, fs, labW - 14, 3);
      b += '<text x="' + (labW - 10) + '" y="' + (cy + 4.5 - (ll.length - 1) * (fs + 2) / 2).toFixed(1) + '" text-anchor="end" font-size="' + fs + '" fill="' + INK + '">' + tspans(ll, labW - 10, fs) + "</text>";
      b += '<rect x="' + labW + '" y="' + (cy - bh / 2).toFixed(1) + '" width="' + bwid.toFixed(1) + '" height="' + bh.toFixed(1) + '" rx="3" fill="' + col + '" data-eqtip="' + esc(r.label + ": " + s.fmt(r.value)) + '"/>';
      b += '<text x="' + (labW + bwid + 8).toFixed(1) + '" y="' + (cy + 4.5) + '" font-size="' + fs + '" font-weight="700" fill="' + INK + '">' + s.fmt(r.value) + "</text>";
    });
    return svg(w, h, b);
  };

  // barras empilhadas (segmentos) com total em cima
  DRAW.stack = function (s, w) {
    var fs = fsFor(w), labs = s.labels, n = labs.length;
    var h = s.h || 310, pad = { l: 8, r: 8, t: 22, b: 30 }, iw = w - pad.l - pad.r, ih = h - pad.t - pad.b;
    var tot = labs.map(function (_, i) { return s.series.reduce(function (a, x) { return a + (x.values[i] || 0); }, 0); });
    var mx = Math.max.apply(null, tot) * 1.12 || 1, gw = iw / n, bw = Math.min(gw * 0.62, 64);
    var X = function (i) { return pad.l + gw * i + gw / 2; }, Y = function (v) { return pad.t + ih - v / mx * ih; };
    var b = '<line x1="' + pad.l + '" x2="' + (w - pad.r) + '" y1="' + Y(0) + '" y2="' + Y(0) + '" stroke="' + AXIS + '"/>';
    var showT = tw(s.fmt(mx), fs - 1) < gw * 1.05;
    labs.forEach(function (l, i) {
      var acc = 0;
      s.series.forEach(function (x) {
        var v = x.values[i] || 0; if (v <= 0) return;
        var y1 = Y(acc + v), y0 = Y(acc);
        b += '<rect x="' + (X(i) - bw / 2).toFixed(1) + '" y="' + y1.toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + Math.max(y0 - y1 - 1.5, 0.5).toFixed(1) + '" fill="' + x.color + '"/>';
        acc += v;
      });
      if (showT || i === n - 1) b += '<text x="' + X(i).toFixed(1) + '" y="' + (Y(tot[i]) - 6).toFixed(1) + '" text-anchor="middle" font-size="' + (fs - 1) + '" font-weight="' + (i === n - 1 ? 700 : 600) + '" fill="' + INK + '">' + s.fmt(tot[i]) + "</text>";
    });
    b += xLabels(labs, X, h - 9, fs, w);
    b += hoverCols(labs, X, pad.t, pad.t + ih, function (i) {
      return s.series.map(function (x) { return x.values[i] == null ? null : x.label + ": " + s.fmt(x.values[i]); }).concat(["<b>Total: " + s.fmt(tot[i]) + "</b>"]);
    });
    return svg(w, h, b) + legend(s.series.map(function (x) { return { label: x.label, color: x.color, square: true }; }));
  };

  // dispersao com rotulo por ponto
  DRAW.scatter = function (s, w) {
    var fs = fsFor(w), h = s.h || 340, pts = s.points;
    var pad = { l: 48, r: 24, t: 10, b: 44 }, iw = w - pad.l - pad.r, ih = h - pad.t - pad.b;
    var xs = pts.map(function (p) { return p.x; }), ys = pts.map(function (p) { return p.y; });
    var tx = niceTicks(Math.min.apply(null, xs), Math.max.apply(null, xs), 4), ty = niceTicks(Math.min(0, Math.min.apply(null, ys)), Math.max.apply(null, ys), 4);
    var X = function (v) { return pad.l + (v - tx[0]) / (tx[tx.length - 1] - tx[0]) * iw; }, Y = function (v) { return pad.t + ih - (v - ty[0]) / (ty[ty.length - 1] - ty[0]) * ih; };
    var b = gridY(ty, Y, pad.l, pad.l + iw, s.yfmt, fs);
    tx.forEach(function (v) { b += '<text x="' + X(v).toFixed(1) + '" y="' + (pad.t + ih + fs + 6) + '" text-anchor="middle" font-size="' + fs + '" fill="' + INK2 + '">' + s.xfmt(v) + "</text>"; });
    pts.forEach(function (p) {
      var r = p.hi ? 8 : 6, col = p.color || (p.hi ? "#1E3A5F" : "#9aa4b2"), lx = X(p.x), ly = Y(p.y);
      var right = lx + r + 6 + tw(p.label, fs) < w - 4;
      b += '<circle cx="' + lx.toFixed(1) + '" cy="' + ly.toFixed(1) + '" r="' + r + '" fill="' + col + '" stroke="#fff" stroke-width="2" data-eqtip="' + esc(p.label + " · " + s.xlab + ": " + s.xfmt(p.x) + " · " + s.ylab + ": " + s.yfmt(p.y)) + '"/>' +
        '<text x="' + (right ? lx + r + 5 : lx - r - 5).toFixed(1) + '" y="' + (ly + 4.5).toFixed(1) + '" text-anchor="' + (right ? "start" : "end") + '" font-size="' + fs + '" font-weight="' + (p.hi ? 700 : 500) + '" fill="' + INK + '">' + esc(p.label) + "</text>";
    });
    b += '<text x="' + (pad.l + iw / 2) + '" y="' + (h - 4) + '" text-anchor="middle" font-size="' + fs + '" fill="' + INK2 + '">' + esc(s.xlab) + "</text>";
    // titulo do eixo Y na horizontal, acima do grafico (vertical cortava rotulos longos)
    return '<div class="icv2-ylab">↑ ' + esc(s.ylab) + "</div>" + svg(w, h, b);
  };

  // cascata de caixa
  DRAW.waterfall = function (s, w) {
    var fs = fsFor(w), st = s.steps, n = st.length, h = s.h || 320, pad = { l: 8, r: 8, t: 24, b: 50 }, iw = w - pad.l - pad.r, ih = h - pad.t - pad.b;
    var mx = Math.max.apply(null, st.map(function (x) { return Math.max(Math.abs(x.lo), Math.abs(x.hi)); })) * 1.1 || 1;
    var gw = iw / n, bw = Math.min(gw * 0.62, 70), X = function (i) { return pad.l + gw * i + gw / 2; }, Y = function (v) { return pad.t + ih - v / mx * ih; };
    var b = '<line x1="' + pad.l + '" x2="' + (w - pad.r) + '" y1="' + Y(0) + '" y2="' + Y(0) + '" stroke="' + AXIS + '"/>';
    st.forEach(function (x, i) {
      var y0 = Y(x.lo), y1 = Y(x.hi), col = x.kind === "total" ? "#1B3454" : (x.value >= 0 ? POS : NEG);
      var disp = x.kind === "total" ? "$" + x.hi.toFixed(1) + "B" : (x.value >= 0 ? "+" : "−") + "$" + Math.abs(x.value).toFixed(1) + "B";
      b += '<rect x="' + (X(i) - bw / 2).toFixed(1) + '" y="' + Math.min(y0, y1).toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + Math.max(1, Math.abs(y1 - y0)).toFixed(1) + '" rx="3" fill="' + col + '" data-eqtip="' + esc(x.label + ": " + disp) + '"/>';
      b += '<text x="' + X(i).toFixed(1) + '" y="' + (Math.min(y0, y1) - 6).toFixed(1) + '" text-anchor="middle" font-size="' + (fs - 1) + '" font-weight="700" fill="' + INK + '">' + disp + "</text>";
      var ws = String(x.label).split(" "), half = Math.ceil(ws.length / 2), l1 = tw(x.label, fs - 1) > gw ? ws.slice(0, half).join(" ") : x.label, l2 = tw(x.label, fs - 1) > gw ? ws.slice(half).join(" ") : "";
      b += '<text x="' + X(i).toFixed(1) + '" y="' + (pad.t + ih + fs + 6) + '" text-anchor="middle" font-size="' + (fs - 1) + '" fill="' + INK2 + '">' + esc(l1) + (l2 ? '<tspan x="' + X(i).toFixed(1) + '" dy="' + fs + '">' + esc(l2) + "</tspan>" : "") + "</text>";
    });
    return svg(w, h, b);
  };

  /* ================= API ================= */
  window.ICV2 = {
    slot: function (kind, spec) {
      var i = store.push({ kind: kind, spec: spec }) - 1;
      return '<div class="icv2" data-icv2="' + i + '"></div>';
    },
    draw: function (el) {
      var k = +el.getAttribute("data-icv2"), it = store[k], w = Math.round(el.clientWidth);
      if (!it || !w || Math.abs(w - (+el.getAttribute("data-w") || 0)) < 3) return;
      try { el.innerHTML = DRAW[it.kind](it.spec, w); el.setAttribute("data-w", w); }
      catch (e) { if (window.console) console.error("ICV2 draw failed", it.kind, e); }
    },
    drawAll: function () {
      var els = document.querySelectorAll(".icv2");
      if (typeof ResizeObserver !== "undefined") {
        if (!ro) ro = new ResizeObserver(function (ents) { ents.forEach(function (en) { window.ICV2.draw(en.target); }); });
        els.forEach(function (el) { if (!el._icv2obs) { ro.observe(el); el._icv2obs = 1; } });
      }
      els.forEach(function (el) { window.ICV2.draw(el); });
    },
    fmt: {
      money: function (cur, unit) {
        return function (v) {
          var a = Math.abs(v), sg = v < 0 ? "-" : "";
          if ((unit || "B") === "B" && a >= 1000) return sg + cur + (a / 1000).toFixed(1).replace(/\.0$/, "") + "T";
          return sg + cur + (a < 10 ? a.toFixed(1) : Math.round(a).toLocaleString("en-US")) + (unit || "B");
        };
      },
      pct: function (v) { return (Math.abs(v) < 10 && v % 1 ? v.toFixed(1) : Math.round(v)) + "%"; },
      spct: function (v) { return (v > 0 ? "+" : "") + Math.round(v) + "%"; }
    }
  };
  // slots que entram depois (troca de aba, lazy) e o resize da janela
  if (typeof MutationObserver !== "undefined") {
    var mo = new MutationObserver(function () { if (document.querySelector(".icv2:not([data-w])")) requestAnimationFrame(window.ICV2.drawAll); });
    document.addEventListener("DOMContentLoaded", function () { mo.observe(document.body, { childList: true, subtree: true }); });
  }
})();
