/* FOX Hub v2 — aba CAPEX: capex de AI dos compradores (2023-28), GW que esse capex exige vs a adição de data
   center factível, capacidade de CoWoS da TSMC por cliente e volume de aceleradores (ASIC vs GPU).
   Dado: data/capex_data.js (window.EQ_CAPEX), gerado por market-data/build_capex.py. Gráficos: Plotly vendorizado.
   Arquivo PRIVADO no publish público (sell-side licenciado + estimativa FOX). */
(function () {
  "use strict";
  var EQ = window.EQ, esc = EQ.ui.esc;
  var FILES = ["data/capex_data.js", "js/vendor/plotly-2.35.2.min.js"];
  var COL = { MSFT: "#2F5E96", AMZN: "#E8A33D", META: "#5B8DEF", GOOGL: "#3FA36B", ORCL: "#C0504D", SPCX: "#7F7F7F",
    CRWV: "#8E6BB8", NBIS: "#B8A26B", NVDA: "#76B900", AVGO: "#CC092F", AWS: "#E8A33D", AMD: "#2B2B2B", MTK: "#F5A623", MSFTc: "#2F5E96" };
  var GREY = "#9AA5B1", NAVY = "#1E3A5F";

  function lay(extra) {
    var l = { margin: { l: 52, r: 16, t: 10, b: 40 }, height: 330, barmode: "stack", font: { family: "inherit", size: 12, color: "#33475B" },
      paper_bgcolor: "rgba(0,0,0,0)", plot_bgcolor: "rgba(0,0,0,0)", legend: { orientation: "h", y: -0.18 },
      xaxis: { type: "category", fixedrange: true }, yaxis: { gridcolor: "#E6EBF1", zeroline: false, fixedrange: true }, hovermode: "x unified" };
    for (var k in extra) l[k] = extra[k];
    return l;
  }
  function plot(id, traces, layout) { window.Plotly.newPlot(id, traces, lay(layout || {}), { displayModeBar: false, responsive: true }); }
  function yl(y) { return y >= 2026 ? y + "E" : String(y); }
  function n1(v) { return v == null ? "—" : v.toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 }); }
  function n0(v) { return v == null ? "—" : Math.round(v).toLocaleString("pt-BR"); }
  function card(id, title, sub, src, h) {
    return '<fx-card title="' + esc(title) + '" sub="' + esc(sub) + '" source="' + esc(src) + '"><div id="' + id + '" style="height:' + (h || 330) + 'px"></div></fx-card>';
  }
  function kpi(label, value, sub) { return { label: label, value: value, sub: sub || [] }; }

  EQ.tabs.capex = {
    mount: function (r, root) {
      root.innerHTML = '<div class="fx-body"><main class="fx-main fx-wide"><div class="fx-inner" id="fx-capex">' + EQ.ui.loading("Carregando capex…") + "</div></main></div>";
      EQ.loadAll(FILES).then(function () {
        var D = window.EQ_CAPEX, box = document.getElementById("fx-capex");
        if (!D || !D.players) { box.innerHTML = EQ.ui.error("capex_data.js ausente — rodar market-data/build_capex.py"); return; }
        var Y = D.years, X = Y.map(yl), F = D.fubon, P = D.players;
        var i27 = Y.indexOf(2027), i28 = Y.indexOf(2028);
        var g = F ? F.gw : null, gi28 = g ? g.years.indexOf(2028) : -1, cw = F && F.cowos_wafers, pk = F && F.packages, sc = F && F.scen2028;
        // site público: sem o bloco da Fubon (licenciado) → só capex, GW pelo custo FOX e revisões
        var big4 = function (i) { return P.filter(function (p) { return p.group === "Big-4"; }).reduce(function (s, p) { return s + (p.capex[i] || 0); }, 0); };

        var html = '<div class="fx-ph"><div><h1>Capex de AI</h1><p>' + (F ? 'Quanto os compradores de AI gastam, quantos GW isso exige, se dá para ligar tudo e o que chega na TSMC (CoWoS e chips).' : 'Quanto os compradores de AI gastam e quantos GW esse capex compra.') + ' As of ' + esc(D.as_of) +
          '. Realizado = filings via Bloomberg; 2026-28 = modelos FOX (Big-4) e consenso Bloomberg (demais) ' + EQ.ui.est() + '.</p></div></div>';
        html += '<div class="fx-kpis" id="cx-kpis"></div>';
        if (D.where) html += card("cx-where", "Onde estamos: capex 2028 contra os cenários da Fubon", "crescimento a/a do capex de 2028 · barras = cenários (Fubon + Hard-1 FOX) com o EPS 2028 da TSM vs Base · linhas = pool desta aba hoje " + EQ.ui.est(),
          "Cenários: Fubon 15-dez-26 e aba Scenarios do TSMC.xlsx · pool: modelos FOX + consenso Bloomberg. Universos diferentes (Fubon = cesta maior de cloud): ler a direção, não o nível.", 300);
        if (D.history && D.history.length) html += card("cx-rev", "Revisões do capex (desde 16-dez-2026)", "US$ bi · 1 ponto por dia útil · pool (FOX + consenso) e consenso Bloomberg puro, 2027 e 2028",
          "capex_history.json (snapshot diário do build_capex.py)", 300);
        html += card("cx-capex", "Capex por comprador", "US$ bi, ano-calendário · 2023-25 realizado, 2026-28 estimado", D.src.actual + " · " + D.src.fox + " · " + D.src.cons, 360);
        html += '<fx-card class="fx-gap" title="Tabela do capex" sub="US$ bi · A = realizado · FOX = modelo da casa · Cons. = consenso Bloomberg" source="' + esc(D.src.actual) + '"><div id="cx-tbl" style="overflow-x:auto"></div></fx-card>';
        html += card("cx-gw", F ? "GW: o que o capex exige vs o que dá para ligar" : "GW que o capex compra", "GW por ano · barras = capex de cada player ÷ seu custo por GW (premissa FOX)" + (F ? " · linhas = Fubon/Jefferies " : " ") + EQ.ui.est(),
          (D.src.gw || "Capex ÷ custo all-in por GW de cada player (premissa FOX)") + (F ? " · " + g.src : ""), 360);
        html += '<fx-card class="fx-gap" title="Custo por GW por player" sub="US$ bi por GW adicionado · premissa FOX" source="AI_Capex_Scenarios_v2.xlsx e modelos FOX"><div id="cx-cost" style="overflow-x:auto"></div></fx-card>';
        if (F) {
        html += card("cx-cowos", "CoWoS da TSMC por cliente", "wafers por ano · 2028 = capacidade total (sem abertura por cliente) " + EQ.ui.est(), cw.src, 340);
        html += card("cx-cowosq", "Capacidade mensal de CoWoS (fim de ano)", "mil wafers/mês · 4T de cada ano " + EQ.ui.est(), F.cowos_q4_kwpm.src, 280);
        html += card("cx-chips", "Aceleradores: ASIC vs GPU", "mn de pacotes · ASIC = desenhado por hyperscaler; GPU = merchant (Nvidia/AMD) " + EQ.ui.est(), pk.src, 330);
        html += card("cx-scen", "2028 por cenário de capex de cloud", "Base US$2,1 tri · Soft US$1,8 tri · Hard US$1,44 tri (flat) " + EQ.ui.est(), sc.src, 300);
        html += card("cx-fub", "Cruzamento: nosso pool vs capex de cloud da Fubon", "US$ bi · os universos diferem (a Fubon acompanha uma cesta maior de cloud)", F.cloud_capex.src + " · pool = esta aba", 300);
        }
        box.innerHTML = html;

        // KPIs
        var k = document.getElementById("cx-kpis"), tot = D.total;
        [kpi("Capex 2027E (pool)", "US$ " + n0(tot[i27]) + " bi", [["a/a", EQ.fmt.pctHtml((tot[i27] / tot[i27 - 1] - 1) * 100)]]),
         kpi("Capex 2028E (pool)", "US$ " + n0(tot[i28]) + " bi", [["a/a", EQ.fmt.pctHtml((tot[i28] / tot[i27] - 1) * 100)], ["Big-4", "US$ " + n0(big4(i28)) + " bi"]]),
         kpi("GW do capex 2028E", n1(D.gw_total[i28]) + " GW", [["2027E", n1(D.gw_total[i27]) + " GW"]]),
        ].concat(!F ? [] : [
         kpi("Adição factível 2028E", n1(g.add_global[gi28]) + " GW", [["Am. Norte", n1(g.add_na[gi28]) + " GW"], ["chips exigem", n1(g.need_chips[gi28]) + " GW"]]),
         kpi("CoWoS 4T28", F.cowos_q4_kwpm.cowos[5] + "k/mês", [["2028", n0(cw.capacity[5] / 1e3) + "k wafers"]]),
         kpi("Aceleradores 2028E", n1(pk.total[5]) + " mn", [["ASIC 2027E", Math.round(pk.asic[4] / (pk.asic[4] + pk.gpu[4]) * 100) + "%"]])
        ]).forEach(function (d) { var e = document.createElement("fx-kpi"); e.data = d; k.appendChild(e); });

        // onde estamos
        if (D.where) {
          var W = D.where, sl = W.scen.map(function (s) { return s.k; });
          var tr = [{ type: "bar", name: "Cenário (capex 2028 a/a)", x: sl, y: W.scen.map(function (s) { return s.g * 100; }),
            marker: { color: ["#3FA36B", "#E8A33D", "#C0504D", "#7A1F1F"] },
            text: W.scen.map(function (s) { return "EPS TSM " + (s.eps_vs_base ? Math.round(s.eps_vs_base * 1000) / 10 + "%" : "= Base") + " · TIR " + Math.round(s.irr3 * 1000) / 10 + "%"; }),
            textposition: "outside", hovertemplate: "%{x}: %{y:.0f}% a/a<extra></extra>", showlegend: false }];
          [["Pool desta aba", W.g_pool, NAVY, "solid"], ["Só consenso Bloomberg", W.g_cons, "#5B8DEF", "dash"]].forEach(function (l) {
            if (l[1] == null) return;
            tr.push({ type: "scatter", mode: "lines", name: l[0] + ": " + (l[1] * 100).toFixed(1) + "% a/a", x: sl, y: sl.map(function () { return l[1] * 100; }),
              line: { color: l[2], width: 2.5, dash: l[3] }, hoverinfo: "name" });
          });
          plot("cx-where", tr, { height: 300, barmode: "overlay", yaxis: { gridcolor: "#E6EBF1", title: "% a/a", ticksuffix: "%", fixedrange: true, range: [-30, 60] } });
        }
        // revisões
        if (D.history && D.history.length) {
          var hx = D.history.map(function (h) { return h.d; }), rv = [];
          [["2027", "#5B8DEF"], ["2028", NAVY]].forEach(function (a) {
            rv.push({ type: "scatter", mode: "lines+markers", name: "Pool " + a[0], x: hx, y: D.history.map(function (h) { return h.pool[a[0]]; }), line: { color: a[1], width: 2.5 } });
            rv.push({ type: "scatter", mode: "lines+markers", name: "Consenso " + a[0], x: hx, y: D.history.map(function (h) { return h.cons[a[0]]; }), line: { color: a[1], dash: "dot" } });
          });
          plot("cx-rev", rv, { height: 300, xaxis: { type: "date", tickformat: "%d/%m/%y", fixedrange: true, range: hx.length > 1 ? undefined : [new Date(Date.parse(hx[0]) - 3 * 864e5), new Date(Date.parse(hx[0]) + 10 * 864e5)] }, yaxis: { gridcolor: "#E6EBF1", title: "US$ bi", fixedrange: true } });
        }
        // capex empilhado
        plot("cx-capex", P.map(function (p) {
          return { type: "bar", name: p.name, x: X, y: p.capex, marker: { color: COL[p.t] },
            hovertemplate: p.name + ": US$ %{y:,.1f} bi<extra></extra>" };
        }).concat([{ type: "scatter", mode: "text", x: X, y: tot, text: tot.map(function (v) { return n0(v); }), textposition: "top center",
          showlegend: false, hoverinfo: "skip", textfont: { color: NAVY, size: 12 } }]), { height: 360, yaxis: { gridcolor: "#E6EBF1", title: "US$ bi", fixedrange: true } });

        // tabela capex
        var th = "<tr><th style='text-align:left'>Player</th>" + X.map(function (x) { return "<th>" + x + "</th>"; }).join("") + "<th>Base 2026-28</th></tr>";
        var rows = P.map(function (p) {
          return "<tr><td style='text-align:left'><b>" + esc(p.name) + "</b> <span class='muted'>" + esc(p.group) + "</span></td>" +
            p.capex.map(function (v, i) { return "<td>" + n1(v) + (p.basis[i] === "A" ? "" : " <span class='muted' style='font-size:10px'>" + p.basis[i] + "</span>") + "</td>"; }).join("") +
            "<td>" + (p.basis[3] === "FOX" ? "modelo FOX" : "consenso") + "</td></tr>";
        }).join("");
        rows += "<tr style='font-weight:700'><td style='text-align:left'>Total</td>" + tot.map(function (v) { return "<td>" + n0(v) + "</td>"; }).join("") + "<td></td></tr>";
        rows += "<tr><td style='text-align:left'>a/a</td>" + tot.map(function (v, i) { return "<td>" + (i ? EQ.fmt.pctHtml((v / tot[i - 1] - 1) * 100) : "") + "</td>"; }).join("") + "<td></td></tr>";
        document.getElementById("cx-tbl").innerHTML = "<table class='fx-plain' style='width:100%;font-size:12.5px;text-align:right'>" + th + rows + "</table>" +
          "<p class='muted' style='font-size:11.5px;margin:6px 0 0'>Lacunas (—) = sem dado trimestral completo no Bloomberg antes da listagem (SpaceX, CoreWeave, Nebius). Nebius 2023 = operação remanescente pós-Yandex.</p>";

        // GW
        var gy = [2026, 2027, 2028], gx = gy.map(yl);
        var gwTr = P.map(function (p) {
          return { type: "bar", name: p.name, x: gx, y: gy.map(function (y) { return p.gw[Y.indexOf(y)]; }), marker: { color: COL[p.t] },
            hovertemplate: p.name + ": %{y:.1f} GW<extra></extra>" };
        });
        if (g) {
        var gl = g.years.map(yl);
        gwTr.push({ type: "scatter", mode: "lines+markers", name: "Chips produzidos exigem (Fubon)", x: gl, y: g.need_chips, line: { color: "#C0504D", width: 2.5 } });
        gwTr.push({ type: "scatter", mode: "lines+markers", name: "Adição factível global (Jefferies/Fubon)", x: gl, y: g.add_global, line: { color: NAVY, width: 2.5, dash: "dash" } });
        gwTr.push({ type: "scatter", mode: "lines+markers", name: "Adição factível Am. Norte", x: gl, y: g.add_na, line: { color: NAVY, width: 1.5, dash: "dot" } });
        }
        plot("cx-gw", gwTr, { height: 360, xaxis: { type: "category", categoryorder: "array", categoryarray: g ? ["2025", "2026E", "2027E", "2028E"] : ["2026E", "2027E", "2028E"], fixedrange: true },
          yaxis: { gridcolor: "#E6EBF1", title: "GW", fixedrange: true } });
        var ct = "<tr><th style='text-align:left'>Player</th><th>2026E</th><th>2027E</th><th>2028E</th><th style='text-align:left'>Racional</th></tr>" +
          P.map(function (p) {
            return "<tr><td style='text-align:left'>" + esc(p.name) + "</td>" + [3, 4, 5].map(function (i) { return "<td>" + n1(p.cost_gw[i]) + "</td>"; }).join("") +
              "<td style='text-align:left' class='muted'>" + esc(p.cost_src) + "</td></tr>";
          }).join("");
        document.getElementById("cx-cost").innerHTML = "<table class='fx-plain' style='width:100%;font-size:12.5px;text-align:right'>" + ct + "</table>" +
          (!g ? "" : "<p class='muted' style='font-size:11.5px;margin:6px 0 0'>Leitura: a linha vermelha (Fubon) é a energia exigida pelos chips do ano, se ligados no mesmo ano; com ~1 ano entre o wafer e o rack, o gap de 2028 cai de " +
          n1(g.gap_same[gi28]) + " GW para " + n1(g.gap_lag[gi28]) + " GW. As barras convertem o capex em GW pelo custo de cada player e podem divergir da conta por chip.</p>");

        if (F) {
        // CoWoS por cliente
        var cy = cw.years.map(yl);
        var cTr = Object.keys(cw.by_customer).map(function (c) {
          var key = c === "MSFT" ? "MSFTc" : c;
          return { type: "bar", name: c, x: cy, y: cw.by_customer[c], marker: { color: COL[key] || GREY }, hovertemplate: c + ": %{y:,.0f}<extra></extra>" };
        });
        cTr.push({ type: "bar", name: "2028E total", x: cy, y: cw.years.map(function (y, i) { return y === 2028 ? cw.capacity[i] : null; }), marker: { color: "#C9D3DF" } });
        cTr.push({ type: "scatter", mode: "lines+markers", name: "Capacidade", x: cy, y: cw.capacity, line: { color: NAVY, dash: "dot" } });
        plot("cx-cowos", cTr, { height: 340, yaxis: { gridcolor: "#E6EBF1", title: "wafers/ano", fixedrange: true } });
        var q = F.cowos_q4_kwpm;
        plot("cx-cowosq", [{ type: "bar", name: "CoWoS", x: q.labels, y: q.cowos, marker: { color: NAVY }, text: q.cowos, textposition: "outside" },
          { type: "bar", name: "CoPoS", x: q.labels, y: q.copos, marker: { color: "#E8A33D" } }], { height: 280, yaxis: { gridcolor: "#E6EBF1", title: "mil/mês", fixedrange: true } });

        // chips
        var px = pk.years.map(yl);
        plot("cx-chips", [
          { type: "bar", name: "ASIC (hyperscaler)", x: px, y: pk.asic, marker: { color: "#3FA36B" } },
          { type: "bar", name: "GPU (merchant)", x: px, y: pk.gpu, marker: { color: "#76B900" } },
          { type: "bar", name: "Total sem abertura", x: px, y: pk.total.map(function (v, i) { return pk.asic[i] == null ? v : null; }), marker: { color: "#C9D3DF" } },
          { type: "scatter", mode: "lines+markers+text", name: "Total", x: px, y: pk.total, text: pk.total.map(n1), textposition: "top center", line: { color: NAVY } }
        ], { height: 330, yaxis: { gridcolor: "#E6EBF1", title: "mn de pacotes", fixedrange: true } });
        plot("cx-scen", [
          { type: "bar", name: "Aceleradores (mn)", x: sc.labels, y: sc.packages, marker: { color: NAVY }, text: sc.packages.map(n1), textposition: "outside" },
          { type: "bar", name: "Receita de AI da TSMC (US$ bi)", x: sc.labels, y: sc.tsmc_ai_rev, marker: { color: "#E8A33D" }, text: sc.tsmc_ai_rev.map(n1), textposition: "outside", yaxis: "y2" }
        ], { height: 300, barmode: "group", yaxis: { gridcolor: "#E6EBF1", title: "mn", fixedrange: true },
          yaxis2: { overlaying: "y", side: "right", title: "US$ bi", showgrid: false, fixedrange: true } });
        var fc = F.cloud_capex;
        plot("cx-fub", [
          { type: "scatter", mode: "lines+markers", name: "Pool desta aba", x: X, y: tot, line: { color: NAVY, width: 2.5 } },
          { type: "scatter", mode: "lines+markers", name: "Capex de cloud acompanhado pela Fubon", x: fc.years.map(yl), y: fc.capex, line: { color: "#C0504D", dash: "dash" } },
          { type: "bar", name: "Vendas de aceleradores (Fubon)", x: fc.years.map(yl), y: fc.chip_sales, marker: { color: "#C9D3DF" } }
        ], { height: 300, barmode: "overlay", yaxis: { gridcolor: "#E6EBF1", title: "US$ bi", fixedrange: true } });
        }
        document.title = "Capex — FOX Hub";
      }).catch(function (e) { document.getElementById("fx-capex").innerHTML = /capex_data/.test(e.message || "") ?
        EQ.ui.error("A aba Capex só abre no site local da FOX (usa sell-side licenciado e estimativas da casa).") : EQ.ui.error(e.message); });
    }
  };
})();
