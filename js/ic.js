/* Project Equity — renderer do Investment Case (deep-dive de 10 tópicos + nav lateral). */
(function () {
  "use strict";
  var IC = window.EQ_IC || {};

  function fBig(v) {
    if (v == null) return "—";
    if (v >= 1e12) return "$" + (v / 1e12).toFixed(2) + "T";
    if (v >= 1e9) return "$" + (v / 1e9).toFixed(0) + "B";
    return "$" + (v / 1e6).toFixed(0) + "M";
  }
  function px(v) { return v == null ? "—" : "$" + v.toFixed(2); }
  function yearPlus1(label) {
    var m = String(label).match(/([A-Za-z]+)\s+(\d{4})/);
    return m ? m[1] + " " + (parseInt(m[2], 10) + 1) : label;
  }

  window.renderIC = function (ticker) {
    // v2 (estrutura da referência, Plotly): se o ticker tem EQ_IC2, renderiza via ic2.js.
    // Devolve só o shell; o conteúdo é montado por renderInvestmentCase() em setupIC.
    if (window.EQ_IC2 && window.EQ_IC2[ticker]) {
      window.__ic2Ticker = ticker;
      return '<div id="ic-container"></div>';
    }
    window.__ic2Ticker = null;
    var d = IC[ticker];
    if (!d) return null;
    var h = d.header || {};
    // preco/mkt cap LIVE do Home (EOD diario); EV recalculado = mkt cap live + net debt do build
    var _lv = window.liveMkt && window.liveMkt(ticker);
    var hpx = _lv ? _lv.price : h.price;
    var hmc = _lv ? _lv.mktcap : h.mktcap;
    var hev = (_lv && h.ev != null && h.mktcap) ? (_lv.mktcap + (h.ev - h.mktcap)) : h.ev;

    // nav
    var nav = '<aside class="ic-nav"><div class="ic-nav-label">NAVIGATION</div>' +
      '<button class="ic-nav-item active" data-t="exec" onclick="icGo(\'exec\')">Executive Summary</button>' +
      d.sections.map(function (s) {
        return '<button class="ic-nav-item" data-t="' + s.id + '" onclick="icGo(\'' + s.id + '\')">' + s.num + ". " + s.title + "</button>";
      }).join("") + "</aside>";

    // banner
    var banner = '<div class="ic-banner"><h2>' + d.name + " (" + ticker + ") | " + d.as_of + "</h2>" +
      (d.one_liner_html ? '<div class="ic-thesis"><b>Thesis:</b> ' + stripP(d.one_liner_html) + "</div>" : "") + "</div>";

    // exec summary
    var statbox = '<div class="ic-statbox"><b>' + d.name + " (" + ticker + ")</b> · " + d.as_of +
      "  |  Price <b>" + px(hpx) + "</b>  |  Mkt Cap <b>" + fBig(hmc) + "</b>  |  EV <b>" + fBig(hev) + "</b></div>";
    var execTag = d.exec_is_synth ? '<span class="ic-synth-tag">GROUNDED SYNTHESIS</span>' : "";
    var mgmt = d.management_html ? '<div class="ic-mgmt"><b>Management:</b> ' + stripP(d.management_html) + "</div>" : "";

    var scen = "";
    if (d.scenarios && d.scenarios.length) {
      scen = '<div class="ic-sub">Scenarios (' + yearPlus1(d.as_of) + ') <span class="ic-synth-tag">synthesis</span></div>' +
        '<div class="table-wrap"><table class="scen-tbl"><thead><tr><th>Scenario</th><th>What needs to happen</th></tr></thead><tbody>' +
        d.scenarios.map(function (x) {
          return '<tr><td class="scen scen-' + x.name.toLowerCase() + '">' + x.name + "</td><td>" + x.what + "</td></tr>";
        }).join("") + "</tbody></table></div>";
    }

    var execSec = '<div id="ic-sec-exec" class="ic-sec"><div class="ic-sec-bar">Executive Summary</div>' +
      statbox + execTag + d.exec_summary_html + mgmt + scen + "</div>";

    // 10 sections (componentes visuais + html da wiki)
    var secs = d.sections.map(function (s) {
      var comps = (s.components || []).map(renderComp).join("");
      return '<div id="ic-sec-' + s.id + '" class="ic-sec"><div class="ic-sec-bar">' + s.num + ". " + s.title + "</div>" + comps + s.html + "</div>";
    }).join("");

    return '<div class="ic-wrap">' + nav + '<div class="ic-content">' + banner + execSec + secs + icSources(d) + "</div></div>";
  };

  // rodape consolidado de fontes (estilo da referencia) — agrega as fontes de TAM/share + oficiais
  function icSources(d) {
    var firms = {};
    (d.sections || []).forEach(function (s) {
      (s.components || []).forEach(function (c) {
        if ((c.type === "tam" || c.type === "sharetrend") && c.source) {
          var m = c.source.match(/\(([^)]+)\)/);
          if (m) m[1].split(/[\/,+]/).forEach(function (f) {
            f = f.trim();
            if (f && !/an[aá]lise|estimativa|pr[oó]pria|analistas/i.test(f)) firms[f] = 1;
          });
        }
      });
    });
    var hasShare = (d.sections || []).some(function (s) {
      return (s.components || []).some(function (c) { return c.type === "shareholders"; });
    });
    var parts = [
      "<b>SEC EDGAR</b> — 10-K / 10-Q / 8-K (financials oficiais)",
      "<b>Bloomberg</b> — price, EV, BEst consensus",
    ];
    var fl = Object.keys(firms);
    if (fl.length) parts.push("<b>" + fl.join(", ") + "</b> — sizing de TAM e market-share");
    parts.push("earnings calls / press releases (catalysts, guidance)");
    if (hasShare) parts.push("SEC 13F + proxy statement (acionistas)");
    return '<div class="ic-sources"><div class="ic-sources-t">Sources</div>' +
      parts.join(" · ") +
      '.<div class="ic-src-note">⚠️ TAM and market-share are <b>directional estimates</b> (industry sizing + own analysis), not official figures. The financials (revenue, margin, EPS, FCF) are 100% official from SEC EDGAR.</div></div>';
  }

  window.icGo = function (id) {
    var elc = document.getElementById("ic-sec-" + id);
    if (elc) elc.scrollIntoView({ behavior: "smooth", block: "start" });
    setActive(id);
  };

  function setActive(id) {
    document.querySelectorAll(".ic-nav-item").forEach(function (b) {
      b.classList.toggle("active", b.getAttribute("data-t") === id);
    });
  }

  // scroll-spy: destaca a seção visível
  window.setupIC = function () {
    // v2: monta o IC completo (Plotly + placeholders) dentro do shell #ic-container
    if (window.__ic2Ticker && window.renderInvestmentCase) {
      window.renderInvestmentCase(window.__ic2Ticker);
      return;
    }
    var secs = Array.prototype.slice.call(document.querySelectorAll(".ic-sec"));
    if (!secs.length) return;
    function onScroll() {
      var y = window.scrollY + 130, cur = secs[0].id;
      secs.forEach(function (s) { if (s.offsetTop <= y) cur = s.id; });
      setActive(cur.replace("ic-sec-", ""));
    }
    window.removeEventListener("scroll", window._icSpy || function () {});
    window._icSpy = onScroll;
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  };

  function stripP(html) { return html.replace(/^<p>/, "").replace(/<\/p>\s*$/, ""); }

  /* ---------- componentes visuais ---------- */
  function renderComp(c) {
    try {
    if (c.type === "timeline") return timelineComp(c);
    if (c.type === "donut") return donutComp(c);
    if (c.type === "segtable") return segTableComp(c);
    if (c.type === "segtrend") return segTrendComp(c);
    if (c.type === "ic_bars") return icBarsComp(c);
    if (c.type === "roic_roe") return roicRoeComp(c);
    if (c.type === "ic_history") return icHistoryComp(c);
    if (c.type === "valuation") return valuationComp(c);
    if (c.type === "tam") return tamComp(c);
    if (c.type === "sharetrend") return shareTrendComp(c);
    if (c.type === "shareholders") return shareholdersComp(c);
    if (c.type === "peers") return peersComp(c);
    if (c.type === "cashwf") return cashwfComp(c);
    if (c.type === "segecon") return segEconComp(c);
    if (c.type === "compmatrix") return compMatrixComp(c);
    if (c.type === "metricbars") return metricBarsComp(c);
    if (c.type === "finlines") return finLinesComp(c);
    if (c.type === "scatter") return scatterComp(c);
    if (c.type === "barsline") return barsLineComp(c);
    if (c.type === "ctable") return cTableComp(c);
    if (c.type === "mgmttable") return mgmtTableComp(c);
    if (c.type === "pnltable") return pnlTableComp(c);
    if (c.type === "flywheel") return flywheelComp(c);
    if (c.type === "prose") return proseComp(c);
    if (c.type === "capstack") return capStackComp(c);
    if (c.type === "hbar") return hBarComp(c);
    if (c.type === "groupbars") return groupBarsComp(c);
    return "";
    } catch (e) {
      if (window.console) console.error("renderComp failed:", c && c.type, e);
      return '<div class="ic-fin-note" style="color:#b91c1c">⚠ component &quot;' + (c && c.type) + '&quot; failed to render</div>';
    }
  }

  // barras horizontais (escalas muito diferentes) — ex.: TAM aninhado (mercado global > sub-segmento > receita da empresa)
  function hBarComp(c) {
    var rows = c.rows || [];
    if (!rows.length) return "";
    var max = Math.max.apply(null, rows.map(function (r) { return r.value; })) || 1;
    var w = 900, padL = 300, padR = 86, top = 6, rh = 52;
    var ih = rows.length * rh, h = top + ih + 26, iw = w - padL - padR;
    var X = function (v) { return padL + (v / max) * iw; }, cur = c.cur || "$";
    var fmt = function (v) { return v >= 1000 ? cur + (v / 1000).toFixed(1).replace(/\.0$/, "") + "T" : cur + (v < 10 ? v.toFixed(1) : Math.round(v)) + "B"; };
    var bars = "";
    rows.forEach(function (r, i) {
      var cy = top + i * rh + rh / 2, bh = rh * 0.5, by = cy - bh / 2, col = r.color || "#1E3A5F";
      bars += '<text x="' + (padL - 10) + '" y="' + (cy + 4) + '" text-anchor="end" font-size="12" fill="#1f2937">' + r.label + "</text>";
      bars += '<rect x="' + padL + '" y="' + by.toFixed(1) + '" width="' + Math.max(X(r.value) - padL, 1).toFixed(1) + '" height="' + bh.toFixed(1) + '" rx="3" fill="' + col + '"/>';
      bars += '<text x="' + (X(r.value) + 6).toFixed(1) + '" y="' + (cy + 4) + '" font-size="12" font-weight="700" fill="' + col + '">' + fmt(r.value) + "</text>";
    });
    var ny = top + ih, ax = '<line x1="' + padL + '" x2="' + (w - padR) + '" y1="' + ny + '" y2="' + ny + '" stroke="#e5e7eb"/>';
    for (var k = 0; k <= 5; k++) { var tv = max * k / 5; ax += '<text x="' + X(tv).toFixed(1) + '" y="' + (ny + 16) + '" text-anchor="middle" font-size="9" fill="#94a3b8">' + Math.round(tv) + "</text>"; }
    return '<div class="ic-card"><div class="ic-comp-title">' + c.title + '</div><svg viewBox="0 0 ' + w + " " + h + '" width="100%">' + bars + ax + "</svg>" + srcNote(c) + "</div>";
  }

  // barras agrupadas por categoria (peers) + dots opcionais em eixo secundario — ex.: receita+margem, ou crescimento 5Y/2Y/latest
  function groupBarsComp(c) {
    var cats = c.cats || [], series = c.series || [], dots = c.dots, pct = c.pct;
    if (!cats.length || !series.length) return "";
    var w = 560, h = 272, pad = { l: 36, r: dots ? 34 : 12, t: 28, b: 42 }, iw = w - pad.l - pad.r, ih = h - pad.t - pad.b;
    var all = []; series.forEach(function (s) { s.values.forEach(function (v) { if (v != null) all.push(v); }); });
    var pmax = Math.max.apply(null, all) * 1.14, pmin = Math.min(0, Math.min.apply(null, all)); if (pmax === pmin) pmax = pmin + 1;
    var Y = function (v) { return pad.t + ih - (v - pmin) / (pmax - pmin) * ih; };
    var n = cats.length, gw = iw / n, ns = series.length, bw = gw * 0.74 / ns;
    var pf = pct ? function (v) { return (Math.round(v * 10) / 10) + "%"; } : function (v) { return "" + v; };
    var svg = "";
    if (pmin < 0) svg += '<line x1="' + pad.l + '" x2="' + (w - pad.r) + '" y1="' + Y(0).toFixed(1) + '" y2="' + Y(0).toFixed(1) + '" stroke="#cbd5e1" stroke-dasharray="3 3"/>';
    cats.forEach(function (cat, ci) {
      var gx = pad.l + ci * gw + gw * 0.13;
      series.forEach(function (s, si) {
        var v = s.values[ci]; if (v == null) return;
        var x = gx + si * bw, y0 = Y(Math.max(v, 0)), bh = Math.abs(Y(v) - Y(0));
        svg += '<rect x="' + x.toFixed(1) + '" y="' + y0.toFixed(1) + '" width="' + (bw * 0.88).toFixed(1) + '" height="' + Math.max(bh, 0.5).toFixed(1) + '" fill="' + s.color + '" data-eqtip="' + cat + " · " + s.label + ": " + pf(v) + '"/>';
        svg += '<text x="' + (x + bw * 0.44).toFixed(1) + '" y="' + (Y(v) + (v >= 0 ? -2.5 : 8)).toFixed(1) + '" text-anchor="middle" font-size="7.3" fill="#475569">' + pf(v) + "</text>";
      });
      svg += '<text x="' + (pad.l + ci * gw + gw / 2).toFixed(1) + '" y="' + (h - 26) + '" text-anchor="middle" font-size="8.6" fill="#334155">' + cat + "</text>";
    });
    if (dots) {
      var dv = dots.values.filter(function (v) { return v != null; });
      var dmax = Math.max.apply(null, dv) * 1.12, dmin = Math.min(0, Math.min.apply(null, dv)); if (dmax === dmin) dmax = dmin + 1;
      var Yd = function (v) { return pad.t + ih - (v - dmin) / (dmax - dmin) * ih; };
      cats.forEach(function (cat, ci) {
        var v = dots.values[ci]; if (v == null) return;
        var cx = pad.l + ci * gw + gw / 2, cyy = Yd(v);
        svg += '<circle cx="' + cx.toFixed(1) + '" cy="' + cyy.toFixed(1) + '" r="4" fill="' + (dots.color || "#dc2626") + '" data-eqtip="' + cat + " · " + dots.label + ": " + (Math.round(v * 10) / 10) + '%"/>';
        svg += '<text x="' + cx.toFixed(1) + '" y="' + (cyy - 7).toFixed(1) + '" text-anchor="middle" font-size="8" font-weight="700" fill="' + (dots.color || "#dc2626") + '">' + Math.round(v) + "%</text>";
      });
    }
    var leg = series.map(function (s) { return '<span class="ml-leg"><span class="ml-sw" style="background:' + s.color + '"></span>' + s.label + "</span>"; }).join("");
    if (dots) leg += '<span class="ml-leg"><span class="ml-sw" style="background:' + (dots.color || "#dc2626") + ';border-radius:50%"></span>' + dots.label + "</span>";
    return '<div class="ic-card"><div class="ic-comp-title">' + c.title + '</div><svg viewBox="0 0 ' + w + " " + h + '" width="100%">' + svg + "</svg><div class=\"ml-legend\">" + leg + "</div>" + srcNote(c) + "</div>";
  }

  // bloco narrativo (ex.: Unit economics — abre o Business Model). html vem do md_to_html no build.
  function proseComp(c) {
    return '<div class="ic-card ic-prose-card">' + (c.title ? '<div class="ic-comp-title">' + c.title + "</div>" : "") +
      '<div class="ic-prose-body">' + (c.html || c.md || "") + "</div>" + srcNote(c) + "</div>";
  }

  // composição do capital investido: barra empilhada (itens positivos) + legenda com $/%/descrição (ex.: NFLX content = 74%)
  function capStackComp(c) {
    var items = c.items || [], cur = c.cur || "$";
    if (!items.length) return "";
    var posSum = 0; items.forEach(function (it) { if (it.pct > 0) posSum += it.pct; });
    var seg = items.filter(function (it) { return it.pct > 0; }).map(function (it) {
      var w = posSum ? it.pct / posSum * 100 : 0;
      return '<div class="cap-seg" style="width:' + w.toFixed(2) + '%;background:' + it.color + '" data-eqtip="' + it.label + ": " + cur + it.value.toFixed(1) + "B (" + it.pct + '%)">' + (w > 9 ? it.pct + "%" : "") + "</div>";
    }).join("");
    var rows = items.map(function (it) {
      return '<tr><td class="cap-lbl"><span class="cap-sw" style="background:' + it.color + '"></span>' + it.label + "</td>" +
        '<td class="cap-desc">' + (it.desc || "") + "</td>" +
        '<td class="cap-val">' + (it.value < 0 ? "-" + cur + Math.abs(it.value).toFixed(1) : cur + it.value.toFixed(1)) + "B</td>" +
        '<td class="cap-pct ' + (it.pct < 0 ? "cap-neg" : "") + '">' + it.pct + "%</td></tr>";
    }).join("");
    var ttl = c.total != null ? " &mdash; total " + cur + c.total.toFixed(1) + "B" : "";
    return '<div class="ic-card"><div class="ic-comp-title">' + c.title + ttl + "</div>" +
      '<div class="cap-bar">' + seg + "</div>" +
      '<table class="cap-tbl">' + rows + "</table>" + srcNote(c) + "</div>";
  }

  // flywheel circular: N nós coloridos em círculo + setas de rotação + rótulo central (o moat auto-reforçante)
  function flywheelComp(c) {
    var nodes = c.nodes || [], n = nodes.length;
    if (!n) return "";
    function esc(s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
    var w = 900, h = 580, cx = 450, cy = 290, R = 196, nr = 70;
    var ang = function (i) { return (i * 360 / n - 90) * Math.PI / 180; };
    var pos = nodes.map(function (nd, i) { var a = ang(i); return { x: cx + R * Math.cos(a), y: cy + R * Math.sin(a) }; });
    var arcs = "";
    var padDeg = (nr + 16) / R * 180 / Math.PI;   // folga angular p/ a seta começar/terminar fora do nó
    for (var i = 0; i < n; i++) {
      var s = (i * 360 / n + padDeg - 90) * Math.PI / 180, e = ((i + 1) * 360 / n - padDeg - 90) * Math.PI / 180;
      var sx = cx + R * Math.cos(s), sy = cy + R * Math.sin(s), ex = cx + R * Math.cos(e), ey = cy + R * Math.sin(e);
      arcs += '<path d="M' + sx.toFixed(1) + ',' + sy.toFixed(1) + ' A' + R + ',' + R + ' 0 0 1 ' + ex.toFixed(1) + ',' + ey.toFixed(1) + '" fill="none" stroke="#cbd5e1" stroke-width="2.5" marker-end="url(#fw-arrow)"/>';
    }
    var circles = pos.map(function (p, i) {
      var nd = nodes[i], col = nd.color || "#1E3A5F";
      var subT = String(nd.sub || "").split("\n").map(function (ln, k) {
        return '<tspan x="' + p.x.toFixed(1) + '" dy="' + (k === 0 ? 12 : 10) + '">' + esc(ln) + "</tspan>";
      }).join("");
      return '<circle cx="' + p.x.toFixed(1) + '" cy="' + p.y.toFixed(1) + '" r="' + nr + '" fill="' + col + '"/>' +
        '<text x="' + p.x.toFixed(1) + '" y="' + (p.y - 13).toFixed(1) + '" text-anchor="middle" font-size="12" font-weight="700" fill="#fff">' + esc(nd.label) + "</text>" +
        '<text x="' + p.x.toFixed(1) + '" y="' + (p.y - 1).toFixed(1) + '" text-anchor="middle" font-size="8.2" fill="#eef2f7">' + subT + "</text>";
    }).join("");
    var ctr = (c.center || {});
    var center = '<text x="' + cx + '" y="' + (cy - 5) + '" text-anchor="middle" font-size="19" font-weight="800" fill="#1E3A5F" letter-spacing="1.5">' + esc(ctr.label || "FLYWHEEL") + "</text>" +
      '<text x="' + cx + '" y="' + (cy + 15) + '" text-anchor="middle" font-size="10.5" fill="#64748b">' + esc(ctr.sub || "") + "</text>";
    var defs = '<defs><marker id="fw-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7.5" markerHeight="7.5" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="#94a3b8"/></marker></defs>';
    var svg = '<svg viewBox="0 0 ' + w + ' ' + h + '" width="100%">' + defs + arcs + circles + center + "</svg>";
    return '<div class="ic-card"><div class="ic-comp-title">' + c.title + "</div>" + svg + srcNote(c) + "</div>";
  }

  // tabela de P&L / revenue-mix linha-a-linha: Line item | valor | % | "what it is" (subtotais em negrito)
  function pnlTableComp(c) {
    var cols = c.cols || ["Line item", "FY2025", "% of revenue", "What it is"];
    var hd = "<tr><th>" + cols[0] + '</th><th class="num">' + cols[1] + '</th><th class="num">' + cols[2] + "</th><th>" + cols[3] + "</th></tr>";
    var rows = (c.rows || []).map(function (r) {
      return "<tr" + (r.bold ? ' class="pnl-bold"' : "") + "><td>" + r.label +
        '</td><td class="num">' + (r.value == null ? "" : r.value) +
        '</td><td class="num">' + (r.pct == null ? "" : r.pct) +
        '</td><td class="pnl-what">' + (r.what || "") + "</td></tr>";
    }).join("");
    return '<div class="ic-card"><div class="ic-comp-title">' + (c.title || "") + "</div>" +
      '<div class="table-wrap"><table class="mg-tbl pnl-tbl"><thead>' + hd + "</thead><tbody>" + rows + "</tbody></table></div>" + srcNote(c) + "</div>";
  }

  // barras ($B, eixo esq) + linha (%, eixo dir) — ex.: Revenue + YoY%
  function barsLineComp(c) {
    var years = c.years, bars = c.bars, line = c.line, cur = c.cur || "$";
    var w = 540, h = 250, pad = { l: 40, r: (line && line.values ? 40 : 14), t: 18, b: 30 }, iw = w - pad.l - pad.r, ih = h - pad.t - pad.b;
    var bvals = bars.values.filter(function (v) { return v != null; });
    var maxB = Math.max.apply(null, bvals) * 1.18 || 1, minB = Math.min(0, Math.min.apply(null, bvals));
    var rB = (maxB - minB) || 1, bw = iw / years.length;
    var Yb = function (v) { return pad.t + ih - (v - minB) / rB * ih; };
    // rótulo de x: ano numérico -> "FYxx"; senão usa o rótulo cru (peers, trimestres, "FY2026E")
    var xlab = function (yr) { var s = String(yr); return /^(19|20)\d{2}$/.test(s) ? "FY" + s.slice(2) : s; };
    // formato da barra: "num" = número puro (contagem/score); default = $XB
    var bfmt = bars.fmt === "num" ? function (v) { return String(Math.abs(v) < 10 ? v.toFixed(1) : Math.round(v)); }
      : function (v) { return cur + (Math.abs(v) < 10 ? v.toFixed(1) : v.toFixed(0)) + "B"; };
    // escala da linha (opcional) — computada antes p/ o eixo Y direito
    var lfmt, minL, maxL, rL, Yl;
    if (line && line.values) {
      lfmt = line.fmt === "x" ? function (v) { return v.toFixed(1) + "x"; }
        : line.fmt === "M" ? function (v) { return Math.round(v) + "M"; }
        : line.fmt === "B" ? function (v) { return v.toFixed(1) + "B"; }
        : line.fmt === "k" ? function (v) { return "$" + Math.round(v) + "k"; }
        : line.fmt === "GWh" ? function (v) { return Math.round(v) + " GWh"; }
        : function (v) { return Math.round(v) + "%"; };
      var lvals = line.values.filter(function (v) { return v != null; });
      maxL = Math.max.apply(null, lvals); minL = Math.min(0, Math.min.apply(null, lvals)); rL = (maxL - minL) || 1;
      Yl = function (v) { return pad.t + ih - (v - minL) / rL * ih; };
    }
    // gridlines + eixo Y esquerdo (barras, $/num) + eixo Y direito (linha, %) no mesmo nível
    var bstep = niceNum((maxB - minB) / 4 || 1, true), grid = "";
    for (var gt = Math.ceil(minB / bstep) * bstep; gt <= maxB + bstep * 1e-6; gt += bstep) {
      var gy = Yb(gt);
      grid += '<line x1="' + pad.l + '" x2="' + (w - pad.r) + '" y1="' + gy.toFixed(1) + '" y2="' + gy.toFixed(1) + '" stroke="' + (Math.abs(gt) < bstep * 1e-6 ? "#cbd5e1" : "#eef1f4") + '"/>' +
        '<text x="' + (pad.l - 4) + '" y="' + (gy + 3).toFixed(1) + '" text-anchor="end" font-size="8" fill="#94a3b8">' + bfmt(gt) + "</text>";
      if (line && line.values) {
        var rv = minL + (pad.t + ih - gy) / ih * rL;
        grid += '<text x="' + (w - pad.r + 4) + '" y="' + (gy + 3).toFixed(1) + '" text-anchor="start" font-size="8" fill="' + line.color + '">' + lfmt(rv) + "</text>";
      }
    }
    var svg = "";
    years.forEach(function (yr, i) {
      var v = bars.values[i]; if (v == null) return;
      var x = pad.l + i * bw + bw * 0.26, bwid = bw * 0.48, y0 = Yb(Math.max(v, 0)), bh = Math.abs(Yb(v) - Yb(0));
      svg += '<rect class="sb-seg" x="' + x.toFixed(1) + '" y="' + y0.toFixed(1) + '" width="' + bwid.toFixed(1) + '" height="' + bh.toFixed(1) + '" fill="' + bars.color + '" data-eqtip="' + xlab(yr) + " · " + bars.label + ": " + bfmt(v) + '"/>';
      svg += '<text x="' + (x + bwid / 2).toFixed(1) + '" y="' + (Yb(v) - 3).toFixed(1) + '" text-anchor="middle" font-size="8" fill="#64748b">' + bfmt(v) + "</text>";
      svg += '<text x="' + (pad.l + i * bw + bw / 2).toFixed(1) + '" y="' + (h - 9) + '" text-anchor="middle" font-size="9" fill="#94a3b8">' + xlab(yr) + "</text>";
    });
    // linha secundária é OPCIONAL — barsline pode ser só de barras
    var poly = "", dots = "";
    var legend = '<span class="ml-leg"><span class="ml-sw" style="background:' + bars.color + '"></span>' + bars.label + "</span>";
    if (line && line.values) {
      var pts = [];
      years.forEach(function (yr, i) {
        var v = line.values[i]; if (v == null) return;
        var x = pad.l + i * bw + bw / 2; pts.push(x.toFixed(1) + "," + Yl(v).toFixed(1));
        dots += '<circle class="ml-dot" cx="' + x.toFixed(1) + '" cy="' + Yl(v).toFixed(1) + '" r="3" fill="' + line.color + '" data-eqtip="' + xlab(yr) + " · " + line.label + ": " + lfmt(v) + '"/>';
      });
      poly = pts.length ? '<polyline fill="none" stroke="' + line.color + '" stroke-width="1.8" points="' + pts.join(" ") + '"/>' : "";
      var lastI = -1; for (var li = line.values.length - 1; li >= 0; li--) { if (line.values[li] != null) { lastI = li; break; } }
      if (lastI >= 0) dots += '<text x="' + (pad.l + lastI * bw + bw / 2 + 4).toFixed(1) + '" y="' + (Yl(line.values[lastI]) - 4).toFixed(1) + '" font-size="8.5" font-weight="700" fill="' + line.color + '">' + lfmt(line.values[lastI]) + "</text>";
      legend += '<span class="ml-leg"><span class="ml-sw" style="background:' + line.color + '"></span>' + line.label + "</span>";
    }
    return '<div class="ic-card"><div class="ic-comp-title">' + c.title + '</div><svg viewBox="0 0 ' + w + " " + h + '" width="100%">' + grid + svg + poly + dots + "</svg><div class=\"ml-legend\">" + legend + "</div>" + srcNote(c) + "</div>";
  }

  // tabela do time executivo — Name / Position / Joined / Background
  function mgmtTableComp(c) {
    var hd = "<tr><th>Name</th><th>Position</th><th>Joined</th><th>Background</th></tr>";
    var rows = (c.rows || []).map(function (r) {
      return '<tr><td class="mg-name">' + r.name + "</td><td>" + (r.position || "") +
        '</td><td class="num">' + (r.joined == null ? "—" : r.joined) + '</td><td class="mg-bg">' + (r.background || "") + "</td></tr>";
    }).join("");
    return '<div class="ic-card"><div class="ic-comp-title">' + (c.title || "Management team") + "</div>" +
      '<div class="table-wrap"><table class="mg-tbl"><thead>' + hd + "</thead><tbody>" + rows + "</tbody></table></div>" + srcNote(c) + "</div>";
  }

  // tabela de cash sources & uses (Damodaran) — colunas por ano + Total/Avg, verde/vermelho, subtotais
  function cTableComp(c) {
    var years = c.years;
    var nf = function (v) { if (v == null || v === "") return ""; return (v < 0 ? "−" : "") + Math.abs(v).toFixed(1); };
    var cls = function (v) { return v == null || v === "" ? "" : (v > 0 ? "ct-pos" : (v < 0 ? "ct-neg" : "")); };
    var span = years.length + (c.totals ? 3 : 1);
    var head = "<tr><th>" + (c.row_label || "US$B") + "</th>" + years.map(function (y) { return '<th class="num">' + y + "</th>"; }).join("") +
      (c.totals ? '<th class="num ct-tot">Total</th><th class="num ct-tot">Avg</th>' : "") + "</tr>";
    var body = "";
    c.groups.forEach(function (g) {
      if (g.header) body += '<tr class="ct-sec"><td colspan="' + span + '">' + g.header + "</td></tr>";
      g.rows.forEach(function (r) {
        var tot = r.values.reduce(function (a, v) { return a + (v || 0); }, 0);
        var avg = tot / r.values.length;
        body += "<tr" + (r.bold ? ' class="ct-bold"' : "") + "><td>" + r.label + "</td>" +
          r.values.map(function (v) { return '<td class="num ' + cls(v) + '">' + nf(v) + "</td>"; }).join("") +
          (c.totals ? '<td class="num ct-tot">' + nf(Math.round(tot * 10) / 10) + '</td><td class="num ct-tot">' + nf(Math.round(avg * 10) / 10) + "</td>" : "") + "</tr>";
      });
    });
    return '<div class="ic-card"><div class="ic-comp-title">' + c.title + '</div><div class="table-wrap"><table class="peer-tbl ct-tbl"><thead>' + head + "</thead><tbody>" + body + "</tbody></table></div>" + srcNote(c) + "</div>";
  }

  // historico financeiro: multi-linha de metricas em $B ao longo dos anos (ex.: revenue/EBIT/FCF, GBV)
  function finLinesComp(c) {
    var unit = c.unit || "$B", cur = c.cur || "$";
    // % auto-detectado (título com "margin" ou "%") se não vier explícito -> evita margem virar "$13B"
    var pct = c.pct != null ? c.pct : /margin|%/i.test(c.title || "");
    var lines = c.series.map(function (s) {
      var data = [];
      c.years.forEach(function (y, i) { if (s.values[i] != null) data.push([parseInt(y, 10), s.values[i]]); });
      return { label: s.label, color: s.color, data: data, dashed: s.dashed };
    });
    var fy = function (x) { return "FY" + String(x).slice(2); };
    var yf = function (v) {
      if (pct) return Math.round(v) + "%";
      var a = Math.abs(v), num = a < 20 ? v.toFixed(1) : v.toFixed(0);
      if (unit && unit !== "$B") return num + unit;   // ex.: "M" (assinantes) -> "325M"
      return cur + num + "B";
    };
    var svg = multiLineSVG(lines, { y0: c.zero !== false, yfmt: yf, xs: c.years.map(function (y) { return parseInt(y, 10); }), xlabel: fy, ylabel: pct ? "%" : (unit && unit !== "$B" ? unit : cur + "B") });
    return '<div class="ic-card"><div class="ic-comp-title">' + c.title + "</div>" + svg + srcNote(c) + "</div>";
  }

  // scatter growth x profitability (ou qualquer 2 métricas). points:[{label,x,y,color,hi}], xlabel/ylabel, xfmt/yfmt="%"
  function scatterComp(c) {
    var pts = c.points || [];
    if (!pts.length) return "";
    var w = 540, h = 300, pad = { l: 46, r: 66, t: 16, b: 40 }, iw = w - pad.l - pad.r, ih = h - pad.t - pad.b;
    var xs = pts.map(function (p) { return p.x; }), ys = pts.map(function (p) { return p.y; });
    var xmin = Math.min.apply(null, xs), xmax = Math.max.apply(null, xs);
    var ymin = Math.min.apply(null, ys), ymax = Math.max.apply(null, ys);
    var xr0 = (xmax - xmin) || 1, yr0 = (ymax - ymin) || 1;
    xmin -= xr0 * 0.12; xmax += xr0 * 0.20; ymin = Math.min(0, ymin - yr0 * 0.14); ymax += yr0 * 0.16;
    var xr = xmax - xmin, yr = ymax - ymin;
    var X = function (v) { return pad.l + (v - xmin) / xr * iw; };
    var Y = function (v) { return pad.t + ih - (v - ymin) / yr * ih; };
    var xf = c.xfmt === "%" ? function (v) { return Math.round(v) + "%"; } : function (v) { return "" + Math.round(v); };
    var yf = c.yfmt === "%" ? function (v) { return Math.round(v) + "%"; } : function (v) { return "" + Math.round(v); };
    var grid = "";
    for (var i = 0; i <= 4; i++) {
      var gx = xmin + xr * i / 4, gy = ymin + yr * i / 4;
      grid += '<line x1="' + X(gx).toFixed(1) + '" y1="' + pad.t + '" x2="' + X(gx).toFixed(1) + '" y2="' + (pad.t + ih) + '" stroke="#eef1f5"/>' +
        '<line x1="' + pad.l + '" y1="' + Y(gy).toFixed(1) + '" x2="' + (pad.l + iw) + '" y2="' + Y(gy).toFixed(1) + '" stroke="#eef1f5"/>' +
        '<text x="' + X(gx).toFixed(1) + '" y="' + (pad.t + ih + 14) + '" text-anchor="middle" font-size="9" fill="#9aa4b2">' + xf(gx) + '</text>' +
        '<text x="' + (pad.l - 6) + '" y="' + (Y(gy) + 3).toFixed(1) + '" text-anchor="end" font-size="9" fill="#9aa4b2">' + yf(gy) + '</text>';
    }
    if (ymin < 0) grid += '<line x1="' + pad.l + '" y1="' + Y(0).toFixed(1) + '" x2="' + (pad.l + iw) + '" y2="' + Y(0).toFixed(1) + '" stroke="#cbd5e1" stroke-dasharray="3 3"/>';
    var dots = pts.map(function (p) {
      var r = p.hi ? 7 : 5, col = p.color || (p.hi ? "#1E3A5F" : "#9aa4b2"), lx = X(p.x), ly = Y(p.y);
      return '<circle cx="' + lx.toFixed(1) + '" cy="' + ly.toFixed(1) + '" r="' + r + '" fill="' + col + '" ' + (p.hi ? 'stroke="#fff" stroke-width="1.5"' : 'fill-opacity="0.85"') + '/>' +
        '<text x="' + (lx + r + 3).toFixed(1) + '" y="' + (ly + 3).toFixed(1) + '" font-size="10" font-weight="' + (p.hi ? "700" : "500") + '" fill="' + col + '">' + p.label + "</text>";
    }).join("");
    var lab = '<text x="' + (pad.l + iw / 2) + '" y="' + (h - 4) + '" text-anchor="middle" font-size="10" fill="#4b5563">' + (c.xlabel || "") + "</text>" +
      '<text x="12" y="' + (pad.t + ih / 2) + '" text-anchor="middle" font-size="10" fill="#4b5563" transform="rotate(-90 12 ' + (pad.t + ih / 2) + ')">' + (c.ylabel || "") + "</text>";
    var svg = '<svg viewBox="0 0 ' + w + " " + h + '" class="ic-svg" style="width:100%;height:auto">' + grid + dots + lab + "</svg>";
    return '<div class="ic-card"><div class="ic-comp-title">' + (c.title || "") + "</div>" + svg + srcNote(c) + "</div>";
  }

  // scorecard de peers: tabela transposta (metricas x players, coluna-alvo destacada) + barras agrupadas
  function metricBarsComp(c) {
    var cols = c.cols, rows = c.rows, hi = (c.highlight == null ? -1 : c.highlight), cur = c.cur || "$";
    var fmtv = function (v, fmt) {
      if (v == null) return "—";
      if (fmt === "%") return (v.toFixed(1).replace(/\.0$/, "")) + "%";
      if (fmt === "$B") return v >= 1000 ? cur + (v / 1000).toFixed(1).replace(/\.0$/, "") + "T" : cur + (v.toFixed(1).replace(/\.0$/, "")) + "B";
      return "" + v;
    };
    var hd = "<tr><th>Metric</th>" + cols.map(function (cn, i) {
      return '<th class="num' + (i === hi ? " mb-hi" : "") + '">' + cn + "</th>";
    }).join("") + "</tr>";
    var body = rows.map(function (r) {
      return "<tr><td>" + r.label + "</td>" + r.values.map(function (v, i) {
        return '<td class="num' + (i === hi ? " mb-hi" : "") + '">' + fmtv(v, r.fmt) + "</td>";
      }).join("") + "</tr>";
    }).join("");
    var table = '<div class="table-wrap"><table class="peer-tbl mb-tbl"><thead>' + hd + "</thead><tbody>" + body + "</tbody></table></div>";
    var crows = rows.filter(function (r) { return r.chart; });
    var chart = "";
    if (crows.length) {
      var allv = []; crows.forEach(function (r) { r.values.forEach(function (v) { if (v != null) allv.push(v); }); });
      var maxV = Math.max.apply(null, allv) * 1.14 || 1;
      var w = 540, h = 250, pad = { l: 30, r: 10, t: 16, b: 34 }, iw = w - pad.l - pad.r, ih = h - pad.t - pad.b;
      var catW = iw / cols.length, k = crows.length, gbw = catW * 0.62 / k;
      var svg = "";
      cols.forEach(function (cn, ci) {
        var x0 = pad.l + ci * catW + catW * 0.19;
        crows.forEach(function (r, ri) {
          var v = r.values[ci];
          if (v == null) return;
          var bh = v / maxV * ih, x = x0 + ri * gbw, y = pad.t + ih - bh;
          var tip = cn + " · " + r.label + ": " + fmtv(v, r.fmt);
          svg += '<rect class="sb-seg" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + gbw.toFixed(1) + '" height="' + bh.toFixed(1) + '" fill="' + r.color + '" data-eqtip="' + tip + '"/>';
          svg += '<text x="' + (x + gbw / 2).toFixed(1) + '" y="' + (y - 3).toFixed(1) + '" text-anchor="middle" font-size="8" fill="#64748b">' + Math.round(v) + "</text>";
        });
        svg += '<text x="' + (pad.l + ci * catW + catW / 2).toFixed(1) + '" y="' + (h - 16) + '" text-anchor="middle" font-size="10" fill="#475569">' + cn + "</text>";
      });
      var legend = crows.map(function (r) { return '<span class="ml-leg"><span class="ml-sw" style="background:' + r.color + '"></span>' + r.label + "</span>"; }).join("");
      chart = '<div style="margin-top:12px"><svg viewBox="0 0 ' + w + " " + h + '" width="100%">' + svg + '</svg><div class="ml-legend">' + legend + "</div></div>";
    }
    return '<div class="ic-card"><div class="ic-comp-title">' + c.title + "</div>" + table + chart + srcNote(c) + "</div>";
  }

  // waterfall de fontes & usos de caixa (SVG) — OCF -> capex -> FCF -> dividendos -> recompras
  function cashwfComp(c) {
    var st = c.steps, w = 680, h = 300, pad = { l: 16, r: 16, t: 22, b: 64 }, iw = w - pad.l - pad.r, ih = h - pad.t - pad.b;
    var maxv = Math.max.apply(null, st.map(function (s) { return Math.max(Math.abs(s.lo), Math.abs(s.hi)); })) || 1;
    var n = st.length, bw = iw / n * 0.62;
    var Y = function (v) { return pad.t + ih - (v / maxv) * ih; };
    var bars = st.map(function (s, i) {
      var x = pad.l + (i + 0.5) / n * iw - bw / 2, y0 = Y(s.lo), y1 = Y(s.hi);
      var col = s.kind === "total" ? "#1b3454" : (s.value >= 0 ? "#16a34a" : "#dc2626");
      var lbl = (s.value >= 0 ? "+" : "−") + "$" + Math.abs(s.value).toFixed(1) + "B";
      var disp = s.kind === "total" ? "$" + s.hi.toFixed(1) + "B" : lbl;
      return '<rect x="' + x.toFixed(1) + '" y="' + Math.min(y0, y1).toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + Math.max(1, Math.abs(y1 - y0)).toFixed(1) + '" rx="2" fill="' + col + '" data-eqtip="' + s.label + ": " + disp + '"/>' +
        '<text x="' + (x + bw / 2).toFixed(1) + '" y="' + (Math.min(y0, y1) - 4).toFixed(1) + '" text-anchor="middle" font-size="9.5" fill="#475569">' + disp + "</text>" +
        '<text x="' + (x + bw / 2).toFixed(1) + '" y="' + (h - 42) + '" text-anchor="middle" font-size="9" fill="#64748b">' + s.label + "</text>";
    }).join("");
    return '<div class="ic-card"><div class="ic-comp-title">' + c.title + estTag(c) + "</div>" +
      '<svg viewBox="0 0 ' + w + " " + h + '" width="100%">' +
      '<line x1="' + pad.l + '" x2="' + (w - pad.r) + '" y1="' + Y(0).toFixed(1) + '" y2="' + Y(0).toFixed(1) + '" stroke="#e5e7eb"/>' + bars + "</svg>" +
      (c.source ? '<div class="ic-fin-note">Source: ' + c.source + "</div>" : "") + "</div>";
  }

  // economia por segmento: receita + margem EBIT + % de contribuicao ao lucro
  function segEconComp(c) {
    var rows = c.rows.map(function (r) {
      return "<tr><td><span class='se-dot' style='background:" + (r.color || "#94a3b8") + "'></span>" + r.label + "</td>" +
        "<td class='num'>$" + r.rev.toFixed(1) + "B</td><td class='num'>" + (r.ebit_margin != null ? r.ebit_margin + "%" : "—") + "</td>" +
        "<td class='num'><b>" + (r.contrib != null ? r.contrib + "%" : "—") + "</b><div class='se-bar'><div style='width:" + Math.max(0, Math.min(100, r.contrib || 0)) + "%;background:" + (r.color || "#1b3454") + "'></div></div></td></tr>";
    }).join("");
    return '<div class="ic-card"><div class="ic-comp-title">' + c.title + estTag(c) + "</div>" +
      '<div class="table-wrap"><table class="se-tbl"><thead><tr><th>Segment</th><th class="num">Revenue</th><th class="num">EBIT margin</th><th class="num">% of EBIT</th></tr></thead><tbody>' + rows + "</tbody></table></div>" +
      (c.source ? '<div class="ic-fin-note">Source: ' + c.source + "</div>" : "") + "</div>";
  }

  // matriz competitiva: concorrentes/canais (linhas) x dimensoes (colunas)
  function compMatrixComp(c) {
    var hd = "<tr><th>" + (c.row_label || "Player") + "</th>" + c.dims.map(function (d) { return "<th>" + d + "</th>"; }).join("") + "</tr>";
    var rows = c.rows.map(function (r) {
      return "<tr" + (r.highlight ? ' class="cm-self"' : "") + "><td><b>" + r.name + "</b></td>" +
        r.cells.map(function (x) { return "<td>" + x + "</td>"; }).join("") + "</tr>";
    }).join("");
    return '<div class="ic-card"><div class="ic-comp-title">' + c.title + "</div>" +
      '<div class="table-wrap"><table class="cm-tbl"><thead>' + hd + "</thead><tbody>" + rows + "</tbody></table></div>" +
      (c.source ? '<div class="ic-fin-note">Source: ' + c.source + "</div>" : "") + "</div>";
  }
  function estTag(c) { return c.estimate ? '<span class="ic-synth-tag">ESTIMATE</span>' : ""; }

  // comparação com pares — tabela (empresa destacada), montada dos financials oficiais das 40 cias
  function peersComp(c) {
    var hdr = "<tr><th>Company</th>" + c.metrics.map(function (m) { return '<th class="num">' + m + "</th>"; }).join("") + "</tr>";
    var rows = c.rows.map(function (r) {
      return "<tr" + (r.is_self ? ' class="peer-self"' : "") + "><td>" + r.name + ' <span class="peer-tk">' + r.ticker + "</span></td>" +
        r.vals.map(function (v) { return '<td class="num">' + (v == null ? "—" : v) + "</td>"; }).join("") + "</tr>";
    }).join("");
    return '<div class="ic-card"><div class="ic-comp-title">' + c.title + "</div>" +
      '<div class="table-wrap"><table class="peer-tbl"><thead>' + hdr + "</thead><tbody>" + rows + "</tbody></table></div>" +
      (c.source ? '<div class="ic-fin-note">Source: ' + c.source + "</div>" : "") + "</div>";
  }

  function tamComp(c) {
    var years = c.years, tam = c.tam;
    var maxT = Math.max.apply(null, tam) * 1.12 || 1;
    var w = 540, h = 230, pad = { l: 42, r: 42, t: 16, b: 24 }, iw = w - pad.l - pad.r, ih = h - pad.t - pad.b;
    var bw = iw / years.length;
    var bars = years.map(function (yr, i) {
      var bh = tam[i] / maxT * ih, x = pad.l + i * bw + bw * 0.2, y = pad.t + ih - bh;
      return '<rect class="sb-seg" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + (bw * 0.6).toFixed(1) +
        '" height="' + bh.toFixed(1) + '" fill="#16a34a" data-eqtip="FY' + String(yr).slice(2) + ' TAM: $' + tam[i] + 'B"/>' +
        '<text x="' + (x + bw * 0.3).toFixed(1) + '" y="' + (h - 8) + '" text-anchor="middle" font-size="8.5" fill="#94a3b8">' + ("'" + String(yr).slice(2)) + "</text>";
    }).join("");
    var yoy = []; for (var i = 1; i < years.length; i++) yoy.push(tam[i - 1] > 0 ? (tam[i] / tam[i - 1] - 1) * 100 : 0);
    var maxY = Math.max.apply(null, yoy) || 1;
    var X = function (i) { return pad.l + i * bw + bw * 0.5; }, Yr = function (v) { return pad.t + ih - (v / maxY) * ih; };
    var pts = yoy.map(function (v, i) { return X(i + 1).toFixed(1) + "," + Yr(v).toFixed(1); }).join(" ");
    var dots = yoy.map(function (v, i) {
      return '<circle class="ml-dot" cx="' + X(i + 1).toFixed(1) + '" cy="' + Yr(v).toFixed(1) + '" r="3" fill="#dc2626" data-eqtip="FY' + String(years[i + 1]).slice(2) + " YoY: +" + Math.round(v) + '%"/>';
    }).join("");
    var line = '<polyline fill="none" stroke="#dc2626" stroke-width="1.6" points="' + pts + '"/>' + dots;
    var yl = '<text x="4" y="' + (pad.t + 8) + '" font-size="9" fill="#94a3b8">$' + Math.round(maxT) + "B</text>";
    var legend = '<div class="ml-legend"><span class="ml-leg"><span class="ml-sw" style="background:#16a34a"></span>TAM ($B)</span><span class="ml-leg"><span class="ml-sw" style="background:#dc2626"></span>YoY %</span></div>';
    return '<div class="ic-card"><div class="ic-card-title">' + (c.title || "") + estTag(c) + "</div><svg viewBox=\"0 0 " + w + " " + h + '" width="100%">' + bars + line + yl + "</svg>" + legend + srcNote(c) + "</div>";
  }

  function shareTrendComp(c) {
    var years = c.years.map(function (y) { return parseInt(y, 10); });
    var n = years.length;
    // suporta múltiplos players: série principal (c.share) + c.competitors[]
    var series = [{ label: c.label || "Share", color: c.color || "#16a34a", share: c.share }];
    if (c.competitors) c.competitors.forEach(function (s) { series.push({ label: s.label, color: s.color, share: s.share, dash: s.dash }); });
    var multi = series.length > 1;
    var allv = []; series.forEach(function (s) { s.share.forEach(function (v) { allv.push(v); }); });
    var mn = Math.min.apply(null, allv), mx = Math.max.apply(null, allv);
    // eixo Y com piso sensato (não-zero, mas sempre rotulado) p/ mostrar a tendência sem enganar
    var ymin = Math.max(0, Math.floor((mn - 6) / 10) * 10);
    var ymax = Math.min(100, Math.ceil((mx + 4) / 10) * 10);
    if (ymax - ymin < 20) { ymax = Math.min(100, ymin + 20); }
    var W = 760, H = multi ? 320 : 300, pL = 46, pR = 14, pT = 18, pB = multi ? 50 : 34, iw = W - pL - pR, ih = H - pT - pB;
    var X = function (i) { return pL + (n > 1 ? i / (n - 1) * iw : iw / 2); };
    var Y = function (v) { return pT + ih - (v - ymin) / (ymax - ymin) * ih; };
    var o = ["<svg viewBox='0 0 " + W + " " + H + "' width='100%' xmlns='http://www.w3.org/2000/svg' font-family=\"-apple-system,Segoe UI,sans-serif\">"];
    for (var g = ymin; g <= ymax + 0.01; g += 10) {
      var gy = Y(g);
      o.push("<line x1='" + pL + "' x2='" + (W - pR) + "' y1='" + gy.toFixed(1) + "' y2='" + gy.toFixed(1) + "' stroke='#eef1f5'/>");
      o.push("<text x='" + (pL - 5) + "' y='" + (gy + 3).toFixed(1) + "' text-anchor='end' font-size='9' fill='#94a3b8'>" + g + "%</text>");
    }
    var step = n > 13 ? 2 : 1;
    series.forEach(function (s) {
      var pts = years.map(function (_, i) { return X(i).toFixed(1) + "," + Y(s.share[i]).toFixed(1); }).join(" ");
      if (!multi) o.push("<polygon points='" + X(0).toFixed(1) + "," + Y(ymin).toFixed(1) + " " + pts + " " + X(n - 1).toFixed(1) + "," + Y(ymin).toFixed(1) + "' fill='" + s.color + "' opacity='0.08'/>");
      o.push("<polyline fill='none' stroke='" + s.color + "' stroke-width='2'" + (s.dash ? " stroke-dasharray='5 4'" : "") + " points='" + pts + "'/>");
      years.forEach(function (yr, i) {
        o.push("<circle cx='" + X(i).toFixed(1) + "' cy='" + Y(s.share[i]).toFixed(1) + "' r='3.4' fill='" + s.color + "' data-eqtip=\"" + s.label + " " + yr + ": " + s.share[i] + "%\"/>");
      });
    });
    years.forEach(function (yr, i) {
      if (i % step === 0 || i === n - 1) o.push("<text x='" + X(i).toFixed(1) + "' y='" + (pT + ih + 15) + "' text-anchor='middle' font-size='8.5' fill='#94a3b8'>'" + String(yr).slice(2) + "</text>");
    });
    if (multi) {
      var lx = pL, ly = H - 12;
      series.forEach(function (s) {
        o.push("<rect x='" + lx + "' y='" + (ly - 9) + "' width='11' height='11' rx='2' fill='" + s.color + "'/>");
        o.push("<text x='" + (lx + 15) + "' y='" + ly + "' font-size='10' fill='#475569'>" + s.label + "</text>");
        lx += 15 + s.label.length * 6.2 + 24;
      });
    }
    o.push("</svg>");
    return '<div class="ic-card"><div class="ic-card-title">' + (c.title || "") + estTag(c) + "</div>" + o.join("") + srcNote(c) + "</div>";
  }

  function shareholdersComp(c) {
    var cards = c.holders.map(function (hd) {
      return '<div class="sh-card' + (hd.founder ? " sh-founder" : "") + '"><div class="sh-name">' + hd.name + "</div>" +
        '<div class="sh-pct">' + hd.pct + '%<span class="sh-vote">voto ' + (hd.voting != null ? hd.voting : hd.pct) + "%</span></div>" +
        (hd.note ? '<div class="sh-note">' + hd.note + "</div>" : "") + "</div>";
    }).join("");
    return '<div class="ic-card"><div class="ic-card-title">' + (c.title || "Shareholder structure") + "</div>" +
      '<div class="sh-grid">' + cards + "</div>" +
      (c.others ? '<div class="sh-others">+ Others (smaller institutions, retail, ETFs): <b>~' + c.others + "%</b> econômico</div>" : "") +
      srcNote(c) + "</div>";
  }

  function valuationComp(c) {
    var price = c.price != null ? "$" + c.price.toFixed(2) : "—";
    var intro = '<p class="val-intro"><b>' + c.ticker + "</b> a " + price + " (" + c.as_of + ") negocia a:</p>";
    var grid = '<div class="val-grid">' + c.metrics.map(function (m) {
      var tg = m.tag ? '<span class="val-tag val-' + (m.tag === "actual" ? "act" : m.tag === "consensus" ? "con" : "x") + '">' + m.tag + "</span>" : "";
      return '<div class="val-metric"><span class="val-mlabel">' + m.label + tg + '</span><span class="val-mval">' + m.value + "</span></div>";
    }).join("") + "</div>";
    var peersHtml = "";
    if (c.peers && c.peers.length) {
      var allp = c.peers.slice();
      if (c.self_pe) allp.unshift({ ticker: c.ticker, pe: c.self_pe, self: true });
      var maxpe = Math.max.apply(null, allp.map(function (p) { return p.pe; }));
      peersHtml = '<div class="val-sub">Forward P/E vs Big Tech</div><div class="peers-wrap">' +
        allp.map(function (p) {
          return '<div class="peer-row' + (p.self ? " peer-self" : "") + '" data-eqtip="' + p.ticker + ": " + p.pe + 'x fwd P/E"><span class="peer-tk">' + p.ticker +
            '</span><div class="peer-track"><div class="peer-bar" style="width:' + (p.pe / maxpe * 100).toFixed(0) + '%"></div></div><span class="peer-pe">' + p.pe + "x</span></div>";
        }).join("") + "</div>";
    }
    var scenHtml = "";
    if (c.scenarios && c.scenarios.length && c.scenarios[0].rev) {
      scenHtml = '<div class="val-sub">Scenarios (12m) <span class="ic-synth-tag">synthesis</span></div>' +
        '<div class="table-wrap"><table class="scenv-tbl"><thead><tr><th>Scenario</th><th>Rev FY+1</th><th>EBITDA margin</th><th>EPS FY+1</th></tr></thead><tbody>' +
        c.scenarios.map(function (s) {
          return '<tr><td class="scen scen-' + s.name.toLowerCase() + '">' + s.name + "</td><td>" + (s.rev || "—") +
            "</td><td>" + (s.ebitda_margin || "—") + "</td><td>" + (s.eps || "—") + "</td></tr>";
        }).join("") + "</tbody></table></div>";
    }
    return '<div class="ic-card">' + intro + grid + peersHtml + scenHtml + srcNote(c) + "</div>";
  }

  function icHistoryComp(c) {
    var head = '<tr><th>IC as % of revenue</th>' +
      c.years.map(function (y) { return '<th class="num">FY' + String(y).slice(2) + "</th>"; }).join("") +
      '<th class="num ich-d">Δ 10a</th></tr>';
    var body = c.rows.map(function (r) {
      var cells = r.values.map(function (v) {
        var cl = v == null ? "" : (v < 0 ? "neg" : "");
        return '<td class="num ' + cl + '">' + (v == null ? "—" : v + "%") + "</td>";
      }).join("");
      var d = r.delta == null ? "—" : (r.delta > 0 ? "+" : "") + r.delta + "%";
      return '<tr class="' + (r.bold ? "ich-bold" : "") + '"><td>' + r.label + "</td>" + cells +
        '<td class="num ich-d">' + d + "</td></tr>";
    }).join("");
    return '<div class="ic-card"><div class="ic-card-title">' + (c.title || "") + "</div>" +
      '<div class="table-wrap"><table class="ich-tbl"><thead>' + head + "</thead><tbody>" + body + "</tbody></table></div>" + srcNote(c) + "</div>";
  }

  // helper: multi-line chart. lines=[{label,color,dashed,data:[[x,y]]}]
  // passo "redondo" para o eixo (1/2/5 × 10^n) — gera gridlines legíveis
  function niceNum(x, round) {
    if (!(x > 0)) return 1;
    var exp = Math.floor(Math.log(x) / Math.LN10), f = x / Math.pow(10, exp);
    var nf = round ? (f < 1.5 ? 1 : f < 3 ? 2 : f < 7 ? 5 : 10) : (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10);
    return nf * Math.pow(10, exp);
  }
  function multiLineSVG(lines, opts) {
    opts = opts || {};
    var w = 540, h = 220, pad = { l: opts.ylabel ? 58 : 46, r: 30, t: 14, b: 26 };
    var iw = w - pad.l - pad.r, ih = h - pad.t - pad.b;
    var aX = [], aY = [];
    lines.forEach(function (l) { l.data.forEach(function (p) { aX.push(p[0]); aY.push(p[1]); }); });
    if (!aX.length) return "";
    var minX = Math.min.apply(null, aX), maxX = Math.max.apply(null, aX);
    var minY = Math.min.apply(null, aY), maxY = Math.max.apply(null, aY);
    if (opts.y0) { minY = Math.min(minY, 0); maxY = Math.max(maxY, 0); }
    // eixo Y "nice": passo arredondado + bounds alinhados -> gridlines + labels legíveis (estilo referência)
    var step = niceNum((maxY - minY) / 4 || 1, true);
    minY = Math.floor(minY / step) * step; maxY = Math.ceil(maxY / step) * step;
    if (maxY === minY) maxY = minY + step;
    var rX = (maxX - minX) || 1, rY = (maxY - minY) || 1;
    var X = function (x) { return pad.l + (x - minX) / rX * iw; };
    var Y = function (y) { return pad.t + ih - (y - minY) / rY * ih; };
    var yf = opts.yfmt || function (v) { return Math.round(v); };
    var xlab = opts.xlabel || function (x) { return "'" + String(x).slice(2); };
    // gridlines horizontais + labels do eixo Y (linha do zero mais escura)
    var grid = "";
    for (var t = minY; t <= maxY + step * 1e-6; t += step) {
      var gy = Y(t).toFixed(1);
      grid += '<line x1="' + pad.l + '" x2="' + (w - pad.r) + '" y1="' + gy + '" y2="' + gy + '" stroke="' + (Math.abs(t) < step * 1e-6 ? "#cbd5e1" : "#eef1f4") + '"/>' +
        '<text x="' + (pad.l - 5) + '" y="' + (Y(t) + 3).toFixed(1) + '" text-anchor="end" font-size="9" fill="#94a3b8">' + yf(t) + "</text>";
    }
    var cy = (pad.t + ih / 2).toFixed(1);
    var ytitle = opts.ylabel ? '<text x="12" y="' + cy + '" text-anchor="middle" font-size="9" fill="#94a3b8" transform="rotate(-90 12 ' + cy + ')">' + opts.ylabel + "</text>" : "";
    var polys = lines.map(function (l) {
      var pts = l.data.map(function (p) { return X(p[0]).toFixed(1) + "," + Y(p[1]).toFixed(1); }).join(" ");
      var line = '<polyline fill="none" stroke="' + l.color + '" stroke-width="1.8" ' + (l.dashed ? 'stroke-dasharray="5 4" ' : "") + 'points="' + pts + '"/>';
      var dots = l.data.map(function (p) {
        var tip = l.label + " · " + xlab(p[0]) + ": " + yf(p[1]);
        return '<circle class="ml-dot" cx="' + X(p[0]).toFixed(1) + '" cy="' + Y(p[1]).toFixed(1) + '" r="3" fill="' + l.color + '" data-eqtip="' + tip + '"/>';
      }).join("");
      var lp = l.data[l.data.length - 1];   // rótulo de valor no ponto final (estilo referência)
      var endlab = lp ? '<text x="' + (X(lp[0]) + 4).toFixed(1) + '" y="' + (Y(lp[1]) + 3).toFixed(1) + '" font-size="9.5" font-weight="700" fill="' + l.color + '">' + yf(lp[1]) + "</text>" : "";
      return line + dots + endlab;
    }).join("");
    var xs = opts.xs || [minX, Math.round((minX + maxX) / 2), maxX];
    var xl = xs.map(function (x) { return '<text x="' + X(x).toFixed(1) + '" y="' + (h - 8) + '" text-anchor="middle" font-size="9" fill="#94a3b8">' + xlab(x) + "</text>"; }).join("");
    var legend = lines.map(function (l) {
      return '<span class="ml-leg"><span class="ml-sw" style="background:' + l.color + (l.dashed ? ";opacity:.55" : "") + '"></span>' + l.label + "</span>";
    }).join("");
    return '<svg viewBox="0 0 ' + w + ' ' + h + '" width="100%">' + grid + ytitle + polys + xl + "</svg><div class=\"ml-legend\">" + legend + "</div>";
  }

  function segTrendComp(c) {
    var years = c.years, series = c.series;
    var totals = years.map(function (_, i) { return series.reduce(function (a, s) { return a + s.values[i]; }, 0); });
    var maxT = Math.max.apply(null, totals) * 1.1 || 1;
    var w = 540, h = 240, pad = { l: 40, r: 10, t: 14, b: 24 }, iw = w - pad.l - pad.r, ih = h - pad.t - pad.b;
    var bw = iw / years.length;
    var bars = years.map(function (yr, i) {
      var x = pad.l + i * bw + bw * 0.18, bwid = bw * 0.64, yacc = pad.t + ih, cells = "";
      series.forEach(function (s) {
        var bh = s.values[i] / maxT * ih; yacc -= bh;
        var tip = "FY" + String(yr).slice(2) + " · " + s.label + ": $" + s.values[i].toFixed(1) + "B";
        cells += '<rect class="sb-seg" x="' + x.toFixed(1) + '" y="' + yacc.toFixed(1) + '" width="' + bwid.toFixed(1) + '" height="' + bh.toFixed(1) + '" fill="' + s.color + '" data-eqtip="' + tip + '"/>';
      });
      cells += '<text x="' + (x + bwid / 2).toFixed(1) + '" y="' + (h - 8) + '" text-anchor="middle" font-size="9" fill="#94a3b8">FY' + String(yr).slice(2) + "</text>";
      return cells;
    }).join("");
    var yl = '<text x="4" y="' + (pad.t + 6) + '" font-size="9" fill="#94a3b8">$' + Math.round(maxT) + "B</text>";
    var stacked = '<svg viewBox="0 0 ' + w + " " + h + '" width="100%">' + bars + yl + "</svg>";
    var legend = series.map(function (s) { return '<span class="ml-leg"><span class="ml-sw" style="background:' + s.color + '"></span>' + s.label + "</span>"; }).join("");
    var lines = series.map(function (s) {
      var data = [];
      for (var i = 1; i < years.length; i++) { if (s.values[i - 1] > 0) data.push([parseInt(years[i], 10), (s.values[i] / s.values[i - 1] - 1) * 100]); }
      return { label: s.label, color: s.color, data: data };
    });
    var xsY = years.slice(1).map(function (y) { return parseInt(y, 10); });
    var fyLab = function (x) { return "FY" + String(x).slice(2); };
    var yoy = multiLineSVG(lines, { yfmt: function (v) { return Math.round(v) + "%"; }, y0: true, xs: xsY, xlabel: fyLab });
    return '<div class="ic-card"><div class="ic-card-title">' + (c.title || "Revenue by segment") + "</div>" + stacked +
      '<div class="ml-legend">' + legend + "</div>" + srcNote(c) + "</div>";
  }

  function icBarsComp(c) {
    var maxV = 0;
    c.rows.forEach(function (r) { r.values.forEach(function (v) { if (v > maxV) maxV = v; }); });
    var head = '<div class="icb-row icb-head"><div class="icb-label"></div>' +
      c.years.map(function (y) { return '<div class="icb-col">FY' + String(y).slice(2) + "</div>"; }).join("") + "</div>";
    var body = c.rows.map(function (r) {
      var cells = r.values.map(function (v, i) {
        var pct = maxV ? v / maxV * 100 : 0;
        var tip = r.label + " · FY" + String(c.years[i]).slice(2) + ": $" + v.toFixed(1) + "B";
        return '<div class="icb-col" data-eqtip="' + tip + '"><div class="icb-track"><div class="icb-bar" style="width:' + pct.toFixed(0) + "%;background:" + r.color + '"></div></div><span class="icb-val">$' + v.toFixed(1) + "B</span></div>";
      }).join("");
      return '<div class="icb-row"><div class="icb-label" style="border-left:3px solid ' + r.color + '">' + r.label + "</div>" + cells + "</div>";
    }).join("");
    var tot = '<div class="icb-row icb-total"><div class="icb-label">Total</div>' +
      c.totals.map(function (t) { return '<div class="icb-col"><b>$' + t.toFixed(1) + "B</b></div>"; }).join("") + "</div>";
    return '<div class="ic-card"><div class="ic-card-title">' + (c.title || "") + "</div>" + head + body + tot + srcNote(c) + "</div>";
  }

  function roicRoeComp(c) {
    var pf = function (v) { return Math.round(v) + "%"; };
    var fyLab = function (x) { return "FY" + String(x).slice(2); };
    var roic = multiLineSVG([
      { label: "ROIC reported", color: "#1b3454", data: c.roic },
      { label: "ROIC ex-goodwill", color: "#16a34a", dashed: true, data: c.roic_exgw }
    ], { yfmt: pf, y0: true, xlabel: fyLab, ylabel: "%" });
    var roe = multiLineSVG([
      { label: "ROE reported", color: "#1b3454", data: c.roe },
      { label: "ROE ex-goodwill", color: "#16a34a", dashed: true, data: c.roe_exgw }
    ], { yfmt: pf, y0: true, xlabel: fyLab, ylabel: "%" });
    // ROIC nao-meaningful (ex.: SaaS net-cash -> invested capital degenerado): caveat no lugar do grafico
    var hasRoic = c.roic && c.roic.length;
    var roicCard = (!hasRoic && c.roic_caveat)
      ? '<div class="ic-card"><div class="ic-card-title">ROIC — not meaningful here (caveat)</div>' +
        '<div class="ic-caveat">⚠️ ' + c.roic_caveat + "</div></div>"
      : '<div class="ic-card"><div class="ic-card-title">ROIC % — reported vs ex-goodwill</div>' + roic + srcNote(c) + "</div>";
    var roeNote = c.null_note ? '<div class="ic-fin-note">' + c.null_note + "</div>" : "";
    return roicCard +
      '<div class="ic-card"><div class="ic-card-title">ROE % — reported vs ex-goodwill (on average equity)</div>' + roe + roeNote + "</div>";
  }
  function srcNote(c) { return c.source ? '<div class="ic-fin-note">Source: ' + c.source + "</div>" : ""; }

  var CAT_COLOR = { FOUNDING: "#1E3A5F", GOVERNANCE: "#f59e0b", PRODUCT: "#16a34a", "M&A": "#1b3454", REGULATORY: "#dc2626" };
  function timelineComp(c) {
    var rows = c.items.map(function (it) {
      var col = CAT_COLOR[it.cat] || "#1b3454";
      return '<div class="tl-item">' +
        '<div class="tl-dot" style="border-color:' + col + '"></div>' +
        '<div class="tl-body">' +
          '<div class="tl-head"><span class="tl-year">' + it.year + '</span>' +
            '<span class="tl-cat" style="color:' + col + '">' + it.cat + '</span>' +
            '<span class="tl-title">' + it.title + '</span></div>' +
          '<div class="tl-desc">' + it.desc + '</div>' +
          (it.impl ? '<div class="tl-impl">→ ' + it.impl + '</div>' : "") +
        '</div></div>';
    }).join("");
    return '<div class="tl-wrap">' + rows + "</div>" + srcNote(c);
  }

  function donutComp(c) {
    var segs = c.segments, total = segs.reduce(function (a, s) { return a + s.value; }, 0);
    var r = 70, cx = 90, cy = 90, C = 2 * Math.PI * r, off = 0;
    var arcs = segs.map(function (s) {
      var frac = s.value / total, len = frac * C;
      var tip = s.label + ": $" + s.value.toFixed(1) + "B (" + (frac * 100).toFixed(1) + "%)";
      var el = '<circle class="dn-arc" cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="' + s.color +
        '" stroke-width="34" stroke-dasharray="' + len.toFixed(2) + " " + (C - len).toFixed(2) +
        '" stroke-dashoffset="' + (-off).toFixed(2) + '" transform="rotate(-90 ' + cx + " " + cy + ')" data-eqtip="' + tip + '"/>';
      off += len; return el;
    }).join("");
    var legend = segs.map(function (s) {
      return '<div class="dn-leg"><span class="dn-sw" style="background:' + s.color + '"></span>' +
        s.label + ' <b>' + (s.value / total * 100).toFixed(1) + "%</b> <i>$" + s.value.toFixed(1) + "B</i></div>";
    }).join("");
    return '<div class="ic-card"><div class="ic-card-title">' + (c.title || "") + "</div>" +
      '<div class="dn-wrap"><svg viewBox="0 0 180 180" width="200" height="200">' + arcs + "</svg>" +
      '<div class="dn-legend">' + legend + "</div></div>" + srcNote(c) + "</div>";
  }

  function segTableComp(c) {
    var total = c.rows.reduce(function (a, r) { return a + r.value; }, 0);
    var body = c.rows.map(function (r) {
      var ycls = r.yoy > 0 ? "pos" : (r.yoy < 0 ? "neg" : "");
      return '<tr><td class="seg-name" style="border-left:4px solid ' + r.color + '">' + r.label + "</td>" +
        '<td class="num">$' + r.value.toFixed(1) + "B</td>" +
        '<td class="num">' + (r.value / total * 100).toFixed(1) + "%</td>" +
        '<td class="num ' + ycls + '">' + (r.yoy > 0 ? "+" : "") + r.yoy + "%</td></tr>";
    }).join("");
    return '<div class="ic-card"><div class="ic-card-title">' + (c.title || "") + "</div>" +
      '<div class="table-wrap"><table class="seg-tbl"><thead><tr><th>Segment</th><th class="num">Revenue FY26</th><th class="num">% total</th><th class="num">YoY</th></tr></thead><tbody>' +
      body + "</tbody></table></div>" + srcNote(c) + "</div>";
  }
})();
