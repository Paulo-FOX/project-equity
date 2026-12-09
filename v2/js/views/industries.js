/* FOX Hub v2 — aba INDUSTRIES. Renderer da v1 (industries.js + cloudmon.js), deep link #/industries/<key>;
   carrega só o ind_<key>.js pedido (a v1 carregava os 14). */
(function () {
  "use strict";
  var EQ = window.EQ, esc = EQ.ui.esc;
  // mesma ordem/rótulos da sidebar da v1; chave nova que apareça no manifest entra no fim de "Quarterly Updates"
  var GROUPS = [
    { h: "Quarterly Updates", items: [["advertising", "Advertising"], ["cloud", "Hyperscalers Cloud"], ["ecommerce", "Ecommerce"],
      ["ridehailing", "Ride hailing"], ["fooddelivery", "Food delivery"], ["travel", "Travel"], ["entsw", "Enterprise SW"],
      ["memory", "Semis — Memory"], ["chips", "Semis — Chips"], ["semicap", "Semicap — Equip & EDA"], ["payments", "Payments Networks"],
      ["neoclouds", "Neoclouds"], ["mktinfra", "Market Infra & Data"]] },
    { h: "Thematic Reports", items: [["ai_llms", "AI LLMs"]] }
  ];
  var RENDERERS = ["js/tooltip.js", "js/cloudmon.js", "js/industries.js"];

  function files() { var m = {}; ((EQ.coverage.manifest() || {}).industries || []).forEach(function (x) { m[x.key] = x.file; }); return m; }
  function groups() {
    var f = files(), known = {}, g = JSON.parse(JSON.stringify(GROUPS));
    g.forEach(function (x) { x.items.forEach(function (i) { known[i[0]] = 1; }); });
    Object.keys(f).forEach(function (k) { if (!known[k]) g[0].items.push([k, k]); });
    return g;
  }
  EQ.industryFile = function (key) { return files()[key]; };

  EQ.tabs.industries = {
    mount: function (r, root) {
      var key = r.parts[0];
      if (!key) { EQ.router.replace("industries", "advertising"); return; }
      var f = files();
      root.innerHTML = '<div class="fx-body"><aside class="fx-side">' + groups().map(function (g) {
        return '<div class="fx-side-h">' + g.h + "</div>" + g.items.map(function (i) {
          return '<a class="fx-item' + (i[0] === key ? " on" : "") + (f[i[0]] ? "" : " off") + '" href="' + EQ.router.href("industries", i[0]) + '">' + esc(i[1]) + "</a>";
        }).join("");
      }).join("") + '</aside><main class="fx-main fx-narrow"><div class="fx-inner" id="industry-container">' + EQ.ui.loading("Carregando relatório…") + "</div></main></div>";
      if (!f[key]) { document.getElementById("industry-container").innerHTML = EQ.ui.error("Relatório '" + key + "' não encontrado em data/."); return; }
      EQ.loadAll(RENDERERS.concat(["data/" + f[key]])).then(function () {
        var c = document.getElementById("industry-container"); if (!c || EQ.router.current().parts[0] !== key) return;
        window._indKey = key;                                        // indSetMode (troca de modo) relê esta chave
        c.innerHTML = EQ.fixPaths(window.renderIndustry(key));
        var it = groups().map(function (g) { return g.items; }).reduce(function (a, b) { return a.concat(b); }).filter(function (i) { return i[0] === key; })[0];
        document.title = (it ? it[1] : key) + " — Industries — FOX Hub";
        window.scrollTo({ top: 0 });
      }).catch(function (e) { var c = document.getElementById("industry-container"); if (c) c.innerHTML = EQ.ui.error(e.message); });
    }
  };
})();
