/* FOX Hub v2 — aba RETURNS. Renderer da v1 (returns.js: Earnings × Re-rating × Capital, build_returns.py). */
(function () {
  "use strict";
  var EQ = window.EQ;
  EQ.tabs.returns = {
    mount: function (r, root) {
      root.innerHTML = '<div class="fx-body"><main class="fx-main fx-wide"><div class="fx-inner" id="returns-container">' + EQ.ui.loading("Carregando retornos…") + "</div></main></div>";
      EQ.loadAll(["js/tooltip.js", "data/returns.js", "js/returns.js"]).then(function () { window.renderReturns(); })
        .catch(function (e) { document.getElementById("returns-container").innerHTML = EQ.ui.error(e.message); });
    }
  };
})();
