/* ===== Charts tab — interactive chart builder (any P&L / cash-flow / BS metric) ===== */
(function () {
  function CF() { return window.EQ_CF || {}; }
  function PA() { return window.EQ_PA || {}; }
  var COLORS = ["#1E3A5F", "#f59e0b", "#16a34a", "#3b82f6", "#8b5cf6", "#dc2626", "#0d9488", "#db2777", "#65a30d", "#64748b"];
  var METRICS = [
    { k: "revenue", label: "Revenue", unit: "$", grp: "Income statement", q: 1 },
    { k: "gross", label: "Gross profit", unit: "$", grp: "Income statement", q: 1 },
    { k: "oper_income", label: "Operating income", unit: "$", grp: "Income statement", q: 1 },
    { k: "net_income", label: "Net income", unit: "$", grp: "Income statement", q: 1 },
    { k: "eps_dil", label: "Diluted EPS", unit: "eps", grp: "Income statement" },
    { k: "sbc", label: "Stock-based comp", unit: "$", grp: "Income statement" },
    { k: "gross_margin", label: "Gross margin", unit: "%", grp: "Margins", q: 1 },
    { k: "op_margin", label: "Operating margin", unit: "%", grp: "Margins", q: 1 },
    { k: "net_margin", label: "Net margin", unit: "%", grp: "Margins" },
    { k: "ocf", label: "Operating cash flow", unit: "$", grp: "Cash flow" },
    { k: "capex", label: "Capex", unit: "$", grp: "Cash flow" },
    { k: "fcf", label: "Free cash flow", unit: "$", grp: "Cash flow" },
    { k: "buybacks", label: "Buybacks", unit: "$", grp: "Cash flow" },
    { k: "dividends", label: "Dividends", unit: "$", grp: "Cash flow" },
    { k: "acq", label: "Acquisitions", unit: "$", grp: "Cash flow" },
    { k: "cash", label: "Cash & equivalents", unit: "$", grp: "Balance sheet" },
    { k: "debt", label: "Total debt", unit: "$", grp: "Balance sheet" },
    { k: "net_debt", label: "Net debt", unit: "$", grp: "Balance sheet" },
    { k: "equity", label: "Equity", unit: "$", grp: "Balance sheet" },
    { k: "ppe", label: "PP&E (net)", unit: "$", grp: "Balance sheet" },
    { k: "goodwill", label: "Goodwill", unit: "$", grp: "Balance sheet" },
    { k: "intangibles", label: "Intangibles", unit: "$", grp: "Balance sheet" },
    { k: "inventory", label: "Inventory", unit: "$", grp: "Balance sheet" },
    { k: "receivables", label: "Receivables", unit: "$", grp: "Balance sheet" },
    { k: "payables", label: "Payables", unit: "$", grp: "Balance sheet" },
    { k: "working_capital", label: "Working capital", unit: "$", grp: "Balance sheet" },
    { k: "shares_dil", label: "Diluted shares", unit: "sh", grp: "Per share" },
    { k: "roic", label: "ROIC", unit: "%", grp: "Returns" },
    { k: "roe", label: "ROE", unit: "%", grp: "Returns" },
    { k: "roic_exgw", label: "ROIC ex-GW", unit: "%", grp: "Returns" },
    { k: "roe_exgw", label: "ROE ex-GW", unit: "%", grp: "Returns" }
  ];
  var MKT = [{ k: "price", label: "Share price", unit: "px", grp: "Market data" }];
  var MMAP = {}; METRICS.concat(MKT).forEach(function (m) { MMAP[m.k] = m; });

  var charts = [], sel = null, _id = 0;
  function el(i) { return document.getElementById(i); }
  function newChart() {
    _id++;
    var have = Object.keys(CF());
    var co = ["AAPL", "GOOGL", "AMZN"].filter(function (t) { return CF()[t]; });
    if (!co.length) co = have.slice(0, 3);
    return { id: _id, companies: co, dtype: "fund", metrics: ["revenue"], period: "A", range: 5, type: "bars", basis: "abs", labels: false, yoyline: false, cagr: true, aggregate: false, table: false };
  }

  /* ---------- value helpers ---------- */
  function annualYears(t) { var a = (CF()[t] || {}).annual || {}; return Object.keys(a).sort(); }
  function maxYear(cos) { var m = 0; cos.forEach(function (t) { annualYears(t).forEach(function (y) { if (+y > m) m = +y; }); }); return m || 2025; }
  function qlabel(end) { var p = end.split("-"); var q = Math.floor((+p[1] - 1) / 3) + 1; return q + "Q" + p[0].slice(2); }
  function paAt(t, isoMax) {
    var s = (PA()[t] || {}).series || [], best = null;
    for (var i = 0; i < s.length; i++) { if (s[i][0] <= isoMax) best = s[i][1]; else break; }
    return best;
  }
  function periodsOf(cfg) {
    if (cfg.period === "Q") {
      var ends = {};
      cfg.companies.forEach(function (t) { ((CF()[t] || {}).quarterly || []).forEach(function (r) { ends[r.end] = 1; }); });
      var all = Object.keys(ends).sort();
      var n = cfg.range === "max" ? all.length : cfg.range * 4;
      all = all.slice(-n);
      return { keys: all, labels: all.map(qlabel) };
    }
    var my = maxYear(cfg.companies);
    var n2 = cfg.range === "max" ? 20 : cfg.range;
    var ys = []; for (var y = my - n2 + 1; y <= my; y++) ys.push(String(y));
    return { keys: ys, labels: ys.map(function (y) { return y; }) };
  }
  function rawVal(t, mk, cfg, key) {
    if (cfg.dtype === "mkt") {
      if (cfg.period === "Q") return paAt(t, key);
      return paAt(t, key + "-12-31");
    }
    if (cfg.period === "Q") {
      var qq = ((CF()[t] || {}).quarterly || []);
      for (var i = 0; i < qq.length; i++) if (qq[i].end === key) return (qq[i][mk] != null ? qq[i][mk] : null);
      return null;
    }
    var a = ((CF()[t] || {}).annual || {})[key];
    return a && a[mk] != null ? a[mk] : null;
  }
  function revVal(t, cfg, key) { return rawVal(t, "revenue", cfg, key); }

  function buildSeries(cfg, periods) {
    // returns [{label, color, unit, vals:[...]}]
    var keys = periods.keys, out = [];
    var mlist = cfg.dtype === "mkt" ? ["price"] : cfg.metrics;
    var multiM = mlist.length > 1, multiC = cfg.companies.length > 1;
    function transform(vals, unit, t) {
      if (cfg.basis === "pctrev" && unit === "$") {
        return vals.map(function (v, i) { var r = cfg.aggregate ? aggRev[i] : revVal(t, cfg, keys[i]); return (v != null && r) ? v / r * 100 : null; });
      }
      if (cfg.basis === "indexed") {
        var base = null; for (var i = 0; i < vals.length; i++) if (vals[i] != null) { base = vals[i]; break; }
        return vals.map(function (v) { return (v != null && base) ? v / base * 100 : null; });
      }
      if (cfg.basis === "yoy") {
        return vals.map(function (v, i) { var p = vals[i - 1]; return (v != null && p) ? (v / p - 1) * 100 : null; });
      }
      return vals;
    }
    var aggRev = null;
    if (cfg.aggregate) { aggRev = keys.map(function (k) { var s = 0, any = 0; cfg.companies.forEach(function (t) { var r = revVal(t, cfg, k); if (r != null) { s += r; any = 1; } }); return any ? s : null; }); }
    mlist.forEach(function (mk) {
      var m = MMAP[mk], ci = 0;
      if (cfg.aggregate) {
        var vals = keys.map(function (k) { var s = 0, any = 0; cfg.companies.forEach(function (t) { var v = rawVal(t, mk, cfg, k); if (v != null) { s += v; any = 1; } }); return any ? s : null; });
        out.push({ label: (multiM ? m.label : "Aggregate"), color: COLORS[out.length % COLORS.length], unit: m.unit, vals: transform(vals, m.unit, null) });
      } else {
        cfg.companies.forEach(function (t) {
          var vals = keys.map(function (k) { return rawVal(t, mk, cfg, k); });
          var lab = multiM && multiC ? (t + " · " + m.label) : (multiM ? m.label : t);
          out.push({ label: lab, color: COLORS[out.length % COLORS.length], unit: m.unit, vals: transform(vals, m.unit, t) });
        });
      }
    });
    return out;
  }

  /* ---------- formatting ---------- */
  function fmtAxis(v, unit, basis) {
    if (basis === "pctrev" || basis === "yoy") return Math.round(v) + "%";
    if (basis === "indexed") return Math.round(v);
    if (unit === "$") { var b = v / 1e9; return "$" + (Math.abs(b) >= 100 ? Math.round(b) : b.toFixed(0)); }
    if (unit === "%") return Math.round(v) + "%";
    if (unit === "eps") return "$" + v.toFixed(0);
    if (unit === "sh") return (v / 1e9).toFixed(1) + "B";
    if (unit === "px") return "$" + Math.round(v);
    return v;
  }
  function fmtVal(v, unit, basis) {
    if (v == null) return "—";
    if (basis === "pctrev" || basis === "yoy") return (v >= 0 ? "+" : "") + v.toFixed(1) + "%";
    if (basis === "indexed") return v.toFixed(0);
    if (unit === "$") { var b = v / 1e9; return "$" + (Math.abs(b) >= 100 ? b.toFixed(0) : b.toFixed(1)) + "B"; }
    if (unit === "%") return v.toFixed(1) + "%";
    if (unit === "eps") return "$" + v.toFixed(2);
    if (unit === "sh") return (v / 1e9).toFixed(2) + "B";
    if (unit === "px") return "$" + v.toFixed(0);
    return v;
  }

  /* ---------- SVG renderer ---------- */
  function renderSVG(cfg, series, periods) {
    var W = 900, H = 360, pL = 56, pR = 16, pT = 34, pB = 40, iw = W - pL - pR, ih = H - pT - pB;
    var labels = periods.labels, n = labels.length;
    var basis = cfg.basis, pctMode = (basis === "pctrev" || basis === "yoy" || basis === "indexed");
    var unit = series.length ? series[0].unit : "$";
    var all = [];
    series.forEach(function (s) { s.vals.forEach(function (v) { if (v != null) all.push(v); }); });
    if (!all.length) return "<div class='ch-empty'>No data for this selection.</div>";
    var mx = Math.max.apply(null, all), mn = Math.min.apply(null, all);
    if (cfg.type === "bars" || basis === "yoy") { if (mn > 0) mn = 0; if (mx < 0) mx = 0; }
    if (mn === mx) { mx = mx + 1; mn = mn - 1; }
    var pad = (mx - mn) * 0.08; mx += pad; if (mn < 0) mn -= pad;
    var Y = function (v) { return pT + ih - (v - mn) / (mx - mn) * ih; };
    var X = function (i) { return pL + (n <= 1 ? iw / 2 : i / (n - 1) * iw); };
    var o = ["<svg viewBox='0 0 " + W + " " + H + "' width='100%' font-family='-apple-system,Segoe UI,sans-serif'>"];
    // gridlines (5)
    for (var g = 0; g <= 4; g++) {
      var gv = mn + (mx - mn) * g / 4, gy = Y(gv);
      o.push("<line x1='" + pL + "' x2='" + (W - pR) + "' y1='" + gy.toFixed(1) + "' y2='" + gy.toFixed(1) + "' stroke='#eef1f5'/>");
      o.push("<text x='" + (pL - 6) + "' y='" + (gy + 3).toFixed(1) + "' text-anchor='end' font-size='9' fill='#94a3b8'>" + fmtAxis(gv, unit, basis) + "</text>");
    }
    var y0 = Y(Math.max(mn, Math.min(mx, 0)));
    // x labels
    var slot = iw / n;
    for (var i = 0; i < n; i++) {
      var xc = cfg.type === "bars" ? pL + i * slot + slot / 2 : X(i);
      if (n <= 14 || i % 2 === 0 || i === n - 1) o.push("<text x='" + xc.toFixed(1) + "' y='" + (pT + ih + 16) + "' text-anchor='middle' font-size='9' fill='#94a3b8'>" + labels[i] + "</text>");
    }
    if (cfg.type === "bars") {
      var ns = series.length, gap = 2, bw = (slot * 0.74 - gap * (ns - 1)) / ns; if (bw < 1) bw = 1;
      var grpw = ns * bw + (ns - 1) * gap;
      series.forEach(function (s, si) {
        for (var i2 = 0; i2 < n; i2++) {
          var v = s.vals[i2]; if (v == null) continue;
          var gx = pL + i2 * slot + (slot - grpw) / 2 + si * (bw + gap);
          var yy = Math.min(Y(v), y0), hh = Math.abs(Y(v) - y0);
          o.push("<rect x='" + gx.toFixed(1) + "' y='" + yy.toFixed(1) + "' width='" + bw.toFixed(1) + "' height='" + hh.toFixed(1) + "' rx='1.5' fill='" + s.color + "' data-eqtip='" + s.label + " · " + labels[i2] + ": " + fmtVal(v, s.unit, basis) + "'/>");
          if (cfg.labels && ns * n <= 40) o.push("<text x='" + (gx + bw / 2).toFixed(1) + "' y='" + (yy - 3).toFixed(1) + "' text-anchor='middle' font-size='8' font-weight='700' fill='" + s.color + "'>" + fmtVal(v, s.unit, basis) + "</text>");
        }
      });
    } else {
      series.forEach(function (s) {
        var pts = [];
        for (var i3 = 0; i3 < n; i3++) { if (s.vals[i3] != null) pts.push((cfg.type === "bars" ? pL + i3 * slot + slot / 2 : X(i3)).toFixed(1) + "," + Y(s.vals[i3]).toFixed(1)); }
        if (!pts.length) return;
        if (cfg.type === "area") o.push("<polygon points='" + X(0).toFixed(1) + "," + y0.toFixed(1) + " " + pts.join(" ") + " " + X(n - 1).toFixed(1) + "," + y0.toFixed(1) + "' fill='" + s.color + "' opacity='0.10'/>");
        o.push("<polyline fill='none' stroke='" + s.color + "' stroke-width='2.2' points='" + pts.join(" ") + "'/>");
        for (var i4 = 0; i4 < n; i4++) {
          if (s.vals[i4] == null) continue;
          var px = X(i4), py = Y(s.vals[i4]);
          o.push("<circle cx='" + px.toFixed(1) + "' cy='" + py.toFixed(1) + "' r='3' fill='" + s.color + "' data-eqtip='" + s.label + " · " + labels[i4] + ": " + fmtVal(s.vals[i4], s.unit, basis) + "'/>");
          if (cfg.labels && series.length * n <= 40) o.push("<text x='" + px.toFixed(1) + "' y='" + (py - 6).toFixed(1) + "' text-anchor='middle' font-size='8' font-weight='700' fill='" + s.color + "'>" + fmtVal(s.vals[i4], s.unit, basis) + "</text>");
        }
      });
    }
    o.push("</svg>");
    return o.join("");
  }

  function legendHtml(series) {
    return "<div class='ch-legend'>" + series.map(function (s) {
      return "<span class='ch-leg'><span class='ch-dot' style='background:" + s.color + "'></span>" + s.label + "</span>";
    }).join("") + "</div>";
  }

  /* ---------- CAGR table ---------- */
  function cagr(vals, yrs) {
    // first/last non-null within last (yrs+1) points
    var idxs = []; for (var i = 0; i < vals.length; i++) if (vals[i] != null) idxs.push(i);
    if (idxs.length < 2) return null;
    var lastI = idxs[idxs.length - 1], firstI = null;
    for (var j = idxs.length - 1; j >= 0; j--) { if (lastI - idxs[j] >= yrs) { firstI = idxs[j]; break; } }
    if (firstI == null) return null;
    var a = vals[firstI], b = vals[lastI], span = lastI - firstI;
    if (a == null || b == null) return null;
    return { a: a, b: b, span: span };
  }
  function cagrTable(cfg, series, periods) {
    if (cfg.period === "Q") return "";
    var spans = [[10, "10Y"], [5, "5Y"], [2, "2Y"]];
    var unit = series.length ? series[0].unit : "$";
    var pctU = (unit === "%");
    var h = "<div class='ch-cagr-h'>" + (pctU ? "Change (pp)" : "Compound annual growth") + "</div><div class='table-wrap'><table class='ch-cagr'><thead><tr><th>Series</th>";
    spans.forEach(function (s) { h += "<th>" + s[1] + "</th>"; });
    h += "</tr></thead><tbody>";
    series.forEach(function (s) {
      h += "<tr><td><span class='ch-dot' style='background:" + s.color + "'></span>" + s.label + "</td>";
      spans.forEach(function (sp) {
        var c = cagr(s.vals, sp[0]); var cell = "—";
        if (c) {
          if (pctU || cfg.basis === "indexed" || cfg.basis === "pctrev") { var d = c.b - c.a; cell = (d >= 0 ? "+" : "") + d.toFixed(1) + (pctU ? "pp" : ""); }
          else { var g = (Math.pow(c.b / c.a, 1 / c.span) - 1) * 100; if (c.a <= 0 || c.b <= 0) cell = "n/a"; else cell = (g >= 0 ? "+" : "") + g.toFixed(1) + "%"; }
        }
        var cls = cell.indexOf("-") === 0 ? "neg" : (cell !== "—" && cell !== "n/a" ? "pos" : "");
        h += "<td class='" + cls + "'>" + cell + "</td>";
      });
      h += "</tr>";
    });
    return h + "</tbody></table></div>";
  }
  function dataTable(cfg, series, periods) {
    var h = "<div class='table-wrap'><table class='ch-data'><thead><tr><th>Series</th>";
    periods.labels.forEach(function (l) { h += "<th>" + l + "</th>"; });
    h += "</tr></thead><tbody>";
    series.forEach(function (s) {
      h += "<tr><td><span class='ch-dot' style='background:" + s.color + "'></span>" + s.label + "</td>";
      s.vals.forEach(function (v) { h += "<td>" + fmtVal(v, s.unit, cfg.basis) + "</td>"; });
      h += "</tr>";
    });
    return h + "</tbody></table></div>";
  }

  /* ---------- titles ---------- */
  function chartTitle(cfg) {
    var ms = cfg.dtype === "mkt" ? ["Share price"] : cfg.metrics.map(function (k) { return MMAP[k].label; });
    var t = ms.join(" + ");
    t += " · " + (cfg.period === "Q" ? "quarterly" : "annual");
    if (cfg.basis === "pctrev") t += " · % of revenue"; else if (cfg.basis === "indexed") t += " · indexed"; else if (cfg.basis === "yoy") t += " · YoY %";
    return t;
  }

  /* ---------- left panel ---------- */
  function seg(opts, cur, fn) {
    return "<div class='ch-seg'>" + opts.map(function (o) { return "<button class='" + (cur === o[0] ? "active" : "") + "' onclick=\"" + fn + "('" + o[0] + "')\">" + o[1] + "</button>"; }).join("") + "</div>";
  }
  function metricSelect(cfg) {
    var grps = {}; METRICS.forEach(function (m) { (grps[m.grp] = grps[m.grp] || []).push(m); });
    var opt = "<option value=''>+ add metric…</option>";
    Object.keys(grps).forEach(function (g) {
      opt += "<optgroup label='" + g + "'>";
      grps[g].forEach(function (m) { if (cfg.period === "Q" && !m.q) return; if (cfg.metrics.indexOf(m.k) < 0) opt += "<option value='" + m.k + "'>" + m.label + "</option>"; });
      opt += "</optgroup>";
    });
    return "<select class='ch-msel' onchange=\"chAddMetric(this.value);this.value=''\">" + opt + "</select>";
  }
  function companySelect(cfg) {
    var opt = "<option value=''>+ Add</option>";
    Object.keys(CF()).sort().forEach(function (t) { if (cfg.companies.indexOf(t) < 0) opt += "<option value='" + t + "'>" + t + "</option>"; });
    return "<select class='ch-csel' onchange=\"chAddCompany(this.value);this.value=''\">" + opt + "</select>";
  }
  function controls(cfg) {
    var h = "<div class='ch-ctrls'>";
    h += "<div class='ch-lbl'>Companies</div><div class='ch-chips'>";
    cfg.companies.forEach(function (t, i) { h += "<span class='ch-chip'><span class='ch-dot' style='background:" + COLORS[i % COLORS.length] + "'></span>" + t + " <b onclick=\"chDelCompany('" + t + "')\">×</b></span>"; });
    h += companySelect(cfg) + "</div>";
    h += "<div class='ch-lbl'>Data type</div>" + seg([["fund", "Fundamentals"], ["mkt", "Market data"]], cfg.dtype, "chSetDtype");
    if (cfg.dtype === "fund") {
      h += "<div class='ch-lbl'>Metrics</div><div class='ch-chips'>";
      cfg.metrics.forEach(function (k) { h += "<span class='ch-chip'>" + MMAP[k].label + " <b onclick=\"chDelMetric('" + k + "')\">×</b></span>"; });
      h += "</div>" + metricSelect(cfg);
    }
    h += "<div class='ch-lbl'>Period</div>" + seg([["A", "Annual"], ["Q", "Quarterly"]], cfg.period, "chSetPeriod");
    h += "<div class='ch-lbl'>Range</div><select class='ch-rsel' onchange=\"chSetRange(this.value)\">" +
      [["2", "2 years"], ["5", "5 years"], ["10", "10 years"], ["max", "Max"]].map(function (o) { return "<option value='" + o[0] + "'" + (String(cfg.range) === o[0] ? " selected" : "") + ">" + o[1] + "</option>"; }).join("") + "</select>";
    h += "<div class='ch-lbl'>Chart</div>" + seg([["lines", "Lines"], ["bars", "Bars"], ["area", "Area"]], cfg.type, "chSetType");
    h += "<div class='ch-lbl'>Basis</div><div class='ch-seg ch-seg-wrap'>";
    [["abs", "Absolute"], ["pctrev", "% of revenue"], ["indexed", "Indexed"], ["yoy", "YoY %"]].forEach(function (o) {
      h += "<button class='" + (cfg.basis === o[0] ? "active" : "") + "' onclick=\"chSetBasis('" + o[0] + "')\">" + o[1] + "</button>";
    });
    h += "</div>";
    h += "<div class='ch-toggles'>";
    [["labels", "Labels", "chTogLabels"], ["cagr", "CAGR", "chTogCagr"], ["table", "Table", "chTogTable"], ["aggregate", "Aggregate", "chTogAggregate"]].forEach(function (o) {
      h += "<div class='ch-tog'><span>" + o[1] + "</span>" + seg([["0", "Off"], ["1", "On"]], cfg[o[0]] ? "1" : "0", o[2]) + "</div>";
    });
    h += "</div>";
    return h + "</div>";
  }

  /* ---------- render ---------- */
  window.renderCharts = function () {
    if (!Object.keys(CF()).length) { el("charts-container").innerHTML = "<p style='padding:20px'>No data.</p>"; return; }
    if (!charts.length) { charts.push(newChart()); sel = charts[0].id; }
    renderPanel(); renderCanvas();
  };
  function renderPanel() {
    var p = el("charts-panel"); if (!p) return;
    var h = "<button class='ch-add' onclick='chAdd()'>+ Add chart</button>";
    charts.forEach(function (c, i) {
      var on = c.id === sel;
      h += "<div class='ch-item " + (on ? "open" : "") + "'><div class='ch-item-h' onclick=\"chSelToggle(" + c.id + ")\"><span class='ch-num'>" + (i + 1) + "</span> " + chartTitle(c) + "</div>";
      if (on) h += controls(c);
      h += "</div>";
    });
    p.innerHTML = h;
  }
  function renderCanvas() {
    var c = el("charts-container"); if (!c) return;
    var h = "";
    charts.forEach(function (cfg, i) {
      var periods = periodsOf(cfg), series = buildSeries(cfg, periods);
      h += "<div class='ch-tile'><div class='ch-tile-h'><span class='ch-num'>" + (i + 1) + "</span> " + chartTitle(cfg) +
        "<button class='ch-x' onclick='chDel(" + cfg.id + ")' title='Remove'>×</button></div>";
      h += legendHtml(series);
      h += "<div class='ch-svg'>" + renderSVG(cfg, series, periods) + "</div>";
      h += "<div class='ch-src'>Source: SEC EDGAR (annual/quarterly, US$) — the data behind the Investment Case &amp; Earnings Review tabs." + (cfg.dtype === "mkt" ? " Market data: split-adjusted price history." : "") + "</div>";
      if (cfg.cagr) h += cagrTable(cfg, series, periods);
      if (cfg.table) h += dataTable(cfg, series, periods);
      h += "</div>";
    });
    c.innerHTML = h;
    if (window.attachTips) window.attachTips(c);
  }
  function curr() { for (var i = 0; i < charts.length; i++) if (charts[i].id === sel) return charts[i]; return null; }
  function reRender() { renderPanel(); renderCanvas(); }

  window.chAdd = function () { var c = newChart(); charts.push(c); sel = c.id; reRender(); };
  window.chDel = function (id) { charts = charts.filter(function (c) { return c.id !== id; }); if (sel === id) sel = charts.length ? charts[0].id : null; reRender(); };
  window.chSelToggle = function (id) { sel = (sel === id ? null : id); reRender(); };
  window.chAddCompany = function (t) { var c = curr(); if (c && t && c.companies.indexOf(t) < 0) { c.companies.push(t); reRender(); } };
  window.chDelCompany = function (t) { var c = curr(); if (c) { c.companies = c.companies.filter(function (x) { return x !== t; }); reRender(); } };
  window.chAddMetric = function (k) { var c = curr(); if (c && k && c.metrics.indexOf(k) < 0) { c.metrics.push(k); reRender(); } };
  window.chDelMetric = function (k) { var c = curr(); if (c && c.metrics.length > 1) { c.metrics = c.metrics.filter(function (x) { return x !== k; }); reRender(); } };
  window.chSetDtype = function (v) { var c = curr(); if (c) { c.dtype = v; reRender(); } };
  window.chSetRange = function (v) { var c = curr(); if (c) { c.range = (v === "max" ? "max" : +v); reRender(); } };
  window.chSetBasis = function (v) { var c = curr(); if (c) { c.basis = v; reRender(); } };
  window.chSetPeriod = function (v) { var c = curr(); if (c) { c.period = v; if (v === "Q") c.metrics = c.metrics.filter(function (k) { return MMAP[k] && MMAP[k].q; }); if (!c.metrics.length) c.metrics = ["revenue"]; reRender(); } };
  window.chSetType = function (v) { var c = curr(); if (c) { c.type = v; reRender(); } };
  window.chTogLabels = function (v) { var c = curr(); if (c) { c.labels = (v === "1"); reRender(); } };
  window.chTogCagr = function (v) { var c = curr(); if (c) { c.cagr = (v === "1"); reRender(); } };
  window.chTogTable = function (v) { var c = curr(); if (c) { c.table = (v === "1"); reRender(); } };
  window.chTogAggregate = function (v) { var c = curr(); if (c) { c.aggregate = (v === "1"); reRender(); } };
})();
