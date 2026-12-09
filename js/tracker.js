/* Project Equity — aba TRACKER (leading indicators por indústria).
   Heatmaps trimestrais por região/recorte, dado 100% de divulgação oficial
   (curado em market-data/trackers/; build_tracker.py empacota). */
(function () {
  "use strict";
  var T = window.EQ_TRACKER || null;
  if (!T || !T.trackers || !T.trackers.length) { window.renderTracker = function () {}; return; }

  var state = { tid: T.trackers[0].id };

  function el(id) { return document.getElementById(id); }
  var MON = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
  function qLbl(q) {                                                    // 2025Q1 -> 25'Q1 · 2026M07 -> jul'26
    if (q.charAt(4) === "M") return MON[parseInt(q.slice(5), 10) - 1] + "'" + q.slice(2, 4);
    return q.slice(2, 4) + "'Q" + q.slice(5);
  }
  function fV(v) { return (v > 0 ? "+" : "") + v.toFixed(1) + "%"; }

  // saturação do painel: percentil 85 do |valor| (a referência: extremos ficam no
  // tom máximo para não achatar o resto do quadro)
  function panelCap(panel) {
    var a = [];
    panel.rows.forEach(function (r) {
      r.vals.forEach(function (v) { if (v != null && v !== 0) a.push(Math.abs(v)); });
    });
    if (!a.length) return 5;
    a.sort(function (x, y) { return x - y; });
    var cap = a[Math.min(a.length - 1, Math.floor(a.length * 0.85))];
    return Math.max(cap, 1);
  }

  // diverging: vermelho (neg) / cinza-claro (0) / azul (pos), saturando em ±cap
  function cellStyle(v, cap) {
    if (v == null) return 'style="background:#F6F7F9;color:#B6BDC7"';
    var t = Math.min(1, Math.abs(v) / cap);
    var e = Math.pow(t, 0.85);                                          // leve easing p/ diferenciar o meio
    var R = v >= 0 ? [37, 99, 235] : [214, 60, 57];                     // azul / vermelho
    var N = [241, 242, 244];
    var mix = R.map(function (c, i) { return Math.round(N[i] + (c - N[i]) * e); });
    var txt = e > 0.5 ? "#fff" : "#1a1a2e";
    return 'style="background:rgb(' + mix.join(",") + ");color:" + txt + '"';
  }

  function legend(cap) {
    function chip(v, lbl) {
      return '<span class="trk-lchip"><span class="sw" ' + cellStyle(v, cap).replace('style="', 'style="border-radius:4px;') + "></span>" + lbl + "</span>";
    }
    var c2 = cap / 2;
    return '<div class="trk-legend">' +
      chip(-cap, "≤ −" + cap.toFixed(1) + "%") + chip(-c2, "−" + c2.toFixed(1) + "%") +
      chip(0, "0.0%") + chip(c2, "+" + c2.toFixed(1) + "%") + chip(cap, "≥ +" + cap.toFixed(1) + "%") + "</div>";
  }

  var pendingCharts = [];                                               // [{id, panel}] — Plotly depois do innerHTML

  function kpiCard(panel) {
    var tiles = panel.rows.map(function (r) {
      return '<div class="trk-kpi"><div class="trk-kpi-l">' + r.label + '</div><div class="trk-kpi-v">' + r.value + '</div><div class="trk-kpi-s">' + (r.sub || "") + "</div></div>";
    }).join("");
    return '<div class="trk-card trk-wide"><div class="trk-card-h"><h3>' + panel.title + "</h3></div>" +
      '<div class="trk-kpis">' + tiles + "</div>" +
      (panel.note_extra ? '<p class="trk-note">' + panel.note_extra + "</p>" : "") + "</div>";
  }

  function chartCard(panel) {
    var id = "trkch-" + Math.random().toString(36).slice(2, 9);
    pendingCharts.push({ id: id, panel: panel });
    return '<div class="trk-card' + (panel.wide ? " trk-wide" : "") + '"><div class="trk-card-h"><h3>' + panel.title + "</h3></div>" +
      '<div id="' + id + '" class="trk-chart" style="height:' + (panel.h || 320) + 'px"></div>' +
      (panel.note_extra ? '<p class="trk-note">' + panel.note_extra + "</p>" : "") + "</div>";
  }

  function drawCharts() {
    if (!window.Plotly) return;
    pendingCharts.forEach(function (c) {
      var p = c.panel, node = el(c.id);
      if (!node) return;
      var labels = (p.labels || []).map(function (q) { return /^\d{4}[QM]/.test(q) ? qLbl(q) : q; });
      var traces = (p.series || []).map(function (s) {
        var t = { name: s.name, x: labels, y: s.values, marker: { color: s.color } };
        if (s.kind === "line") { t.type = "scatter"; t.mode = "lines+markers"; t.line = { color: s.color, width: 2.5 }; t.marker = { size: 6, color: s.color }; if (s.dash) { t.line.dash = "dot"; t.mode = "markers"; t.marker.size = 9; t.marker.symbol = "diamond"; } }
        else {
          t.type = "bar";
          if (p.barlabels) {                                          // número ACIMA de cada barra
            t.text = s.values.map(function (v) { return v == null ? "" : (p.endprefix || "") + (Math.abs(v) >= 100 ? v.toFixed(0) : v.toFixed(v % 1 ? 1 : 0)) + (p.endsuffix || ""); });
            t.textposition = "outside";
            t.textfont = { size: 10, color: s.color };
            t.cliponaxis = false;
          }
        }
        if (s.y2) t.yaxis = "y2";
        if (s.fmt === "%") t.hovertemplate = "%{y:.1f}%<extra>" + s.name + "</extra>";
        return t;
      });
      var lay = { barmode: "group", margin: { l: 48, r: (p.series || []).some(function (s) { return s.y2; }) ? 48 : 14, t: 8, b: 42 },
                  paper_bgcolor: "rgba(0,0,0,0)", plot_bgcolor: "rgba(0,0,0,0)",
                  font: { family: "inherit", size: 11.5, color: "#475569" },
                  legend: { orientation: "h", y: -0.18, font: { size: 11.5 } },
                  xaxis: { tickangle: labels.length > 8 ? -38 : 0, gridcolor: "rgba(0,0,0,0)" },
                  yaxis: { title: { text: p.y1 || "", font: { size: 11 } }, gridcolor: "#EDF0F4", zerolinecolor: "#E2E6EB" } };
      if (p.y1rev) lay.yaxis.autorange = "reversed";                 // rank charts: topo = #1
      if ((p.series || []).some(function (s) { return s.y2; })) {
        lay.yaxis2 = { title: { text: p.y2 || "", font: { size: 11 } }, overlaying: "y", side: "right", gridcolor: "rgba(0,0,0,0)", ticksuffix: p.y2suffix || "" };
      }
      // rótulo do ÚLTIMO valor na ponta de cada série de linha (leitura sem hover)
      if (p.endlabels !== false) {
        lay.annotations = lay.annotations || [];
        (p.series || []).forEach(function (s, si) {
          if (s.kind !== "line") return;
          var li = -1;
          for (var i = s.values.length - 1; i >= 0; i--) { if (s.values[i] != null) { li = i; break; } }
          if (li < 0) return;
          var v = s.values[li];
          var txt = (p.endprefix || "") + (Math.abs(v) >= 100 ? v.toFixed(0) : (v % 1 ? v.toFixed(1) : v.toFixed(0))) + (p.endsuffix || "");
          lay.annotations.push({ x: labels[li], y: v, yref: s.y2 ? "y2" : "y", text: "<b>" + txt + "</b>",
                                 xanchor: "left", yanchor: "middle", xshift: 7, showarrow: false,
                                 font: { size: 11, color: s.color }, bgcolor: "rgba(255,255,255,.75)" });
        });
        lay.margin.r = Math.max(lay.margin.r, 52);
      }
      Plotly.newPlot(c.id, traces, lay, { displayModeBar: false, responsive: true });
    });
    pendingCharts = [];
  }

  function tableCard(panel) {
    var head = "<tr>" + (panel.tcols || []).map(function (h) { return '<th class="trk-q" style="text-align:left">' + h + "</th>"; }).join("") + "</tr>";
    var body = (panel.rows || []).map(function (r) {
      return "<tr>" + r.cells.map(function (v, i) {
        var cls = i === 0 ? "trk-rowlbl" : "trk-tcell";
        return '<td class="' + cls + '">' + (v == null ? "—" : v) + "</td>";
      }).join("") + "</tr>";
    }).join("");
    return '<div class="trk-card trk-wide"><div class="trk-card-h"><h3>' + panel.title + '</h3><span class="trk-nrows">' + panel.rows.length + " linhas</span></div>" +
      '<div class="trk-tblwrap"><table class="trk-tbl trk-ttbl"><thead>' + head + "</thead><tbody>" + body + "</tbody></table></div>" +
      (panel.note_extra ? '<p class="trk-note">' + panel.note_extra + "</p>" : "") + "</div>";
  }

  var trkFull = {};                                                   // painéis expandidos p/ histórico completo
  window.trkFullTog = function (pid) { trkFull[pid] = !trkFull[pid]; window.renderTracker(); };

  function panelCard(panel, quarters) {
    if (panel.kind === "section") {
      return '<div class="trk-section"><div class="ic-sec-bar">' + panel.title + "</div>" +
        (panel.take ? '<div class="er-take">' + panel.take + "</div>" : "") + "</div>";
    }
    var tk = panel.take ? '<div class="er-take">' + panel.take + "</div>" : "";
    if (panel.kind === "kpis") return tk + kpiCard(panel);
    if (panel.kind === "chart") return tk + chartCard(panel);
    if (panel.kind === "table") return tk + tableCard(panel);
    // UX sem scroll lateral: recorta p/ as últimas N colunas (8 tri / 13 mensal) com toggle de histórico,
    // e painéis largos ocupam a linha inteira do grid
    var allQ = quarters, sliced = false;
    var isMonthly = allQ.length && String(allQ[allQ.length - 1]).indexOf("M") === 4;
    var keepN = isMonthly ? 13 : 8;
    var pid = (panel.id || panel.title || "p");
    if (!trkFull[pid] && allQ.length > keepN) {
      var cut = allQ.length - keepN;
      quarters = allQ.slice(cut);
      panel = JSON.parse(JSON.stringify(panel));
      panel.rows.forEach(function (r) { r.vals = r.vals.slice(cut); });
      sliced = true;
    }
    var wide = allQ.length > 7;
    var cap = panelCap(panel);
    var head = '<tr><th class="trk-rowlbl"></th>' + quarters.map(function (q) {
      return '<th class="trk-q">' + qLbl(q) + "</th>";
    }).join("") + "</tr>";
    var comps = [], derivs = [];
    var body = panel.rows.map(function (r) {
      if (r.composite) comps.push(r.co + " (" + r.cut + ")");
      var cells = r.vals.map(function (v, i) {
        var der = (r.derived || []).indexOf(quarters[i]) >= 0;
        if (der && v != null && derivs.indexOf(r.co) < 0) derivs.push(r.co);
        var tip = r.co + " — " + r.cut + " · " + qLbl(quarters[i]) + (v == null ? ": não divulgado" : ": " + fV(v) + (der ? " (~derivado por subtração)" : ""));
        return '<td class="trk-cell" ' + cellStyle(v, cap) + ' data-eqtip="' + tip.replace(/"/g, "&quot;") + '">' +
          (v == null ? "—" : (der ? "~" : "") + fV(v)) + "</td>";
      }).join("");
      var deep = !!(window.EQ_OV && window.EQ_OV[r.ticker]);
      var lbl = '<div class="trk-co' + (deep ? " trk-colink" : "") + '"' + (deep ? ' onclick="openCompany(\'' + r.ticker + '\')"' : "") + ">" + r.co + '</div><div class="trk-cut">' + r.cut + "</div>";
      return '<tr><td class="trk-rowlbl">' + lbl + "</td>" + cells + "</tr>";
    }).join("");
    var notes = [];
    if (panel.note_extra) notes.push(panel.note_extra);
    notes.push("Cada linha é um recorte tal como a empresa o divulga; ausente = não reporta esta região.");
    if (derivs.length) notes.push("Marcados com ~ : " + derivs.join("; ") + " — trimestre derivado por subtração dos absolutos divulgados.");
    if (comps.length) notes.push("Compostos, presentes em mais de uma região: " + comps.join("; ") + ".");
    notes.push("A cor satura em ±" + cap.toFixed(1) + "%: valores mais extremos ficam no tom máximo para não achatar o resto do quadro. O número na célula é sempre o real.");
    var histBtn = (sliced || trkFull[pid]) && allQ.length > keepN + (trkFull[pid] ? -999 : 0)
      ? '<button class="trk-hist" onclick="trkFullTog(\'' + pid.replace(/'/g, "") + '\')">' +
        (trkFull[pid] ? "últimos " + keepN + " ↩" : "histórico completo (" + allQ.length + ") →") + "</button>"
      : "";
    return '<div class="trk-card' + (wide ? " trk-wide" : "") + '">' +
      '<div class="trk-card-h"><h3>' + panel.title + '</h3><span class="trk-nrows">' + panel.rows.length + " linhas" + (sliced ? " · últimas " + keepN + " col." : "") + "</span>" + histBtn + "</div>" +
      legend(cap) +
      '<div class="trk-tblwrap"><table class="trk-tbl trk-fit"><thead>' + head + "</thead><tbody>" + body + "</tbody></table></div>" +
      '<p class="trk-note">' + notes.join(" ") + "</p></div>";
  }

  window.trkSel = function (id) { state.tid = id; window.renderTracker(); };

  // sidebar igual à de Industries: um nav-btn por tracker (lista vem do dado)
  function renderNav(cur) {
    var nav = el("tracker-nav");
    if (!nav) return;
    nav.innerHTML = T.trackers.map(function (t) {
      return '<button class="nav-btn' + (t.id === cur.id ? " active" : "") + '" data-trk="' + t.id + '" onclick="trkSel(\'' + t.id + '\')">' + (t.nav || t.title) + "</button>";
    }).join("");
  }

  window.renderTracker = function () {
    var c = el("tracker-container");
    if (!c) return;
    var tr = null;
    T.trackers.forEach(function (t) { if (t.id === state.tid) tr = t; });
    if (!tr) tr = T.trackers[0];
    renderNav(tr);
    var read = tr.read_through ? '<div class="trk-read">' + tr.read_through + "</div>" : "";
    var cards = (tr.panels || []).map(function (p) { return panelCard(p, p.cols || tr.quarters); }).join("");  // p.cols: painel com colunas próprias (ex.: mensal)
    c.innerHTML =
      '<div class="trk-head"><div><h2>' + tr.title + "</h2>" +
      '<p class="trk-sub">' + (tr.subtitle || "") + " · atualizado " + (tr.updated || T.updated) + "</p></div></div>" +
      read +
      '<div class="trk-grid">' + cards + "</div>" +
      '<div class="ic-src" style="margin-top:14px">' + (tr.sources_note || "") + (tr.basis_note ? "<br>" + tr.basis_note : "") + "</div>";
    drawCharts();
  };
})();
