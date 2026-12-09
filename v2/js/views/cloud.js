/* FOX Hub v2 — aba CLOUD (FOX Cloud Monitor dentro do hub). Usa o MESMO dado e o MESMO renderer que
   Industries › Hyperscalers Cloud já usa: EQ_IND.cloud.monitor (build_ind_cloud.py importa a derivação do
   gerar_html_cloud.py, da planilha Cloud_Players_Mkt_Share.xlsx) + cloudmon.js. Nenhum build novo. */
(function () {
  "use strict";
  var EQ = window.EQ;
  EQ.tabs.cloud = {
    mount: function (r, root) {
      root.innerHTML = '<div class="fx-body"><main class="fx-main fx-narrow"><div class="fx-inner" id="fx-cloud">' + EQ.ui.loading("Carregando Cloud Monitor…") + "</div></main></div>";
      var f = EQ.industryFile ? EQ.industryFile("cloud") : "ind_cloud.js";
      EQ.loadAll(["js/tooltip.js", "js/cloudmon.js", "data/" + (f || "ind_cloud.js")]).then(function () {
        var c = document.getElementById("fx-cloud"), d = window.EQ_IND.cloud;
        if (!d || !d.monitor) { c.innerHTML = EQ.ui.error("ind_cloud.js sem o bloco 'monitor' — rodar market-data/build_ind_cloud.py com o Drive compartilhado online"); return; }
        c.innerHTML = '<div class="fx-ph"><div><h1>Cloud Monitor</h1><p>AWS · Azure · Google Cloud · Oracle — crescimento, share marginal, margem e capex. As of ' + EQ.ui.esc(d.as_of || "") + '</p></div>' +
          '<div class="fx-ph-r"><a class="fx-btn" href="' + EQ.router.href("industries", "cloud") + '">Relatório trimestral →</a></div></div>' +
          window.cloudMonitorHTML(d.monitor) +
          '<fx-source class="fx-gap">SEC EDGAR (10-Q/10-K, 8-K) via Cloud_Players_Mkt_Share.xlsx; Azure = estimativa da planilha (est.); Oracle = Total Cloud (IaaS+SaaS) desde 3T24.</fx-source>';
      }).catch(function (e) { document.getElementById("fx-cloud").innerHTML = EQ.ui.error(e.message); });
    }
  };
})();
