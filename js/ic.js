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
    if (window.ICV2) requestAnimationFrame(window.ICV2.drawAll);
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
    var cur = c.cur || "$";
    var fmt = function (v) { return v >= 1000 ? cur + (v / 1000).toFixed(1).replace(/\.0$/, "") + "T" : cur + (v < 10 ? v.toFixed(1) : Math.round(v)) + "B"; };
    return '<div class="ic-card"><div class="ic-comp-title">' + c.title + "</div>" + ICV2.slot("hbars", { rows: rows, fmt: fmt }) + srcNote(c) + "</div>";
  }

  // barras agrupadas por categoria (peers) + dots opcionais em eixo secundario — ex.: receita+margem, ou crescimento 5Y/2Y/latest
  function groupBarsComp(c) {
    var cats = c.cats || [], series = c.series || [], dots = c.dots, pct = c.pct;
    if (!cats.length || !series.length) return "";
    var pf = pct ? function (v) { return (Math.round(v * 10) / 10) + "%"; } : function (v) { return "" + v; };
    var spec = { cats: cats, fmt: pf, highlight: c.highlight, forceLegend: true,
      series: series.map(function (x) { return { label: x.label, color: x.color, values: x.values }; }) };
    if (dots) spec.row = { label: dots.label, values: dots.values, color: dots.color || "#B42318", fmt: function (v) { return Math.round(v) + "%"; } };
    return '<div class="ic-card"><div class="ic-comp-title">' + c.title + "</div>" + ICV2.slot("groups", spec) + srcNote(c) + "</div>";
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
    var xlab = function (yr) { var s2 = String(yr); return /^(19|20)\d{2}$/.test(s2) ? "FY" + s2.slice(2) : s2; };
    var bfmt = bars.fmt === "num" ? function (v) { return String(Math.abs(v) < 10 ? v.toFixed(1) : Math.round(v)); }
      : function (v) { return (v < 0 ? "-" : "") + cur + (Math.abs(v) < 10 ? Math.abs(v).toFixed(1) : Math.abs(v).toFixed(0)) + "B"; };
    // rotulos/cor faltando no componente (alguns builds so mandam values): deriva do titulo "X ($B, bars) + Y (line)"
    var tt = String(c.title || ""), tBar = tt.split(/\s*[(+]/)[0], mLine = tt.match(/\+\s*([^()]+?)\s*\(line\)/i);
    var spec = { labels: years.map(xlab), values: bars.values, label: bars.label || tBar || "Value", color: bars.color || "#1E3A5F", fmt: bfmt };
    if (line && line.values && !line.label) line = Object.assign({}, line, { label: mLine ? mLine[1] : "Line" });
    if (line && line.values) {
      var lfmt = line.fmt === "x" ? function (v) { return v.toFixed(1) + "x"; }
        : line.fmt === "M" ? function (v) { return Math.round(v) + "M"; }
        : line.fmt === "B" ? function (v) { return v.toFixed(1) + "B"; }
        : line.fmt === "k" ? function (v) { return "$" + Math.round(v) + "k"; }
        : line.fmt === "GWh" ? function (v) { return Math.round(v) + " GWh"; }
        : function (v) { return Math.round(v) + "%"; };
      var growth = !line.fmt && /yoy|y\/y|growth|cresc/i.test(line.label || "");
      spec.row = { label: line.label, values: line.values, signed: growth,
        fmt: growth ? function (v) { return (v > 0 ? "+" : "") + Math.round(v) + "%"; } : lfmt };
    }
    // o titulo antigo descrevia "barras + linha"; no v2 a 2a metrica e a linha de rotulos sob o eixo
    var title = tt.replace(/,\s*bars\)/i, ")").replace(/\s*\(line\)/i, "").replace(/\s*\(bars\)/i, "");
    return '<div class="ic-card"><div class="ic-comp-title">' + title + "</div>" + ICV2.slot("barsrow", spec) + srcNote(c) + "</div>";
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
    if (!c.groups && c.rows && c.cols) {   // tabela simples: cols + rows[{cells}]
      var hd0 = "<tr>" + c.cols.map(function (x, k) { return "<th" + (k ? "" : "") + ">" + x + "</th>"; }).join("") + "</tr>";
      var bd0 = c.rows.map(function (r) { return "<tr" + (r.bold ? ' class="ct-bold"' : "") + ">" + (r.cells || []).map(function (x) { return "<td>" + (x == null ? "" : x) + "</td>"; }).join("") + "</tr>"; }).join("");
      return '<div class="ic-card"><div class="ic-comp-title">' + (c.title || "") + '</div><div class="table-wrap"><table class="peer-tbl ct-tbl"><thead>' + hd0 + "</thead><tbody>" + bd0 + "</tbody></table></div>" + srcNote(c) + "</div>";
    }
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
      var a = Math.abs(v), num = a === 0 ? "0" : (a < 20 ? v.toFixed(1) : v.toFixed(0));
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
    var xf = c.xfmt === "%" ? function (v) { return Math.round(v) + "%"; } : function (v) { return "" + Math.round(v); };
    var yf = c.yfmt === "%" ? function (v) { return Math.round(v) + "%"; } : function (v) { return "" + Math.round(v); };
    return '<div class="ic-card"><div class="ic-comp-title">' + (c.title || "") + "</div>" +
      ICV2.slot("scatter", { points: pts, xfmt: xf, yfmt: yf, xlab: c.xlabel || "", ylab: c.ylabel || "" }) + srcNote(c) + "</div>";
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
      var fmts = []; crows.forEach(function (r) { if (fmts.indexOf(r.fmt || "") < 0) fmts.push(r.fmt || ""); });
      if (fmts.length === 1) {
        var f0 = crows[0].fmt;
        chart = '<div style="margin-top:14px">' + ICV2.slot("groups", { cats: cols, highlight: hi >= 0 ? hi : null,
          fmt: function (v) { return fmtv(v, f0); },
          series: crows.map(function (r) { return { label: r.label, color: r.color, values: r.values }; }) }) + "</div>";
      } else {
        // unidades diferentes ($B x %) nao dividem eixo: um mini-grafico por metrica (pequenos multiplos)
        chart = '<div class="icv2-multi">' + crows.map(function (r) {
          return '<div><div class="icv2-mt">' + r.label + "</div>" + ICV2.slot("groups", { cats: cols, highlight: hi >= 0 ? hi : null, h: 220,
            fmt: function (v) { return fmtv(v, r.fmt); }, series: [{ label: r.label, color: r.color, values: r.values }] }) + "</div>";
        }).join("") + "</div>";
      }
    }
    return '<div class="ic-card"><div class="ic-comp-title">' + c.title + "</div>" + table + chart + srcNote(c) + "</div>";
  }

  // waterfall de fontes & usos de caixa (SVG) — OCF -> capex -> FCF -> dividendos -> recompras
  function cashwfComp(c) {
    return '<div class="ic-card"><div class="ic-comp-title">' + c.title + estTag(c) + "</div>" + ICV2.slot("waterfall", { steps: c.steps }) +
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
    var yoy = tam.map(function (v, k) { return k === 0 || !(tam[k - 1] > 0) ? null : (v / tam[k - 1] - 1) * 100; });
    var spec = { labels: years.map(function (y) { return "'" + String(y).slice(2); }), values: tam, label: "TAM ($B)", color: "#159A68",
      fmt: ICV2.fmt.money("$"), row: { label: "YoY %", values: yoy, signed: true, fmt: ICV2.fmt.spct } };
    return '<div class="ic-card"><div class="ic-card-title">' + (c.title || "") + estTag(c) + "</div>" + ICV2.slot("barsrow", spec) + srcNote(c) + "</div>";
  }

  function shareTrendComp(c) {
    var years = c.years.map(function (y) { return parseInt(y, 10); });
    var series = [{ label: c.label || "Share", color: c.color || "#16a34a", share: c.share }];
    if (c.competitors) c.competitors.forEach(function (x) { series.push({ label: x.label, color: x.color, share: x.share, dash: x.dash }); });
    var lines = series.map(function (x) {
      return { label: x.label, color: x.color, dashed: x.dash, data: years.map(function (y, k) { return [y, x.share[k]]; }).filter(function (q) { return q[1] != null; }) };
    });
    return '<div class="ic-card"><div class="ic-card-title">' + (c.title || "") + estTag(c) + "</div>" +
      ICV2.slot("lines", { lines: lines, y0: false, yfmt: function (v) { return Math.round(v) + "%"; }, xlabel: function (x) { return "'" + String(x).slice(2); } }) + srcNote(c) + "</div>";
  }

  function shareholdersComp(c) {
    var holders = c.holders || (c.rows || []).map(function (r) { return { name: r.holder || r.name, pct: r.pct, voting: r.voting != null ? r.voting : r.vote, founder: r.founder, note: [r.type, r.note].filter(Boolean).join(" · ") }; });
    var cards = holders.map(function (hd) {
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
    lines = lines.filter(function (l) { return l.data && l.data.length; });
    if (!lines.length) return "";
    return ICV2.slot("lines", { lines: lines, y0: opts.y0, yfmt: opts.yfmt || function (v) { return Math.round(v); },
      xlabel: opts.xlabel || function (x) { return "'" + String(x).slice(2); } });
  }

  function segTrendComp(c) {
    var years = c.years, series = c.series;
    var spec = { labels: years.map(function (y) { return "FY" + String(y).slice(2); }), fmt: ICV2.fmt.money(c.cur || "$"),
      series: series.map(function (x) { return { label: x.label, color: x.color, values: x.values }; }) };
    return '<div class="ic-card"><div class="ic-card-title">' + (c.title || "Revenue by segment") + "</div>" + ICV2.slot("stack", spec) + srcNote(c) + "</div>";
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
    var items = c.items || (c.events || []).map(function (e) { return { year: e.year, cat: e.cat || "", title: e.label || e.title || "", desc: e.sub || e.desc || "", impl: e.impl }; });
    var rows = items.map(function (it) {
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
