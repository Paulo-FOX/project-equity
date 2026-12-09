/* FOX Hub v2 — aba AI STACK. Renderer da v1 (ai_stack.js: primer "sand to software" + mapa da cadeia com
   op income por elo). Deep link de capítulo: #/aistack/<capítulo> rola até ele. */
(function () {
  "use strict";
  var EQ = window.EQ;
  EQ.tabs.aistack = {
    mount: function (r, root) {
      var ch = r.parts[0];
      if (!document.getElementById("aistack-container")) {
        root.innerHTML = '<div class="fx-body" id="aistack-app-body"><aside class="fx-side"><div class="fx-side-h">AI primer</div><div class="ais-sub" style="padding:0 8px">From sand to software — 9 chapters</div>' +
          '<div id="aistack-chapters"></div><div class="fx-side-h">Covered op income per link</div><div id="aistack-pool"></div></aside>' +
          '<main class="fx-main fx-narrow"><div class="fx-inner" id="aistack-container">' + EQ.ui.loading("Carregando AI Stack…") + "</div></main></div>";
      }
      EQ.loadAll(["js/tooltip.js", "data/ai_stack.js", "js/ai_stack.js"]).then(function () {
        if (!document.querySelector("#aistack-container .ais-main")) window.renderAIStack();
        if (ch && window.aiGoChapter) window.aiGoChapter(ch); else window.scrollTo({ top: 0 });
      }).catch(function (e) { var c = document.getElementById("aistack-container"); if (c) c.innerHTML = EQ.ui.error(e.message); });
    }
  };
})();
