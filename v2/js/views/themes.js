/* FOX Hub v2 — aba THEMES. Renderer da v1 (themes.js: sidebar de filtros + página de leitura + Plotly),
   deep link #/themes/<slug>. O themes.js chama showTheme() por dentro; aqui ele passa a mudar a URL. */
(function () {
  "use strict";
  var EQ = window.EQ;
  var FILES = ["js/vendor/plotly-2.35.2.min.js", "data/themes_data.js", "js/themes.js"];
  var orig = null, wrapper = function (slug) { EQ.router.go("themes", slug); };

  EQ.tabs.themes = {
    mount: function (r, root) {
      var slug = r.parts[0];
      var fresh = !document.getElementById("themes-app-body");
      if (fresh) root.innerHTML = '<div class="fx-body" id="themes-app-body">' + EQ.ui.loading("Carregando temas…") + "</div>";
      EQ.loadAll(FILES).then(function () {
        if (!orig) orig = window.showTheme;                        // a versão real (themes.js) — o hub tinha um stub
        var list = window.EQ_THEMES || [];
        if (!list.length) { document.getElementById("themes-app-body").innerHTML = EQ.ui.error("themes_data.js vazio — rodar market-data/build_themes.py"); return; }
        if (!slug || !list.some(function (t) { return t.slug === slug; })) { window.showTheme = wrapper; EQ.router.replace("themes", list[0].slug); return; }
        if (fresh || !document.getElementById("themes-main")) { window.showTheme = orig; window.renderThemes(); }
        window.showTheme = orig; orig(slug); window.showTheme = wrapper;   // render direto do slug pedido; cliques depois → URL
        var t = list.filter(function (x) { return x.slug === slug; })[0];
        document.title = (t.navTitle || t.title) + " — Themes — FOX Hub";
      }).catch(function (e) { var c = document.getElementById("themes-app-body"); if (c) c.innerHTML = EQ.ui.error(e.message); });
    }
  };
})();
