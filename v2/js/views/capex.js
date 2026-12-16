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
        html += card("cx-capex", "Capex por comprador", "US$ bi, ano-calendário · 2023-25 realizado, 2026-28 estimado", D.src.actual + " · " + D.src.fox + " · " + D.src.cons, 360);
        html += '<fx-card class="fx-gap" title="Tabela do capex" sub="US$ bi · A = realizado · FOX = modelo da casa · Cons. = consenso Bloomberg" source="' + esc(D.src.actual) + '"><div id="cx-tbl" style="overflow-x:auto"></div></fx-card>';
        html += card("cx-gw", "GW que o capex compra", "GW por ano · capex de cada player ÷ seu custo por GW (premissa FOX) · número no topo = total; dentro da barra = quanto cada player adiciona " + EQ.ui.est(),
          D.src.gw || "Capex ÷ custo all-in por GW de cada player (premissa FOX)", 400);
        if (g) html += card("cx-gap", "O GAP: GW que o capex compra × GW que dá para ligar (EUA + internacional)", "GW adicionados por ano · barra azul = demanda (capex do pool ÷ custo/GW) · barra empilhada = oferta factível: Am. Norte (≈ EUA) + resto do mundo · vermelho = gap " + EQ.ui.est(),
          "Oferta: Jefferies Data Center Pipeline-to-Online Model (9-out-26; base mantida em 2027-28 na revisão de 5-nov-26), global via Fubon 15-dez-26 (Fig. 10-13, Jefferies/IEA/Knight Frank) · Demanda: esta aba", 380)
          + '<fx-card class="fx-gap" title="Tabela do gap" sub="GW · internacional = global − Am. Norte" source="Jefferies PTO (9-out-26) · Fubon 15-dez-26 · pool desta aba"><div id="cx-gaptbl" style="overflow-x:auto"></div></fx-card>';
        if (D.history && D.history.length) html += '<fx-card class="fx-gap" title="Revisões do capex (desde 16-dez-2026)" sub="US$ bi · snapshot por dia útil · últimos 8 · Δ = vs snapshot anterior" source="capex_history.json (snapshot diário do build_capex.py)"><div id="cx-rev" style="overflow-x:auto"></div></fx-card>';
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
         kpi("Gap de GW 2027E", "+" + n1(D.gw_total[i27] - g.add_global[g.years.indexOf(2027)]) + " GW", [["2028E", "+" + n1(D.gw_total[i28] - g.add_global[gi28]) + " GW"], ["defasado 12M 27/28", "+" + n1(D.gw_total[i27 - 1] - g.add_global[g.years.indexOf(2027)]) + " / +" + n1(D.gw_total[i27] - g.add_global[gi28])]]),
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
        // revisões (quadro compacto)
        if (D.history && D.history.length) {
          var H = D.history.slice(-8).reverse(), dl = function (v, pv) { if (pv == null || v == null) return ""; var d = v - pv; return Math.abs(d) < 0.05 ? "<span class='muted'>0,0</span>" : (d > 0 ? "<span style='color:#1E7B45'>+" : "<span style='color:#B42318'>") + n1(d) + "</span>"; };
          var rt = "<tr><th style='text-align:left'>Data</th><th>Pool 2027E</th><th>Δ</th><th>Pool 2028E</th><th>Δ</th><th>Cons. 2027E</th><th>Cons. 2028E</th><th>Δ</th></tr>" +
            H.map(function (h, j) { var pv = H[j + 1];
              return "<tr><td style='text-align:left'>" + esc(h.d.split("-").reverse().join("/")) + "</td><td>" + n1(h.pool["2027"]) + "</td><td>" + dl(h.pool["2027"], pv && pv.pool["2027"]) +
                "</td><td><b>" + n1(h.pool["2028"]) + "</b></td><td>" + dl(h.pool["2028"], pv && pv.pool["2028"]) + "</td><td>" + n1(h.cons["2027"]) + "</td><td>" + n1(h.cons["2028"]) + "</td><td>" + dl(h.cons["2028"], pv && pv.cons["2028"]) + "</td></tr>"; }).join("");
          document.getElementById("cx-rev").innerHTML = "<table class='fx-plain' style='width:100%;font-size:12.5px;text-align:right'>" + rt + "</table>" +
            (D.history.length < 2 ? "<p class='muted' style='font-size:11.5px;margin:6px 0 0'>Rastreamento começou em 16-dez-2026; os Δ aparecem a partir do 2º snapshot.</p>" : "");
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

        // GW: barras por player com rótulo + total no topo
        var gy = [2026, 2027, 2028], gx = gy.map(yl), gwt = gy.map(function (y) { return D.gw_total[Y.indexOf(y)]; });
        var gwTr = P.map(function (p) {
          var yy = gy.map(function (y) { return p.gw[Y.indexOf(y)]; });
          return { type: "bar", name: p.name, x: gx, y: yy, marker: { color: COL[p.t] },
            text: yy.map(function (v) { return v != null && v >= 2.5 ? n1(v) : ""; }), textposition: "inside", insidetextanchor: "middle", textangle: 0,
            textfont: { color: "#fff", size: 11 }, hovertemplate: p.name + ": %{y:.1f} GW<extra></extra>" };
        });
        gwTr.push({ type: "scatter", mode: "text", x: gx, y: gwt, text: gwt.map(function (v, i) { return "<b>" + n1(v) + " GW</b>" + (i ? "<br>" + (v >= gwt[i - 1] ? "+" : "") + n1(v - gwt[i - 1]) + " a/a" : ""); }),
          textposition: "top center", showlegend: false, hoverinfo: "skip", textfont: { color: NAVY, size: 13 } });
        plot("cx-gw", gwTr, { height: 400, xaxis: { type: "category", fixedrange: true }, yaxis: { gridcolor: "#E6EBF1", title: "GW", fixedrange: true, range: [0, Math.max.apply(null, gwt) * 1.3] } });

        // GAP: demanda (capex) × oferta (EUA + internacional) — mesmo ano ou defasado 12M (método Fubon)
        if (g) {
          var mk = function (y, lag) { var j = g.years.indexOf(y), dy = lag ? y - 1 : y, dm = D.gw_total[Y.indexOf(dy)], na = g.add_na[j], gl = g.add_global[j];
            return { y: y, dy: dy, dem: dm, na: na, intl: gl - na, sup: gl, gap: dm == null ? null : dm - gl, chips: g.need_chips[j], fgap: lag ? g.gap_lag[j] : g.gap_same[j] }; };
          var GS = { same: gy.map(function (y) { return mk(y, false); }), lag: [2027, 2028].map(function (y) { return mk(y, true); }) };
          var drawGap = function (mode) {
            var gs = GS[mode], gxx = gs.map(function (r) { return yl(r.y); }), lag = mode === "lag";
            var dn = lag ? "Demanda (capex de t−1)" : "Demanda (capex do ano)";
            var gtr = [
              { type: "bar", name: dn, x: gxx, y: gs.map(function (r) { return r.dem; }), offsetgroup: "d", marker: { color: NAVY },
                text: gs.map(function (r) { return n1(r.dem) + (lag ? "<br><span style='font-size:10px'>capex " + r.dy + "</span>" : ""); }), textposition: "inside", textfont: { color: "#fff" }, hovertemplate: "Demanda: %{y:.1f} GW<extra></extra>" },
              { type: "bar", name: "Oferta Am. Norte (≈ EUA)", x: gxx, y: gs.map(function (r) { return r.na; }), offsetgroup: "s", marker: { color: "#7FA7D9" },
                text: gs.map(function (r) { return n1(r.na); }), textposition: "inside", hovertemplate: "Am. Norte: %{y:.1f} GW<extra></extra>" },
              { type: "bar", name: "Oferta internacional", x: gxx, y: gs.map(function (r) { return r.intl; }), base: gs.map(function (r) { return r.na; }), offsetgroup: "s", marker: { color: "#C9D8EC" },
                text: gs.map(function (r) { return n1(r.intl); }), textposition: "inside", hovertemplate: "Internacional: %{y:.1f} GW<extra></extra>" }
            ];
            var ann = gs.map(function (r, i) { return { x: gxx[i], y: Math.max(r.dem, r.sup) + 5, text: "<b>GAP " + (r.gap >= 0 ? "+" : "") + n1(r.gap) + " GW</b><br>" + Math.round(r.gap / r.dem * 100) + "% da demanda",
              showarrow: false, font: { color: r.gap > 0 ? "#B42318" : "#1E7B45", size: 12 }, bgcolor: "rgba(255,255,255,.85)", bordercolor: r.gap > 0 ? "#B42318" : "#1E7B45", borderwidth: 1, borderpad: 3 }; });
            plot("cx-gap", gtr, { height: 380, barmode: "group", bargap: 0.3, annotations: ann,
              yaxis: { gridcolor: "#E6EBF1", title: lag ? "GW (ano em que liga)" : "GW adicionados", fixedrange: true, range: [0, 60 * 1.0] } });
            [].forEach.call(document.querySelectorAll("#cx-gapbtn button"), function (bt) { var on = bt.getAttribute("data-m") === mode;
              bt.style.background = on ? NAVY : "#fff"; bt.style.color = on ? "#fff" : NAVY; });
          };
          var gapEl = document.getElementById("cx-gap"), bw = document.createElement("div");
          bw.id = "cx-gapbtn"; bw.style.cssText = "display:flex;gap:6px;margin:0 0 6px";
          bw.innerHTML = [["same", "Mesmo ano"], ["lag", "Defasado 12M (método Fubon)"]].map(function (m) {
            return "<button data-m='" + m[0] + "' style='border:1px solid " + NAVY + ";border-radius:4px;padding:3px 10px;font-size:12px;cursor:pointer'>" + m[1] + "</button>"; }).join("");
          gapEl.parentNode.insertBefore(bw, gapEl);
          bw.addEventListener("click", function (e) { var m = e.target.getAttribute("data-m"); if (m) drawGap(m); });
          drawGap("lag");

          var gp = function (v) { return v == null ? "—" : "<span style='color:" + (v > 0 ? "#B42318" : "#1E7B45") + "'>" + (v > 0 ? "+" : "") + n1(v) + "</span>"; };
          var cols = gy;
          var cell = function (mode, f) { return cols.map(function (y) { var r = GS[mode].filter(function (q) { return q.y === y; })[0]; return "<td>" + (r ? f(r) : "<span class='muted'>n.d.</span>") + "</td>"; }).join(""); };
          var tr2 = function (mode, lab, f, bold) { return "<tr" + (bold ? " style='font-weight:700'" : "") + "><td style='text-align:left'>" + lab + "</td>" + cell(mode, f) + "</tr>"; };
          var hd = function (t) { return "<tr><td colspan='" + (cols.length + 1) + "' style='text-align:left;padding-top:8px;color:" + NAVY + ";font-weight:700;border-bottom:1px solid #C9D8EC'>" + t + "</td></tr>"; };
          var cum = function (mode) { return function (r) { var c = 0; GS[mode].forEach(function (q) { if (q.y <= r.y && q.gap != null) c += q.gap; }); return gp(c); }; };
          document.getElementById("cx-gaptbl").innerHTML = "<table class='fx-plain' style='width:100%;font-size:12.5px;text-align:right'><tr><th style='text-align:left'>GW (coluna = ano em que a oferta liga)</th>" + cols.map(function (y) { return "<th>" + yl(y) + "</th>"; }).join("") + "</tr>" +
            tr2("same", "Oferta Am. Norte (≈ EUA) — Jefferies", function (r) { return n1(r.na); }) +
            tr2("same", "Oferta internacional (global − Am. Norte)", function (r) { return n1(r.intl); }) +
            tr2("same", "Oferta global factível", function (r) { return n1(r.sup); }, true) +
            hd("Mesmo ano: capex do ano × oferta do ano") +
            tr2("same", "Demanda: GW que o capex do ano compra", function (r) { return n1(r.dem); }) +
            tr2("same", "GAP", function (r) { return gp(r.gap); }, true) +
            tr2("same", "GAP / demanda", function (r) { return Math.round(r.gap / r.dem * 100) + "%"; }) +
            tr2("same", "GAP acumulado desde 2026", cum("same")) +
            hd("Defasado 12M (método Fubon): capex de t−1 liga em t") +
            tr2("lag", "Demanda: GW comprados no ano anterior", function (r) { return n1(r.dem) + " <span class='muted' style='font-size:10px'>(" + r.dy + ")</span>"; }) +
            tr2("lag", "GAP", function (r) { return gp(r.gap); }, true) +
            tr2("lag", "GAP / demanda", function (r) { return Math.round(r.gap / r.dem * 100) + "%"; }) +
            tr2("lag", "GAP acumulado desde 2027", cum("lag")) +
            hd("Referência Fubon: conta por chip (GW que os chips produzidos exigem)") +
            tr2("same", "Chips do ano exigem", function (r) { return n1(r.chips); }) +
            tr2("same", "GAP mesmo ano (Fubon)", function (r) { return gp(r.fgap); }) +
            tr2("lag", "GAP defasado 12M (Fubon)", function (r) { return gp(r.fgap); }) +
            "</table>" + (F.gap_text ? "<p class='muted' style='font-size:11.5px;margin:6px 0 0'>" + F.gap_text.lag_note + "</p>" : "") +
            (!(F.gap_text && F.gap_text.brokers) ? "" : "<h4 style='margin:14px 0 4px;color:" + NAVY + ";font-size:13px'>Outras estimativas de GW nos brokers (Gmail) " + EQ.ui.est() + "</h4>" +
            "<table class='fx-plain' style='width:100%;font-size:12px'><tr><th style='text-align:left'>Fonte (data)</th><th style='text-align:left'>O que mede</th><th style='text-align:left'>Número</th><th style='text-align:left'>Efeito no gap</th></tr>" +
            F.gap_text.brokers.map(function (r) { return "<tr><td style='text-align:left'><b>" + esc(r[0]) + "</b></td><td style='text-align:left' class='muted'>" + esc(r[1]) + "</td><td style='text-align:left'>" + esc(r[2]) + "</td><td style='text-align:left'>" + esc(r[3]) + "</td></tr>"; }).join("") + "</table>" +
            "<p class='muted' style='font-size:11.5px;margin:6px 0 0'>" + F.gap_text.brokers_note + "</p>");
        }
        var ct = "<tr><th style='text-align:left'>Player</th><th>2026E</th><th>2027E</th><th>2028E</th><th style='text-align:left'>Racional</th></tr>" +
          P.map(function (p) {
            return "<tr><td style='text-align:left'>" + esc(p.name) + "</td>" + [3, 4, 5].map(function (i) { return "<td>" + n1(p.cost_gw[i]) + "</td>"; }).join("") +
              "<td style='text-align:left' class='muted'>" + esc(p.cost_src) + "</td></tr>";
          }).join("");
        document.getElementById("cx-cost").innerHTML = "<table class='fx-plain' style='width:100%;font-size:12.5px;text-align:right'>" + ct + "</table>" +
"";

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
