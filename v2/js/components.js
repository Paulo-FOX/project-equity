/* FOX Hub v2 — Web Components (Custom Elements v1, SEM Shadow DOM: herdam tokens.css/hub.css e o styles.css da v1).
   <fx-card title="" sub="" source="">…</fx-card>   card com título, subtítulo e rodapé de fonte
   <fx-kpi>  .data = {label, tag, value, sub:[[rótulo, valor-html], …]}
   <fx-table> .config = {cols, rows, sortKey, sortDir, rowClass(r), onRow(r)}
              col = {key, label, sub, grp, align:"l"|"r", val(r), cell(r)->html, heat:cap, sortable}
   <fx-source> só CSS (prefixo "Fonte:"); selo de estimativa: EQ.ui.est() → <span class="fx-est">est.</span> */
(function () {
  "use strict";
  var EQ = window.EQ = window.EQ || {};
  function esc(s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }

  class FxCard extends HTMLElement {
    connectedCallback() {
      if (this._init) return; this._init = 1;
      var body = document.createElement("div"); body.className = "fx-card-b";
      while (this.firstChild) body.appendChild(this.firstChild);
      var t = this.getAttribute("title"), sub = this.getAttribute("sub"), src = this.getAttribute("source");
      if (t) { this.removeAttribute("title"); this.setAttribute("aria-label", t); }   // sem tooltip nativo no card inteiro
      if (t || sub) {
        var h = document.createElement("div"); h.className = "fx-card-h";
        h.innerHTML = (t ? "<h3>" + esc(t) + "</h3>" : "<span></span>") + (sub ? "<small>" + sub + "</small>" : "");
        this.appendChild(h);
      }
      this.appendChild(body);
      if (src) { var f = document.createElement("fx-source"); f.innerHTML = src; this.appendChild(f); }
    }
  }

  class FxKpi extends HTMLElement {
    set data(d) { this._d = d; this.render(); }
    get data() { return this._d; }
    render() {
      var d = this._d || {};
      this.innerHTML = '<div class="l"><span>' + esc(d.label) + "</span>" + (d.tag ? "<span>" + esc(d.tag) + "</span>" : "") + "</div>" +
        '<div class="v">' + (d.value == null ? "—" : d.value) + "</div>" +
        '<div class="s">' + (d.sub || []).map(function (p) { return "<span>" + esc(p[0]) + " " + p[1] + "</span>"; }).join("") + "</div>";
    }
  }

  // heatmap divergente (mesma regra da Home v1: saturação = |v|/cap, 6–40%)
  function heatStyle(v, cap) {
    if (v == null || !cap) return "";
    var a = Math.min(Math.abs(v) / cap, 1), pct = Math.round(6 + a * 34);
    return "background:color-mix(in srgb," + (v >= 0 ? "#1A7F37" : "#B42318") + " " + pct + "%,transparent)";
  }

  class FxTable extends HTMLElement {
    set config(c) { this._c = c; if (c.sortKey == null) c.sortKey = null; this.render(); }
    get config() { return this._c; }
    sortBy(key) {
      var c = this._c;
      if (c.sortKey === key) c.sortDir = -(c.sortDir || -1);
      else { c.sortKey = key; var col = this.col(key); c.sortDir = (col && col.align === "l") ? 1 : -1; }
      if (c.onSort) c.onSort(c.sortKey, c.sortDir);
      this.render();
    }
    col(key) { return (this._c.cols || []).filter(function (x) { return x.key === key; })[0]; }
    render() {
      var c = this._c; if (!c) return;
      var self = this, cols = c.cols, rows = (c.rows || []).slice();
      var get = function (col, r) { return col.val ? col.val(r) : r[col.key]; };
      if (c.sortKey) {
        var sc = this.col(c.sortKey), dir = c.sortDir || -1;
        if (sc) rows.sort(function (a, b) {
          var x = get(sc, a), y = get(sc, b);
          if (x == null && y == null) return 0; if (x == null) return 1; if (y == null) return -1;   // nulos sempre no fim
          return (typeof x === "string" ? x.localeCompare(y) : x - y) * dir;
        });
      }
      // linha de grupos (MARKET / PERFORMANCE …)
      var groups = [], last = {};
      cols.forEach(function (col) { var g = col.grp || ""; if (groups.length && last === g) groups[groups.length - 1].n++; else { groups.push({ g: g, n: 1 }); last = g; } });
      var hasGrp = groups.some(function (g) { return g.g; });
      var gh = hasGrp ? "<tr class='grp'>" + groups.map(function (g) { return "<th colspan='" + g.n + "' class='" + (g.g ? "g" : "") + "'>" + esc(g.g) + "</th>"; }).join("") + "</tr>" : "";
      var hh = "<tr>" + cols.map(function (col) {
        var on = c.sortKey === col.key, arrow = on ? (c.sortDir < 0 ? " ▾" : " ▴") : "";
        var cls = [col.align === "l" ? "l" : "", col.sortable === false ? "" : "sort", on ? "on" : ""].join(" ");
        return "<th class='" + cls + "' data-k='" + col.key + "'>" + esc(col.label) + arrow + (col.sub ? "<span class='sub'>" + esc(col.sub) + "</span>" : "") + "</th>";
      }).join("") + "</tr>";
      var body = rows.map(function (r, i) {
        var rc = c.rowClass ? c.rowClass(r) : "";
        return "<tr data-i='" + i + "' class='" + rc + "'>" + cols.map(function (col) {
          var v = get(col, r);
          var html = col.cell ? col.cell(r, v) : (v == null ? "<span class='muted'>—</span>" : esc(v));
          var st = col.heat ? heatStyle(v, col.heat) : "";
          return "<td class='" + (col.align === "l" ? "l" : "num") + (col.heat ? " heat" : "") + "'" + (st ? " style='" + st + "'" : "") + ">" + html + "</td>";
        }).join("") + "</tr>";
      }).join("");
      this.innerHTML = "<table class='fx-table'><thead>" + gh + hh + "</thead><tbody>" + body + "</tbody></table>";
      this._rows = rows;
      this.querySelectorAll("th.sort").forEach(function (th) { th.onclick = function () { self.sortBy(th.getAttribute("data-k")); }; });
      if (c.onRow) this.querySelector("tbody").onclick = function (e) {
        if (e.target.closest("a,button,.fx-bolt")) return;
        var tr = e.target.closest("tr[data-i]"); if (tr) c.onRow(self._rows[+tr.getAttribute("data-i")]);
      };
    }
  }

  customElements.define("fx-card", FxCard);
  customElements.define("fx-kpi", FxKpi);
  customElements.define("fx-table", FxTable);

  EQ.ui = {
    esc: esc,
    est: function () { return '<span class="fx-est" title="Estimativa — não é dado reportado">est.</span>'; },
    loading: function (msg) { return '<div class="fx-loading">' + esc(msg || "Carregando…") + "</div>"; },
    error: function (msg) { return '<div class="fx-error">' + esc(msg) + "</div>"; }
  };
})();
