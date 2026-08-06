/* Themes — cross-coverage synthesis pages (aba Themes).
   Lê window.EQ_THEMES (compilado por market-data/build_themes.py a partir de market-data/themes/*.md)
   e window.EQ_THEME_MEMBERSHIP (ticker -> [{slug,title}]) p/ os filtros.
   Layout espelhado da referência: sidebar navy (filtros + nav) + painel de leitura 920px.
   Chips .th-colink abrem a empresa via openCompany(t); gráficos Plotly por spec compacta. */
(function () {
  var CURRENT = null;
  var FILTER = { industry: "", company: "" };

  function ensureCss() {
    if (document.getElementById("themes-css")) return;
    var css = "" +
      "#themes-app-body .th-side{width:248px;flex-shrink:0;background:#162E4D;overflow-y:auto;padding:16px 10px}" +
      "#themes-app-body .th-side-title{font-size:10px;color:#7BA3C8;text-transform:uppercase;letter-spacing:.7px;font-weight:700;margin:4px 8px 10px}" +
      "#themes-app-body .th-navitem{display:block;width:100%;text-align:left;background:transparent;border:none;border-radius:7px;cursor:pointer;padding:9px 11px;margin-bottom:3px}" +
      "#themes-app-body .th-navitem:hover{background:#1E3A5F}" +
      "#themes-app-body .th-navitem.active{background:#2C4E7E}" +
      "#themes-app-body .th-navitem .th-nt{display:block;color:#E6EEF7;font-size:12.5px;font-weight:600;line-height:1.3}" +
      "#themes-app-body .th-navitem.hub{border-bottom:1px solid #284A73;padding-bottom:11px;margin-bottom:8px}" +
      "#themes-app-body .th-navitem.hub .th-nt::before{content:\"\\2605\";color:#F0B429;margin-right:5px;font-size:11px}" +
      "#themes-main{max-width:920px;margin:0 auto;padding:34px 26px 60px}" +
      "#themes-main .th-title{color:#1E3A5F;font-size:23px;font-weight:800;line-height:1.2;margin-bottom:8px}" +
      "#themes-main .th-summary{color:#475569;font-size:14px;font-style:italic;line-height:1.5;border-left:3px solid #C9D6E5;padding-left:12px;margin-bottom:24px}" +
      "#themes-main .th-body{font-size:14px;color:#1F2937;line-height:1.62}" +
      "#themes-main .th-body p{margin:0 0 13px}" +
      "#themes-main .th-body .th-h2{color:#1E3A5F;font-size:18px;font-weight:700;margin:26px 0 11px;border-bottom:2px solid #EDF1F6;padding-bottom:5px}" +
      "#themes-main .th-body .th-h3{color:#27406B;font-size:15px;font-weight:700;margin:20px 0 8px}" +
      "#themes-main .th-body ul.th-ul,#themes-main .th-body ol.th-ol{margin:0 0 14px;padding-left:22px}" +
      "#themes-main .th-body li{margin-bottom:6px}" +
      "#themes-main .th-body blockquote.th-quote{background:#F6F9FC;border-left:4px solid #5A7FB5;border-radius:0 6px 6px 0;padding:11px 15px;margin:0 0 16px;color:#334155;font-size:13.5px}" +
      "#themes-main .th-body hr.th-hr{border:none;border-top:1px solid #E5EAF1;margin:22px 0}" +
      "#themes-main .th-body table.th-table{width:100%;border-collapse:collapse;margin:6px 0 18px;font-size:13px}" +
      "#themes-main .th-body table.th-table th{background:#1E3A5F;color:#fff;text-align:left;padding:8px 10px;font-weight:600;font-size:12px}" +
      "#themes-main .th-body table.th-table td{padding:8px 10px;border-bottom:1px solid #EDF1F6;vertical-align:top}" +
      "#themes-main .th-body table.th-table tr:nth-child(even) td{background:#FAFBFD}" +
      "#themes-main .th-body a.th-colink{display:inline-block;background:#EAF1FB;border:1px solid #C7D9F0;color:#1E3A5F;font-weight:600;font-size:12.5px;border-radius:5px;padding:0 6px;margin:0 1px;text-decoration:none;cursor:pointer;line-height:1.7}" +
      "#themes-main .th-body a.th-colink:hover{background:#1E3A5F;color:#fff;border-color:#1E3A5F}" +
      "#themes-app-body .th-filterbar{padding:0 8px 12px;border-bottom:1px solid #284A73;margin-bottom:10px}" +
      "#themes-app-body .th-filterbar select,#themes-app-body .th-filterbar input{width:100%;box-sizing:border-box;background:#1E3A5F;color:#E6EEF7;border:1px solid #2C4E7E;border-radius:6px;padding:6px 8px;font-size:12px;margin-bottom:6px;outline:none}" +
      "#themes-app-body .th-filterbar input::placeholder{color:#7BA3C8}" +
      "#themes-app-body .th-filter-count{font-size:10px;color:#7BA3C8;margin:2px 0 0;padding:0 1px}" +
      "#themes-app-body .th-filter-empty{color:#88A6C8;font-size:12px;padding:10px 11px;line-height:1.5}" +
      "#themes-app-body .th-filter-clear{background:transparent;border:1px solid #2C4E7E;border-radius:6px;color:#7BA3C8;font-size:11px;padding:4px 9px;cursor:pointer;margin:6px 11px 0}" +
      "#themes-main .th-body figure.th-fig{margin:10px 0 24px;padding:0}" +
      "#themes-main .th-body figure.th-fig .th-chart{width:100%;height:340px}" +
      "#themes-main .th-body figure.th-fig figcaption{font-size:12px;color:#5B6B7F;line-height:1.55;margin-top:7px;padding-left:2px}" +
      "#themes-main .th-body figure.th-fig figcaption .th-fig-src{display:block;color:#94A3B8;font-size:10.5px;margin-top:2px}";
    var st = document.createElement("style");
    st.id = "themes-css";
    st.textContent = css;
    document.head.appendChild(st);
  }

  function themes() { return window.EQ_THEMES || []; }
  function homeRows() { return (window.EQ_HOME && EQ_HOME.rows) || []; }

  // tema -> Set(tickers): membership curado ∪ colinks presentes no html
  var _sets = null;
  function tickerSets() {
    if (_sets) return _sets;
    _sets = {};
    var M = window.EQ_THEME_MEMBERSHIP || {};
    for (var tk in M) (M[tk] || []).forEach(function (e) {
      if (!e || !e.slug) return;
      (_sets[e.slug] = _sets[e.slug] || {})[tk] = 1;
    });
    themes().forEach(function (t) {
      var s = (_sets[t.slug] = _sets[t.slug] || {});
      (String(t.html).match(/openCompany\('([A-Z0-9.]+)'\)/g) || []).forEach(function (m) {
        s[m.slice(13, -2)] = 1;
      });
    });
    return _sets;
  }

  function matches(t) {
    var indQ = FILTER.industry, coQ = (FILTER.company || "").trim().toLowerCase();
    if (!indQ && !coQ) return true;
    var set = tickerSets()[t.slug] || {};
    var rows = homeRows();
    if (indQ && !rows.some(function (c) { return c.sector === indQ && set[c.ticker]; })) return false;
    if (coQ && !rows.some(function (c) {
      return (String(c.ticker).toLowerCase().indexOf(coQ) !== -1 || String(c.name).toLowerCase().indexOf(coQ) !== -1) && set[c.ticker];
    })) return false;
    return true;
  }

  function renderNav() {
    var listEl = document.getElementById("th-navlist");
    if (!listEl) return;
    var visible = themes().filter(matches);
    var countEl = document.getElementById("th-filter-count");
    if (countEl) countEl.textContent = (FILTER.industry || FILTER.company.trim())
      ? visible.length + " of " + themes().length + " themes" : "";
    if (!visible.length) {
      listEl.innerHTML = '<div class="th-filter-empty">No themes match the current filters.</div>' +
        '<button class="th-filter-clear" onclick="themesClearFilters()">Clear filters</button>';
      return;
    }
    listEl.innerHTML = visible.map(function (t) {
      var isHub = t.slug === "coverage-overview";
      return '<button class="th-navitem' + (isHub ? " hub" : "") + '" data-theme="' + t.slug + '" onclick="showTheme(\'' + t.slug + '\')">' +
        '<span class="th-nt">' + (t.navTitle || t.title) + "</span></button>";
    }).join("");
    if (!visible.some(function (t) { return t.slug === CURRENT; })) window.showTheme(visible[0].slug);
    else document.querySelectorAll("#themes-app-body .th-navitem").forEach(function (b) {
      b.classList.toggle("active", b.getAttribute("data-theme") === CURRENT);
    });
  }

  window.themesClearFilters = function () {
    FILTER = { industry: "", company: "" };
    var sel = document.getElementById("th-filter-industry");
    var inp = document.getElementById("th-filter-company");
    if (sel) sel.value = "";
    if (inp) inp.value = "";
    renderNav();
  };

  window.renderThemes = function () {
    ensureCss();
    var body = document.getElementById("themes-app-body");
    if (!body) return;
    if (!themes().length) {
      body.innerHTML = '<div class="main-content"><div style="padding:40px;color:#6B7280">No theme pages yet. Run <code>python build_themes.py</code>.</div></div>';
      return;
    }
    var sets = tickerSets(), inAny = {};
    for (var slug in sets) for (var tk in sets[slug]) inAny[tk] = 1;
    var sectors = [];
    homeRows().forEach(function (c) {
      if (inAny[c.ticker] && c.sector && sectors.indexOf(c.sector) === -1) sectors.push(c.sector);
    });
    sectors.sort();
    var esc = function (s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;"); };
    var filterBar = '<div class="th-filterbar">' +
      '<select id="th-filter-industry"><option value="">All industries</option>' +
      sectors.map(function (s) { return '<option value="' + esc(s) + '"' + (FILTER.industry === s ? " selected" : "") + ">" + esc(s) + "</option>"; }).join("") +
      "</select>" +
      '<input id="th-filter-company" type="text" placeholder="Filter by company (name or ticker)…" value="' + esc(FILTER.company) + '">' +
      '<div class="th-filter-count" id="th-filter-count"></div></div>';
    body.innerHTML =
      '<div class="th-side"><div class="th-side-title">Cross-Coverage Themes</div>' + filterBar + '<div id="th-navlist"></div></div>' +
      '<div class="main-content"><div id="themes-main"></div></div>';
    var start = (CURRENT && themes().some(function (t) { return t.slug === CURRENT; })) ? CURRENT : themes()[0].slug;
    CURRENT = start;
    renderNav();
    window.showTheme(CURRENT);
    var sel = document.getElementById("th-filter-industry");
    var inp = document.getElementById("th-filter-company");
    if (sel) sel.addEventListener("change", function () { FILTER.industry = this.value; renderNav(); });
    if (inp) inp.addEventListener("input", function () { FILTER.company = this.value; renderNav(); });
  };

  window.showTheme = function (slug) {
    var list = themes();
    var t = null;
    for (var i = 0; i < list.length; i++) if (list[i].slug === slug) { t = list[i]; break; }
    if (!t) t = list[0];
    if (!t) return;
    CURRENT = t.slug;
    var main = document.getElementById("themes-main");
    if (main) {
      main.innerHTML = '<div class="th-title">' + t.title + "</div>" +
        (t.summaryHtml ? '<div class="th-summary">' + t.summaryHtml + "</div>" : "") +
        '<div class="th-body">' + t.html + "</div>";
      window.scrollTo({ top: 0, behavior: "smooth" });
      renderCharts(t);
    }
    document.querySelectorAll("#themes-app-body .th-navitem").forEach(function (b) {
      b.classList.toggle("active", b.getAttribute("data-theme") === t.slug);
    });
  };

  // spec compacta -> figura Plotly (house style; mesma paleta da referência/nosso navy)
  function chartFig(spec) {
    var NAVY = "#1E3A5F";
    var PALETTE = ["#1E3A5F", "#3E6DA6", "#7FA8D4", "#C08A2D", "#5B8C6E", "#9C4F5E"];
    var type = spec.type || "bar";
    var x = spec.x || [];
    var series = spec.series || (spec.y ? [{ name: spec.name || "", y: spec.y }] : []);
    var lbl = function (v) { return spec.fmt === "pct" ? v + "%" : (spec.prefix || "") + v + (spec.suffix || ""); };
    var traces = series.map(function (s, i) {
      var color = s.color || PALETTE[i % PALETTE.length];
      if (type === "line") {
        var single = series.length === 1;
        return { type: "scatter", mode: single ? "lines+markers+text" : "lines+markers", name: s.name || "", x: x, y: s.y,
          line: { color: color, width: 2.5 }, marker: { color: color, size: 6 },
          text: (single && spec.datalabels !== false) ? s.y.map(lbl) : undefined,
          textposition: "top center", textfont: { size: 10.5, color: NAVY }, cliponaxis: false };
      }
      var bar = { type: "bar", name: s.name || "", x: x, y: s.y, marker: { color: color },
        text: spec.datalabels === false ? undefined : s.y.map(lbl),
        textposition: "outside", textfont: { size: 11, color: NAVY }, cliponaxis: false };
      if (series.length === 1) bar.width = spec.barwidth != null ? spec.barwidth : 0.45;
      return bar;
    });
    var layout = {
      title: spec.title ? { text: spec.title, font: { size: 14, color: NAVY }, x: 0.01, xanchor: "left" } : undefined,
      barmode: spec.barmode || "group",
      bargap: spec.bargap != null ? spec.bargap : 0.35,
      bargroupgap: 0.15,
      margin: { l: 54, r: 14, t: spec.title ? 36 : 12, b: series.length > 1 ? 60 : 42 },
      height: spec.height || 340,
      font: { family: "inherit", size: 12, color: "#334155" },
      paper_bgcolor: "rgba(0,0,0,0)", plot_bgcolor: "rgba(0,0,0,0)",
      xaxis: { type: "category", automargin: true, tickfont: { size: 11.5 }, showgrid: false, zeroline: false },
      yaxis: { automargin: true, tickfont: { size: 11 }, gridcolor: "#EDF1F6", zeroline: false,
        title: spec.ylabel ? { text: spec.ylabel, font: { size: 11, color: "#6B7280" } } : undefined,
        type: spec.log ? "log" : "linear", rangemode: "tozero" },
      showlegend: series.length > 1,
      legend: { orientation: "h", x: 0.5, xanchor: "center", y: -0.18, yanchor: "top", font: { size: 11 } }
    };
    return { traces: traces, layout: layout };
  }

  function renderCharts(t) {
    if (!t || !t.charts || !t.charts.length || typeof Plotly === "undefined") return;
    var draw = function () {
      var pending = 0;
      t.charts.forEach(function (c) {
        var el = document.getElementById(c.id);
        if (!el) return;
        if (!el.offsetWidth) { pending++; return; }
        if (el.getAttribute("data-plotted") === "1") return;
        try {
          var fig = chartFig(c.spec);
          Plotly.newPlot(c.id, fig.traces, fig.layout, { displayModeBar: false, responsive: true });
          el.setAttribute("data-plotted", "1");
        } catch (e) { /* slot em branco > quebrar a página */ }
      });
      return pending;
    };
    requestAnimationFrame(function () {
      if (draw() > 0) setTimeout(function () { if (draw() > 0) setTimeout(draw, 250); }, 80);
    });
  }
})();
