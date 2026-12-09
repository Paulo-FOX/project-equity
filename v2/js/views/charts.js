/* FOX Hub v2 — aba CHARTS. Renderer da v1 (charts.js: chart builder P&L/CF/BS a partir do charts_data.js/EDGAR).
   O modo "Market data" lê o preço do EQ_PA de cada empresa — na v1 já vinha tudo carregado; aqui o pa_<t>.js
   é buscado antes de a ação rodar (adicionar empresa / trocar p/ Market data). */
(function () {
  "use strict";
  var EQ = window.EQ;
  var wrapped = false;
  function paFile(t) { var i = EQ.coverage.info(t); return i && i.views.indexOf("pa") >= 0 ? "data/pa_" + t.toLowerCase() + ".js" : null; }
  function allPa() { return EQ.coverage.tickers().map(paFile).filter(Boolean); }

  function wrap() {
    if (wrapped) return; wrapped = true;
    var add = window.chAddCompany, dtype = window.chSetDtype;
    window.chAddCompany = function (t) { var f = paFile(t); (f ? EQ.load(f, { optional: true }) : Promise.resolve()).then(function () { add(t); }); };
    window.chSetDtype = function (v) {
      if (v !== "mkt") { dtype(v); return; }
      var box = document.getElementById("charts-container"); if (box) box.insertAdjacentHTML("afterbegin", '<div id="fx-ch-wait">' + EQ.ui.loading("Carregando preços…") + "</div>");
      EQ.loadAll(allPa(), { optional: true }).then(function () { dtype(v); });
    };
  }

  EQ.tabs.charts = {
    mount: function (r, root) {
      root.innerHTML = '<div class="fx-body"><div class="charts-layout" style="flex:1"><div class="charts-side"><div id="charts-panel"></div></div>' +
        '<div class="charts-main"><div class="charts-head"><h2>Charts</h2><p>Build interactive charts from any P&amp;L / cash-flow / balance-sheet metric. Pick companies, metrics, period and basis on the left — add as many charts as you want.</p></div>' +
        '<div id="charts-container">' + EQ.ui.loading("Carregando séries EDGAR…") + "</div></div></div></div>";
      EQ.loadAll(["js/tooltip.js", "data/charts_data.js", "js/charts.js"]).then(function () {
        wrap();
        window.renderCharts();
      }).catch(function (e) { document.getElementById("charts-container").innerHTML = EQ.ui.error(e.message); });
    }
  };
})();
