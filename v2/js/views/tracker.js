/* FOX Hub v2 — aba TRACKER. Reaproveita o renderer da v1 (js/tracker.js: heatmap, kpis, chart, table)
   dentro da casca v2, com deep link #/tracker/<id>. Carrega sob demanda: tracker_data.js + Plotly + tracker.js
   (nessa ordem: o tracker.js lê window.EQ_TRACKER no load). */
(function () {
  "use strict";
  var EQ = window.EQ, esc = EQ.ui.esc;
  var FILES = ["data/tracker_data.js", "js/vendor/plotly-2.35.2.min.js", "js/tooltip.js", "js/tracker.js"];
  var origSel = null;

  EQ.tabs.tracker = {
    mount: function (r, root) {
      var id = r.parts[0];
      if (!document.getElementById("tracker-container")) {
        root.innerHTML = '<div class="fx-body"><aside class="fx-side"><div class="fx-side-h">Industry Trackers</div><div id="tracker-nav"></div>' +
          '<div class="fx-side-h">Source</div><div class="fx-side-note">Divulgação oficial das empresas (press releases / 8-K / trading updates) e APIs públicas. Séries estimadas aparecem marcadas (est.).</div></aside>' +
          '<main class="fx-main fx-wide"><div class="fx-inner"><div id="tracker-container">' + EQ.ui.loading("Carregando trackers…") + "</div></div></main></div>";
      }
      EQ.loadAll(FILES).then(function () {
        var T = window.EQ_TRACKER;
        if (!T || !T.trackers || !T.trackers.length) { document.getElementById("tracker-container").innerHTML = EQ.ui.error("tracker_data.js sem trackers — rodar market-data/trackers/build_tracker.py"); return; }
        // trkSel da v1 só troca o estado interno; aqui ele passa a mudar a URL (deep link / voltar)
        if (!origSel) { origSel = window.trkSel; window.trkSel = function (tid) { EQ.router.go("tracker", tid); }; }
        if (!id || !T.trackers.some(function (t) { return t.id === id; })) { EQ.router.replace("tracker", T.trackers[0].id); return; }
        origSel(id);
        var tr = T.trackers.filter(function (t) { return t.id === id; })[0];
        document.title = (tr.nav || tr.title) + " — Tracker — FOX Hub";
        window.scrollTo({ top: 0 });
      }).catch(function (e) { var c = document.getElementById("tracker-container"); if (c) c.innerHTML = EQ.ui.error(e.message); });
    }
  };
})();
