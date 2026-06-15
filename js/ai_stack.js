/* ============================================================
   AI STACK — "from sand to software" (vertical slice)
   Renders: intro + 8-step glance strip + Chapter 1 (narrative +
   legible SVG figures + interactive transistor) + the 11-link
   chain map (FOX-covered pills + op-income pool per link, live).
   Data: window.AI_STACK (data/ai_stack.js). Live mktcap: EQ_HOME.
   ============================================================ */
(function () {
  function el(id) { return document.getElementById(id); }
  var NAVY = "#1b3454", BLUE = "#2855A8", AMBER = "#f59e0b", INK = "#33415a", MUT = "#6b7a90", LINE = "#c9d4e3";

  /* ---------- live helpers ---------- */
  function homeRow(t) {
    var H = window.EQ_HOME || {}; var rows = H.rows || [];
    for (var i = 0; i < rows.length; i++) if (rows[i].ticker === t) return rows[i];
    return null;
  }
  function fmtB(v) {
    if (v == null) return "—";
    var a = Math.abs(v);
    if (a >= 1000) return "$" + (v / 1000).toFixed(1) + "T";
    return "$" + v.toFixed(v >= 100 ? 0 : 1) + "B";
  }
  function mcapB(t) { var r = homeRow(t); return r && r.mktcap ? r.mktcap / 1e9 : null; }

  /* ---------- pools per stage ---------- */
  function stagePools(st) {
    var covOI = 0, hasCov = false, estOI = 0, hasEst = false, mc = 0, hasMc = false;
    st.members.forEach(function (m) {
      if (m.uncovered) {
        if (typeof m.est_opinc === "number") { estOI += m.est_opinc; hasEst = true; }
      } else if (!m.secondary) {              // primário só (evita dupla contagem)
        if (m.fin && typeof m.fin.opinc_b === "number") { covOI += m.fin.opinc_b; hasCov = true; }
        var mm = mcapB(m.t); if (mm != null) { mc += mm; hasMc = true; }
      }
    });
    return { covOI: hasCov ? covOI : null, estOI: hasEst ? estOI : null, mc: hasMc ? mc : null };
  }

  /* ============================================================
     LEGIBLE SVG FIGURES  (clean, labeled, navy/amber palette)
     ============================================================ */
  function arrow(x) {
    return '<g stroke="' + BLUE + '" stroke-width="2" fill="none">' +
      '<line x1="' + x + '" y1="70" x2="' + (x + 38) + '" y2="70"/>' +
      '<polyline points="' + (x + 30) + ',64 ' + (x + 38) + ',70 ' + (x + 30) + ',76"/></g>';
  }
  function lbl(x, y, t, sub) {
    var s = '<text x="' + x + '" y="' + y + '" text-anchor="middle" font-size="13" font-weight="700" fill="' + NAVY + '">' + t + '</text>';
    if (sub) s += '<text x="' + x + '" y="' + (y + 16) + '" text-anchor="middle" font-size="11" fill="' + MUT + '">' + sub + '</text>';
    return s;
  }

  // Fig 1 — Quartz -> 11-nines silicon -> ingot -> 300mm wafer
  function figWafers() {
    var s = '<svg viewBox="0 0 760 170" width="100%" style="max-width:760px">';
    // quartz (mountains)
    s += '<g transform="translate(20,30)"><polygon points="0,80 35,10 55,45 75,15 110,80" fill="#e7edf6" stroke="' + NAVY + '" stroke-width="1.5"/>' +
      '<polygon points="35,10 45,30 25,30" fill="#cfdbed"/></g>';
    s += lbl(85, 145, "Quartz (SiO₂)", "mined quartz rock");
    s += arrow(150);
    // pure silicon (furnace/beaker)
    s += '<g transform="translate(205,28)"><rect x="10" y="20" width="70" height="62" rx="6" fill="#f4f8fd" stroke="' + NAVY + '" stroke-width="1.5"/>' +
      '<rect x="22" y="6" width="14" height="20" fill="#dbe6f5" stroke="' + NAVY + '"/><rect x="54" y="6" width="14" height="20" fill="#dbe6f5" stroke="' + NAVY + '"/>' +
      '<circle cx="32" cy="58" r="9" fill="' + AMBER + '"/><circle cx="52" cy="50" r="7" fill="' + AMBER + '"/><circle cx="46" cy="66" r="6" fill="#fbbf24"/></g>';
    s += lbl(250, 145, "11-nines silicon", "99.999999999% pure");
    s += arrow(305);
    // ingot (cylinder)
    s += '<g transform="translate(360,24)"><ellipse cx="45" cy="14" rx="22" ry="9" fill="#dbe6f5" stroke="' + NAVY + '" stroke-width="1.5"/>' +
      '<path d="M23 14 V78 a22 9 0 0 0 44 0 V14" fill="#eef3fa" stroke="' + NAVY + '" stroke-width="1.5"/>' +
      '<line x1="45" y1="-6" x2="45" y2="6" stroke="' + NAVY + '" stroke-width="2"/></g>';
    s += lbl(405, 145, "Single-crystal ingot", "one flawless lattice, ~2m");
    s += arrow(460);
    // wafers (discs)
    s += '<g transform="translate(515,30)"><ellipse cx="30" cy="50" rx="16" ry="40" fill="#e3ebf7" stroke="' + NAVY + '" stroke-width="1.5"/>' +
      '<circle cx="95" cy="50" r="42" fill="#eef3fa" stroke="' + NAVY + '" stroke-width="1.5"/><circle cx="95" cy="88" r="3" fill="' + NAVY + '"/>' +
      '<g stroke="' + LINE + '" stroke-width="0.8">' +
      '<line x1="60" y1="50" x2="130" y2="50"/><line x1="95" y1="9" x2="95" y2="91"/>' +
      '<line x1="68" y1="28" x2="122" y2="72"/><line x1="68" y1="72" x2="122" y2="28"/></g></g>';
    s += lbl(610, 145, "300mm wafers", "the canvas every chip uses");
    s += '</svg>';
    return s;
  }

  // Fig 2 — EUV beam path: CO2 laser -> tin -> mirrors -> mask -> wafer
  function figEUV() {
    var s = '<svg viewBox="0 0 760 230" width="100%" style="max-width:760px">';
    // laser box
    s += '<rect x="20" y="150" width="92" height="34" rx="5" fill="' + NAVY + '"/><text x="66" y="172" text-anchor="middle" font-size="12" font-weight="700" fill="#fff">CO₂ laser</text>';
    // tin droplets
    s += '<g fill="' + MUT + '"><circle cx="150" cy="120" r="3"/><circle cx="150" cy="132" r="3"/><circle cx="150" cy="144" r="3"/><circle cx="150" cy="156" r="3"/></g>';
    s += '<rect x="135" y="92" width="30" height="18" rx="3" fill="#eef3fa" stroke="' + NAVY + '"/><text x="150" y="105" text-anchor="middle" font-size="10" fill="' + NAVY + '">tin</text>';
    // plasma flash
    s += '<g transform="translate(150,158)"><circle r="9" fill="' + AMBER + '"/><g stroke="' + AMBER + '" stroke-width="2"><line x1="-14" y1="0" x2="14" y2="0"/><line x1="0" y1="-14" x2="0" y2="14"/><line x1="-10" y1="-10" x2="10" y2="10"/><line x1="-10" y1="10" x2="10" y2="-10"/></g></g>';
    // beam (laser to plasma)
    s += '<line x1="112" y1="167" x2="150" y2="158" stroke="' + AMBER + '" stroke-width="3"/>';
    // beam path to mirrors (dashed amber)
    s += '<g stroke="' + AMBER + '" stroke-width="2" stroke-dasharray="5 4" fill="none">' +
      '<line x1="158" y1="152" x2="300" y2="70"/><line x1="320" y1="70" x2="470" y2="120"/><line x1="490" y1="120" x2="600" y2="60"/></g>';
    // mirrors
    s += '<g fill="' + NAVY + '">' +
      '<rect x="300" y="58" width="22" height="9" rx="3" transform="rotate(28 311 62)"/>' +
      '<rect x="468" y="113" width="22" height="9" rx="3" transform="rotate(-30 479 117)"/></g>';
    s += '<text x="370" y="50" text-anchor="middle" font-size="11" fill="' + MUT + '">mirrors — smoothest objects ever made</text>';
    // mask (reticle)
    s += '<rect x="585" y="40" width="60" height="16" rx="2" fill="#eef3fa" stroke="' + NAVY + '" stroke-width="1.5"/>' +
      '<g stroke="' + NAVY + '" stroke-width="1.5"><line x1="598" y1="48" x2="606" y2="48"/><line x1="614" y1="44" x2="614" y2="52"/><line x1="624" y1="48" x2="632" y2="48"/></g>';
    s += '<text x="615" y="32" text-anchor="middle" font-size="11" font-weight="700" fill="' + NAVY + '">the mask: the chip design</text>';
    // projected beam to wafer
    s += '<polygon points="600,58 632,58 660,150 572,150" fill="' + AMBER + '" opacity="0.18"/>';
    // wafer stage
    s += '<ellipse cx="616" cy="158" rx="58" ry="12" fill="#eef3fa" stroke="' + NAVY + '" stroke-width="1.5"/>';
    s += '<text x="616" y="190" text-anchor="middle" font-size="11" fill="' + MUT + '">wafer on a stage moving</text><text x="616" y="204" text-anchor="middle" font-size="11" fill="' + MUT + '">with sub-nm precision</text>';
    // throughput note
    s += '<text x="150" y="206" text-anchor="middle" font-size="10.5" fill="' + MUT + '">50,000 droplets/sec,</text><text x="150" y="219" text-anchor="middle" font-size="10.5" fill="' + MUT + '">each zapped twice → 13.5nm light</text>';
    s += '</svg>';
    return s;
  }

  // Fig 3 — Deposit -> Pattern -> Etch -> Measure loop
  function figLoop() {
    function box(x, y, w, title, sub, hot) {
      var stroke = hot ? AMBER : NAVY;
      return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="56" rx="7" fill="#fff" stroke="' + stroke + '" stroke-width="' + (hot ? 2.4 : 1.6) + '"/>' +
        '<text x="' + (x + w / 2) + '" y="' + (y + 24) + '" text-anchor="middle" font-size="13" font-weight="700" fill="' + NAVY + '">' + title + '</text>' +
        '<text x="' + (x + w / 2) + '" y="' + (y + 42) + '" text-anchor="middle" font-size="10.5" fill="' + MUT + '">' + sub + '</text>';
    }
    var s = '<svg viewBox="0 0 760 250" width="100%" style="max-width:760px">';
    s += box(40, 24, 180, "1 · Deposit", "lay down a film, atoms thick", false);
    s += box(540, 24, 180, "2 · Pattern (litho)", "print circuit · ASML EUV", true);
    s += box(540, 170, 180, "3 · Etch", "carve what light exposed", false);
    s += box(40, 170, 180, "4 · Measure", "check every layer · KLA", false);
    // arrows clockwise
    s += '<g stroke="' + BLUE + '" stroke-width="2.2" fill="none">' +
      '<line x1="220" y1="52" x2="532" y2="52"/><polyline points="524,46 532,52 524,58"/>' +
      '<line x1="630" y1="80" x2="630" y2="162"/><polyline points="624,154 630,162 636,154"/>' +
      '<line x1="540" y1="198" x2="228" y2="198"/><polyline points="236,192 228,198 236,204"/>' +
      '<line x1="130" y1="162" x2="130" y2="80"/><polyline points="124,88 130,80 136,88"/></g>';
    s += '<text x="380" y="120" text-anchor="middle" font-size="13" font-weight="700" fill="' + NAVY + '">one wafer goes around this loop</text>';
    s += '<text x="380" y="140" text-anchor="middle" font-size="13" font-weight="700" fill="' + AMBER + '">~hundreds of times</text>';
    s += '<text x="380" y="160" text-anchor="middle" font-size="10.5" fill="' + MUT + '">50-100+ stacked layers · 1,000+ process steps</text>';
    s += '</svg>';
    return s;
  }

  /* ---------- reusable horizontal bars ---------- */
  function svgBarsH(items, opts) {
    opts = opts || {};
    var max = opts.max || Math.max.apply(null, items.map(function (i) { return i.val || 0; })) || 1;
    var rowH = 32, top = 8, padL = opts.padL || 168, padR = 92, w = 760, bw = w - padL - padR;
    var h = top + items.length * rowH + 6;
    var s = '<svg viewBox="0 0 ' + w + ' ' + h + '" width="100%" style="max-width:760px">';
    items.forEach(function (it, i) {
      var y = top + i * rowH;
      var len = Math.max((it.val / max) * bw, 2);
      s += '<text x="' + (padL - 8) + '" y="' + (y + 20) + '" text-anchor="end" font-size="12" font-weight="600" fill="' + NAVY + '">' + it.label + '</text>';
      s += '<rect x="' + padL + '" y="' + (y + 7) + '" width="' + len + '" height="18" rx="3" fill="' + (it.color || BLUE) + '"' + (it.hatch ? ' opacity="0.42"' : '') + '/>';
      s += '<text x="' + (padL + len + 7) + '" y="' + (y + 20) + '" font-size="11.5" font-weight="700" fill="' + (it.color || NAVY) + '">' + (it.disp != null ? it.disp : it.val) + '</text>';
    });
    return s + '</svg>';
  }

  // Ch2 — CPU vs GPU cores
  function figCpuGpu() {
    var s = '<svg viewBox="0 0 760 212" width="100%" style="max-width:760px">';
    s += '<rect x="20" y="18" width="330" height="150" rx="10" fill="#f4f8fd" stroke="' + NAVY + '" stroke-width="1.5"/>';
    [[55, 42], [195, 42], [55, 104], [195, 104]].forEach(function (p, i) {
      s += '<rect x="' + p[0] + '" y="' + p[1] + '" width="120" height="50" rx="6" fill="' + NAVY + '"/><text x="' + (p[0] + 60) + '" y="' + (p[1] + 30) + '" text-anchor="middle" font-size="11.5" font-weight="700" fill="#fff">big core ' + (i + 1) + '</text>';
    });
    s += lbl(185, 192, "CPU — a few powerful cores", "brilliant at one thing after another");
    s += '<rect x="410" y="18" width="330" height="150" rx="10" fill="#f4f8fd" stroke="' + NAVY + '" stroke-width="1.5"/>';
    var gx = 430, gy = 30, sz = 18, gap = 4;
    for (var r = 0; r < 6; r++) for (var c = 0; c < 13; c++) s += '<rect x="' + (gx + c * (sz + gap)) + '" y="' + (gy + r * (sz + gap)) + '" width="' + sz + '" height="' + sz + '" rx="2" fill="' + BLUE + '"/>';
    s += lbl(575, 192, "GPU — thousands of simple cores", "all multiplying at once — what AI needs");
    return s + '</svg>';
  }

  // Ch2 — memory latency ladder (HTML table)
  function figMemLatency() {
    var rows = [
      ["Registers / on-chip cache", "inside the GPU die", "~1-20 ns", 6],
      ["HBM (stacked memory)", "millimeters away, on the package", "~100s of ns", 22],
      ["Another server's memory", "across the network", "~microseconds", 45],
      ["SSD storage", "in the same server", "~100 microseconds", 68],
      ["Another datacenter", "across the country", "~tens of ms", 100],
    ];
    var h = '<table class="ais-tbl"><thead><tr><th>Where the data lives</th><th>Distance</th><th>Real latency</th></tr></thead><tbody>';
    rows.forEach(function (r) {
      h += '<tr><td><b>' + r[0] + '</b></td><td>' + r[1] + '</td><td><span class="ais-lat" style="width:' + r[3] + '%"></span>' + r[2] + '</td></tr>';
    });
    return h + '</tbody></table><div class="ais-cap" style="margin-bottom:0">Illustrative: a core starved of data is expensive idle capex — which is why HBM is stacked millimeters from the GPU and why the memory makers sit inside the chain.</div>';
  }

  // Ch3 — datacenter: megawatts -> tokens
  function figDatacenter() {
    var layers = [
      ["Power & grid", "VRT·ETN·GEV", AMBER], ["Cooling", "Vertiv", AMBER],
      ["Compute · GPU racks", "NVDA·AMD", NAVY], ["Networking", "ANET·AVGO·CSCO", NAVY],
      ["Cloud", "MSFT·GOOGL·AMZN·ORCL", BLUE], ["Models", "OpenAI·Anthropic·META", BLUE],
      ["Apps", "CRM·NOW·PLTR", "#0d9488"],
    ];
    var w = 760, colW = 90, gap = 6, x0 = 36, s = '<svg viewBox="0 0 ' + w + ' 200" width="100%" style="max-width:760px">';
    // beam
    s += '<rect x="20" y="150" width="720" height="10" rx="5" fill="url(#beam)"/>';
    s += '<defs><linearGradient id="beam"><stop offset="0" stop-color="' + AMBER + '"/><stop offset="1" stop-color="#0d9488"/></linearGradient></defs>';
    s += '<text x="20" y="180" font-size="11.5" font-weight="700" fill="' + AMBER + '">⚡ Megawatts in</text>';
    s += '<text x="740" y="180" text-anchor="end" font-size="11.5" font-weight="700" fill="#0d9488">Tokens out →</text>';
    layers.forEach(function (L, i) {
      var x = x0 + i * (colW + gap);
      s += '<rect x="' + x + '" y="26" width="' + colW + '" height="104" rx="7" fill="#fff" stroke="' + L[2] + '" stroke-width="1.6"/>';
      s += '<text x="' + (x + colW / 2) + '" y="60" text-anchor="middle" font-size="11" font-weight="700" fill="' + NAVY + '">' + L[0].split(" · ").join(" ") + '</text>';
      // wrap who
      L[1].split("·").forEach(function (n, j) { s += '<text x="' + (x + colW / 2) + '" y="' + (80 + j * 13) + '" text-anchor="middle" font-size="9" fill="' + MUT + '">' + n + '</text>'; });
      s += '<line x1="' + (x + colW / 2) + '" y1="130" x2="' + (x + colW / 2) + '" y2="150" stroke="' + L[2] + '" stroke-width="1.5"/>';
    });
    return s + '</svg>';
  }

  // Ch3 — scale-up vs scale-out
  function figScaleUpOut() {
    var s = '<svg viewBox="0 0 760 150" width="100%" style="max-width:760px">';
    s += '<rect x="20" y="20" width="330" height="110" rx="10" fill="#eef3fa" stroke="' + NAVY + '" stroke-width="1.6"/>';
    s += '<text x="185" y="46" text-anchor="middle" font-size="13" font-weight="800" fill="' + NAVY + '">SCALE-UP — inside one rack</text>';
    s += '<text x="185" y="70" text-anchor="middle" font-size="11.5" fill="' + INK + '">NVLink: 72 GPUs act as ONE</text>';
    s += '<text x="185" y="90" text-anchor="middle" font-size="11.5" fill="' + INK + '">1.8 TB/s per GPU · 130 TB/s total</text>';
    s += '<text x="185" y="112" text-anchor="middle" font-size="10.5" fill="' + MUT + '">Nvidia NVLink / NVSwitch — proprietary</text>';
    s += '<text x="382" y="78" text-anchor="middle" font-size="12" font-weight="800" fill="' + AMBER + '">≈18×</text><text x="382" y="93" text-anchor="middle" font-size="9" fill="' + MUT + '">bandwidth</text>';
    s += '<rect x="412" y="20" width="330" height="110" rx="10" fill="#fff" stroke="' + NAVY + '" stroke-width="1.6"/>';
    s += '<text x="577" y="46" text-anchor="middle" font-size="13" font-weight="800" fill="' + NAVY + '">SCALE-OUT — between racks</text>';
    s += '<text x="577" y="70" text-anchor="middle" font-size="11.5" fill="' + INK + '">800G fabric stitches tens of thousands</text>';
    s += '<text x="577" y="90" text-anchor="middle" font-size="11.5" fill="' + INK + '">Ethernet (ANET·AVGO) vs InfiniBand (NVDA)</text>';
    s += '<text x="577" y="112" text-anchor="middle" font-size="10.5" fill="' + MUT + '">the contested layer · optics: COHR · retime: Astera</text>';
    return s + '</svg>';
  }

  // Ch4 — training loop
  function figTrainLoop() {
    var s = '<svg viewBox="0 0 760 190" width="100%" style="max-width:760px">';
    s += '<rect x="280" y="40" width="200" height="62" rx="9" fill="' + NAVY + '"/><text x="380" y="68" text-anchor="middle" font-size="12.5" font-weight="700" fill="#fff">billions of weights</text><text x="380" y="86" text-anchor="middle" font-size="11" fill="#cfe0f5">= the model</text>';
    s += '<text x="60" y="66" font-size="12" font-weight="700" fill="' + NAVY + '">words in →</text>';
    s += '<line x1="150" y1="71" x2="278" y2="71" stroke="' + BLUE + '" stroke-width="2"/><polyline points="270,65 278,71 270,77" fill="none" stroke="' + BLUE + '" stroke-width="2"/>';
    s += '<line x1="482" y1="71" x2="610" y2="71" stroke="' + BLUE + '" stroke-width="2"/><polyline points="602,65 610,71 602,77" fill="none" stroke="' + BLUE + '" stroke-width="2"/>';
    s += '<text x="700" y="66" text-anchor="end" font-size="12" font-weight="700" fill="' + NAVY + '">predict</text><text x="700" y="80" text-anchor="end" font-size="10" fill="' + MUT + '">next word</text>';
    // feedback loop
    s += '<path d="M610 90 q40 50 -40 55 H320 q-80 -5 -40 -55" fill="none" stroke="' + AMBER + '" stroke-width="2" stroke-dasharray="5 4"/><polyline points="288,82 280,92 296,93" fill="none" stroke="' + AMBER + '" stroke-width="2"/>';
    s += '<text x="380" y="158" text-anchor="middle" font-size="11.5" font-weight="700" fill="' + AMBER + '">compare to real text → nudge every weight → repeat, trillions of times</text>';
    s += '<text x="380" y="178" text-anchor="middle" font-size="10.5" fill="' + MUT + '">training = the capex event · the finished weights then run forward cheaply = inference</text>';
    return s + '</svg>';
  }

  // Ch5 — three demand eras
  function figEras() {
    var eras = [
      ["Era 1 · Pre-training", "2020-23", "1×", 14, "one answer per ask"],
      ["Era 2 · Reasoning", "2024-25", "10-100×", 70, "thinks before answering"],
      ["Era 3 · Agents", "2025-", "100-1,000×+", 150, "works for hours, nobody waiting"],
    ];
    var s = '<svg viewBox="0 0 760 210" width="100%" style="max-width:760px">', x0 = 60, colW = 200, gap = 20, base = 150;
    eras.forEach(function (e, i) {
      var x = x0 + i * (colW + gap), bh = e[3];
      s += '<rect x="' + x + '" y="' + (base - bh) + '" width="' + colW + '" height="' + bh + '" rx="6" fill="' + (i === 2 ? AMBER : BLUE) + '" opacity="' + (0.55 + i * 0.22) + '"/>';
      s += '<text x="' + (x + colW / 2) + '" y="' + (base - bh - 8) + '" text-anchor="middle" font-size="14" font-weight="800" fill="' + NAVY + '">' + e[2] + '</text>';
      s += '<text x="' + (x + colW / 2) + '" y="170" text-anchor="middle" font-size="12" font-weight="700" fill="' + NAVY + '">' + e[0] + '</text>';
      s += '<text x="' + (x + colW / 2) + '" y="186" text-anchor="middle" font-size="10.5" fill="' + MUT + '">' + e[1] + ' · ' + e[4] + '</text>';
    });
    s += '<text x="380" y="204" text-anchor="middle" font-size="10" fill="' + MUT + '">tokens consumed per task (illustrative orders of magnitude)</text>';
    return s + '</svg>';
  }

  // Ch5 — price decline (log line)
  function figPriceDecline() {
    var pts = [["Mar 2023", "GPT-4", 36], ["Aug 2024", "GPT-4o", 4], ["2025", "V3/4o-mini", 0.5], ["May 2026", "V4", 0.2]];
    var w = 760, h = 180, x0 = 70, x1 = 700, yT = 24, yB = 130;
    function ly(v) { var lo = Math.log10(0.1), hi = Math.log10(100); return yB - (Math.log10(v) - lo) / (hi - lo) * (yB - yT); }
    var s = '<svg viewBox="0 0 ' + w + ' ' + h + '" width="100%" style="max-width:760px">';
    [0.1, 1, 10, 100].forEach(function (g) { var y = ly(g); s += '<line x1="' + x0 + '" y1="' + y + '" x2="' + x1 + '" y2="' + y + '" stroke="' + LINE + '" stroke-width="1"/><text x="' + (x0 - 6) + '" y="' + (y + 4) + '" text-anchor="end" font-size="10" fill="' + MUT + '">$' + g + '</text>'; });
    var n = pts.length, poly = pts.map(function (p, i) { return (x0 + i * (x1 - x0) / (n - 1)) + "," + ly(p[2]); });
    s += '<polyline points="' + poly.join(" ") + '" fill="none" stroke="' + BLUE + '" stroke-width="2.5"/>';
    pts.forEach(function (p, i) {
      var x = x0 + i * (x1 - x0) / (n - 1), y = ly(p[2]);
      s += '<circle cx="' + x + '" cy="' + y + '" r="4.5" fill="' + NAVY + '"/>';
      s += '<text x="' + x + '" y="' + (y - 10) + '" text-anchor="middle" font-size="11" font-weight="700" fill="' + NAVY + '">$' + p[2] + '</text>';
      s += '<text x="' + x + '" y="152" text-anchor="middle" font-size="10" fill="' + MUT + '">' + p[1] + '</text><text x="' + x + '" y="166" text-anchor="middle" font-size="9.5" fill="' + MUT + '">' + p[0] + '</text>';
    });
    s += '<text x="' + ((x0 + x1) / 2) + '" y="16" text-anchor="middle" font-size="11.5" font-weight="700" fill="' + AMBER + '">≈10× cheaper per year for equivalent quality — $ per million tokens (log)</text>';
    return s + '</svg>';
  }

  // Ch5 — lab revenue ramp
  function figLabRev() {
    var labels = ["End 2023", "End 2024", "End 2025", "Mid 2026"];
    var oai = [2, 6, 20, 25], ant = [0.1, 1, 9, 47];
    var w = 760, h = 200, x0 = 50, x1 = 690, yT = 24, yB = 150, max = 50;
    function px(i) { return x0 + i * (x1 - x0) / 3; } function py(v) { return yB - v / max * (yB - yT); }
    var s = '<svg viewBox="0 0 ' + w + ' ' + h + '" width="100%" style="max-width:760px">';
    [0, 10, 20, 30, 40, 50].forEach(function (g) { var y = py(g); s += '<line x1="' + x0 + '" y1="' + y + '" x2="' + x1 + '" y2="' + y + '" stroke="' + LINE + '"/><text x="' + (x0 - 6) + '" y="' + (y + 4) + '" text-anchor="end" font-size="10" fill="' + MUT + '">$' + g + 'B</text>'; });
    function line(arr, col, nm) {
      var poly = arr.map(function (v, i) { return px(i) + "," + py(v); });
      var t = '<polyline points="' + poly.join(" ") + '" fill="none" stroke="' + col + '" stroke-width="2.6"/>';
      arr.forEach(function (v, i) { t += '<circle cx="' + px(i) + '" cy="' + py(v) + '" r="4" fill="' + col + '"/>'; });
      var li = arr.length - 1; t += '<text x="' + (px(li) + 6) + '" y="' + (py(arr[li]) + 4) + '" font-size="11.5" font-weight="700" fill="' + col + '">' + nm + ' $' + arr[li] + 'B</text>';
      return t;
    }
    s += line(oai, MUT, "OpenAI"); s += line(ant, "#D9690E", "Anthropic");
    labels.forEach(function (l, i) { s += '<text x="' + px(i) + '" y="170" text-anchor="middle" font-size="10" fill="' + MUT + '">' + l + '</text>'; });
    s += '<text x="' + ((x0 + x1) / 2) + '" y="16" text-anchor="middle" font-size="11.5" font-weight="700" fill="' + NAVY + '">AI lab revenue — annualized run-rate · Anthropic reportedly passed OpenAI</text>';
    return s + '</svg>';
  }

  // Ch5 — consumer message mix (HTML bars)
  function figConsumerMix() {
    var rows = [["Practical guidance", 29], ["Writing", 24], ["Seeking information", 24], ["Everything else", 19], ["Coding", 4.2]];
    var h = '<div class="ais-mix">';
    rows.forEach(function (r) {
      var hot = r[0] === "Coding";
      h += '<div class="ais-mix-row"><span class="ais-mix-lbl">' + r[0] + '</span><span class="ais-mix-bar"><span style="width:' + (r[1] / 29 * 100) + '%;background:' + (hot ? AMBER : BLUE) + '"></span></span><b>' + r[1] + '%</b></div>';
    });
    return h + '</div><div class="ais-cap" style="margin-bottom:0">73% of consumer use is non-work; <b>coding is just 4.2% of consumer messages — yet the #1 use case in paid enterprise spend</b> (Claude ~42% model share). The mass market is broad and shallow; the money is narrow and deep. Sources: OpenAI/NBER; Menlo Ventures 2025.</div>';
  }

  // Ch7 — op income pool per stage (our data) + Total/AI-weighted toggle
  window.AI_POOL_MODE = "total";
  function poolStageValue(st, mode) {
    var sh = (window.AI_STACK.ai_share) || {}, v = 0, anyCov = false, anyEst = false;
    st.members.forEach(function (m) {
      if (m.secondary) return;
      var base = null;
      if (m.uncovered) { if (typeof m.est_opinc === "number") { base = m.est_opinc; anyEst = true; } }
      else if (m.fin && typeof m.fin.opinc_b === "number") { base = m.fin.opinc_b; anyCov = true; }
      if (base == null) return;
      if (mode === "ai") { var w = sh[m.t]; base = base * (w == null ? 0.3 : w); }
      v += base;
    });
    return { val: v, est: !anyCov && anyEst };
  }
  function poolChartInner() {
    var S = window.AI_STACK, mode = window.AI_POOL_MODE, items = [];
    S.stages.forEach(function (st) {
      var p = poolStageValue(st, mode);
      items.push({ label: st.short, val: Math.max(p.val, 0), disp: fmtB(p.val) + (p.est ? " est" : ""), color: p.est ? "#b06a2c" : (mode === "ai" ? BLUE : NAVY), hatch: p.est });
    });
    items.sort(function (a, b) { return b.val - a.val; });
    return svgBarsH(items, {});
  }
  window.aiPoolMode = function (m) {
    window.AI_POOL_MODE = m; var n = el("ais-pool-chart"); if (n) n.innerHTML = poolChartInner();
    var tabs = document.querySelectorAll(".ais-pool-tab"); for (var j = 0; j < tabs.length; j++) tabs[j].classList.toggle("on", tabs[j].getAttribute("data-m") === m);
  };
  function figPoolChart() {
    return '<div class="ais-pool-tabs"><button class="ais-pool-tab on" data-m="total" onclick="aiPoolMode(\'total\')">Total op income</button>' +
      '<button class="ais-pool-tab" data-m="ai" onclick="aiPoolMode(\'ai\')">AI-weighted (editorial)</button></div>' +
      '<div id="ais-pool-chart">' + poolChartInner() + '</div>' +
      '<div class="ais-cap" style="margin-bottom:0"><b>Total</b> = full company operating income (latest FY, our EDGAR) at each name\'s primary link — NOT AI-attributable. <b>AI-weighted</b> = the same pool × an editorial FOX share of each name\'s op income attributable to the AI buildout (NVDA 0.95, TSM 0.6, MSFT 0.25…) — judgment, not a reported figure. Solid = covered; amber/hatched = uncovered (sourced est).</div>';
  }

  // Ch7 — capex cascade
  function figCapexCascade() {
    var cols = [
      ["$700B", "big-4 capex\nguided 2026", NAVY],
      ["60% / 25% / 15%", "compute /\npower / land", BLUE],
      ["NVDA $300B\nAVGO $43B\nAMD $17B", "chip-vendor\nrun-rates", BLUE],
      ["TSMC $33B\nHBM $15-20B", "flows\nupstream", "#0d9488"],
      ["Equipment\n$52-56B/yr", "TSMC reinvests\n(ASML·AMAT·Lam·KLA)", "#0d9488"],
    ];
    var w = 760, cw = 132, gap = 24, x0 = 14, s = '<svg viewBox="0 0 ' + w + ' 150" width="100%" style="max-width:760px">';
    cols.forEach(function (c, i) {
      var x = x0 + i * (cw + gap);
      s += '<rect x="' + x + '" y="30" width="' + cw + '" height="76" rx="8" fill="#fff" stroke="' + c[2] + '" stroke-width="1.6"/>';
      c[0].split("\n").forEach(function (t, j) { s += '<text x="' + (x + cw / 2) + '" y="' + (54 + j * 15) + '" text-anchor="middle" font-size="11.5" font-weight="700" fill="' + NAVY + '">' + t + '</text>'; });
      c[1].split("\n").forEach(function (t, j) { s += '<text x="' + (x + cw / 2) + '" y="' + (120 + j * 12) + '" text-anchor="middle" font-size="9" fill="' + MUT + '">' + t + '</text>'; });
      if (i < cols.length - 1) s += '<text x="' + (x + cw + gap / 2) + '" y="72" text-anchor="middle" font-size="16" fill="' + BLUE + '">→</text>';
    });
    return s + '</svg>';
  }

  // Ch7 — investment as % of US GDP
  function figGdpBars() {
    return svgBarsH([
      { label: "Railroads (1880s)", val: 6.0, disp: "6.0%", color: MUT },
      { label: "AI datacenters 2026E", val: 2.2, disp: "2.2%", color: AMBER },
      { label: "AI datacenters 2025", val: 1.2, disp: "1.2%", color: AMBER },
      { label: "Telecom/dotcom (~2000)", val: 1.1, disp: "1.1%", color: MUT },
      { label: "Apollo (1966 peak)", val: 0.8, disp: "0.8%", color: MUT },
    ], { padL: 150 }) + '<div class="ais-cap" style="margin-bottom:0">Investment as ~% of US GDP at the buildout\'s peak. Already matching the 2000 telecom peak, still short of the railroads. 92% of H1-2025 US GDP growth came from info-processing investment (Furman/Harvard).</div>';
  }

  // Ch8 — bottleneck ladder (lead times, months)
  function figBottlenecks() {
    return svgBarsH([
      { label: "GPU: wafer → ship", val: 7.5, disp: "~6-9 mo", color: BLUE },
      { label: "HBM line expansion", val: 15, disp: "~12-18 mo", color: BLUE },
      { label: "EUV tool delivery", val: 18, disp: "~16-20 mo", color: BLUE },
      { label: "Datacenter shell", val: 24, disp: "~18-30 mo", color: BLUE },
      { label: "Grid transformer", val: 42, disp: "~2.5-4+ yr", color: AMBER },
      { label: "Gas turbine", val: 48, disp: "~4 yr (sold to '29-30)", color: AMBER },
      { label: "Power interconnection", val: 60, disp: "~2-6 yr — the long pole", color: AMBER },
      { label: "Greenfield leading-edge fab", val: 57, disp: "~4.5-5 yr", color: MUT },
    ], { padL: 168 });
  }

  /* ---------- interactive: flip a transistor ---------- */
  window.AI_TR = false;
  window.aiFlipTransistor = function () { window.AI_TR = !window.AI_TR; var n = el("ai-tr-svg"); if (n) n.innerHTML = transistorSVG(); var b = el("ai-tr-bit"); if (b) { b.textContent = window.AI_TR ? "1" : "0"; b.style.background = window.AI_TR ? AMBER : "#e7edf6"; b.style.color = window.AI_TR ? "#fff" : MUT; } };
  function transistorSVG() {
    var on = window.AI_TR;
    var s = "";
    // source / drain plates + channel
    s += '<rect x="60" y="92" width="300" height="34" rx="4" fill="#eef3fa" stroke="' + NAVY + '" stroke-width="1.5"/>';
    s += '<rect x="60" y="60" width="70" height="30" rx="4" fill="' + NAVY + '"/><text x="95" y="80" text-anchor="middle" font-size="12" font-weight="700" fill="#fff">source</text>';
    s += '<rect x="290" y="60" width="70" height="30" rx="4" fill="' + NAVY + '"/><text x="325" y="80" text-anchor="middle" font-size="12" font-weight="700" fill="#fff">drain</text>';
    // gate
    s += '<rect x="175" y="40" width="70" height="28" rx="4" fill="' + (on ? AMBER : NAVY) + '"/><text x="210" y="59" text-anchor="middle" font-size="12" font-weight="700" fill="#fff">gate</text>';
    // channel current
    if (on) {
      s += '<rect x="130" y="103" width="160" height="12" rx="6" fill="' + AMBER + '" opacity="0.55"/>';
      s += '<g fill="' + AMBER + '"><circle cx="150" cy="109" r="4"/><circle cx="190" cy="109" r="4"/><circle cx="230" cy="109" r="4"/><circle cx="270" cy="109" r="4"/></g>';
      s += '<text x="210" y="150" text-anchor="middle" font-size="11" fill="' + INK + '">gate voltage ON → current flows source→drain</text>';
    } else {
      s += '<text x="210" y="150" text-anchor="middle" font-size="11" fill="' + MUT + '">no voltage → channel closed → no current</text>';
    }
    return s;
  }

  /* ---------- pills ---------- */
  function pill(m) {
    if (m.uncovered) {
      var v = (typeof m.est_opinc === "number") ? (" · " + fmtB(m.est_opinc) + " est") : (m.private ? " · private" : "");
      return '<span class="ais-pill ais-pill-unc" title="' + (m.est_note || "").replace(/"/g, "&quot;") + '">' + (m.name || m.t) + v + '</span>';
    }
    var r = homeRow(m.t);
    var nm = (r && r.name) || (window.EQ_OV && window.EQ_OV[m.t] && window.EQ_OV[m.t].name) || m.t;
    var oi = m.fin && typeof m.fin.opinc_b === "number" ? (" · " + fmtB(m.fin.opinc_b)) : "";
    var sec = m.secondary ? ' ais-pill-sec" title="Counted at its primary stage' : '"';
    return '<span class="ais-pill ais-pill-cov' + (m.secondary ? ' ais-pill-sec' : '') + '" title="' + (m.note ? m.note.replace(/"/g, "&quot;") : nm) + '" onclick="openCompany(\'' + m.t + '\')">' +
      m.t + (m.secondary ? ' ↗' : oi) + '</span>';
  }

  /* ---------- a chain stage card ---------- */
  function stageCard(st) {
    var p = stagePools(st);
    var poolHtml = "";
    if (p.covOI != null) poolHtml += '<span class="ais-pool-cov">Covered op income: <b>' + fmtB(p.covOI) + '</b></span>';
    if (p.estOI != null) poolHtml += '<span class="ais-pool-est">+ ' + fmtB(p.estOI) + ' est (uncovered)</span>';
    if (p.mc != null) poolHtml += '<span class="ais-pool-mc">Covered mkt cap (live): <b>' + fmtB(p.mc) + '</b></span>';
    var str = st.structure || {};
    return '<div class="ais-stage" id="ais-' + st.id + '">' +
      '<div class="ais-stage-head"><span class="ais-stage-name">' + st.name + '</span>' +
      '<span class="ais-stage-struct">' + (str.label || "") + '</span></div>' +
      '<div class="ais-what">' + st.what + '</div>' +
      '<div class="ais-hook">' + st.hook + '</div>' +
      '<div class="ais-struct"><b>Share:</b> ' + (str.share || "—") + '<br><b>Moat:</b> ' + (str.moat || "—") +
      '<br><b>Barrier:</b> ' + (str.barrier || "—") + '<br><span class="ais-src">Source: ' + (str.src || "—") + '</span></div>' +
      '<div class="ais-pills">' + st.members.map(pill).join("") + '</div>' +
      '<div class="ais-pool">' + poolHtml + '</div></div>';
  }

  /* ---------- precision + moe (static visuals) ---------- */
  function widgetPrecision() {
    var b = [["TF32", 1.20, 1], ["FP16 / BF16", 2.25, 1.9], ["FP8", 4.50, 3.8], ["FP4", 9.00, 7.5]];
    var h = '<div class="ais-widget"><div class="ais-widget-h">HALVE THE BITS, DOUBLE THE SPEED</div><div class="ais-mix">';
    b.forEach(function (r) {
      var hot = r[0] === "FP4";
      h += '<div class="ais-mix-row"><span class="ais-mix-lbl">' + r[0] + '</span><span class="ais-mix-bar"><span style="width:' + (r[1] / 9 * 100) + '%;background:' + (hot ? AMBER : BLUE) + '"></span></span><b>' + r[1].toFixed(2) + ' PF</b></div>';
    });
    return h + '</div><div class="ais-cap" style="margin-bottom:0">Same B200 silicon, different number format — each step down the ladder roughly doubles throughput. FP4 = 7.5× the throughput of TF32 (dense). Nvidia\'s marquee "20 petaFLOPS" is the FP4 figure with sparsity. Source: NVIDIA B200 datasheet.</div></div>';
  }
  function widgetMoe() {
    var s = '<div class="ais-widget"><div class="ais-widget-h">STORE A LOT, COMPUTE A LITTLE — DeepSeek-V3</div>';
    s += '<svg viewBox="0 0 760 70" width="100%" style="max-width:760px"><rect x="10" y="14" width="740" height="34" rx="6" fill="#dbe6f5"/>' +
      '<rect x="10" y="14" width="' + (740 * 37 / 671) + '" height="34" rx="6" fill="' + AMBER + '"/>' +
      '<text x="' + (10 + 740 * 37 / 671 + 8) + '" y="36" font-size="12" font-weight="700" fill="' + NAVY + '">active per token: 37B (6%)</text>' +
      '<text x="744" y="36" text-anchor="end" font-size="12" font-weight="700" fill="' + NAVY + '">671B stored</text></svg>';
    return s + '<div class="ais-cap" style="margin-bottom:0">671B of knowledge for the per-token compute of a 37B model — total params set what it KNOWS, active params set what each token COSTS. The falling active/total ratio is why capability and inference cost stopped moving together after 2024.</div></div>';
  }

  /* ---------- interactive: binary adder ---------- */
  window.AI_ADD = { a: 5, b: 3 };
  function bitsOf(n, len) { var s = []; for (var i = len - 1; i >= 0; i--) s.push((n >> i) & 1); return s; }
  function adderRender() {
    var A = window.AI_ADD, sum = A.a + A.b;
    function row(label, val, which, len) {
      var h = '<div class="ais-add-row"><span class="ais-add-lbl">' + label + '</span>';
      bitsOf(val, len).forEach(function (b, i) {
        var bi = len - 1 - i, cl = which ? ' clk' : '';
        h += '<span class="ais-bit' + (b ? " on" : "") + cl + '"' + (which ? ' onclick="aiAddFlip(\'' + which + '\',' + bi + ')"' : "") + '>' + b + '</span>';
      });
      return h + '</div>';
    }
    return row(String(A.a), A.a, "a", 4) + row("+ " + A.b, A.b, "b", 4) + '<div class="ais-add-sep"></div>' + row("= " + sum, sum, null, 5);
  }
  window.aiAddFlip = function (which, bi) { window.AI_ADD[which] ^= (1 << bi); var n = el("ais-add-body"); if (n) n.innerHTML = adderRender(); };
  function widgetAdder() {
    return '<div class="ais-widget"><div class="ais-widget-h">TRY IT · Add two numbers the way a chip does</div>' +
      '<div id="ais-add-body">' + adderRender() + '</div>' +
      '<div class="ais-cap" style="margin-bottom:0">Click any bit in the top two rows to flip it — the sum is computed purely by transistor logic (gates wired together). An AI chip does this (and multiplication, built from shifted additions) on 4- to 32-bit numbers, trillions of times per second.</div></div>';
  }

  /* ---------- interactive: CPU vs GPU race ---------- */
  window.AI_RACE = null;
  window.aiRaceRun = function () {
    if (window.AI_RACE) { clearInterval(window.AI_RACE); window.AI_RACE = null; }
    var t = 0, cb = el("ais-race-cpu"), gb = el("ais-race-gpu"), st = el("ais-race-st"), gd = el("ais-race-gd");
    if (gb) gb.style.width = "0%"; if (cb) cb.style.width = "0%";
    window.AI_RACE = setInterval(function () {
      t++; var cpu = Math.min(100, t * 6.25);
      if (gb) gb.style.width = "100%"; if (gd) gd.textContent = "done — 1 pass";
      if (cb) cb.style.width = cpu + "%";
      if (st) st.textContent = cpu >= 100 ? "Same work, different shape — the GPU did all 64 at once; the CPU ground through 16 rounds." : "CPU grinding round " + t + " of 16…";
      if (cpu >= 100) { clearInterval(window.AI_RACE); window.AI_RACE = null; }
    }, 130);
  };
  function widgetRace() {
    return '<div class="ais-widget"><div class="ais-widget-h">TRY IT · Race: 64 multiplications</div>' +
      '<div class="ais-race"><div class="ais-race-line"><span class="ais-race-tag">CPU — 4 cores, in turns</span><span class="ais-race-track"><span class="ais-race-fill" id="ais-race-cpu" style="background:' + MUT + '"></span></span></div>' +
      '<div class="ais-race-line"><span class="ais-race-tag">GPU — 64 cores, all at once</span><span class="ais-race-track"><span class="ais-race-fill" id="ais-race-gpu" style="background:' + AMBER + '"></span></span><span class="ais-race-gd" id="ais-race-gd"></span></div></div>' +
      '<button class="ais-btn" onclick="aiRaceRun()">Run</button> <span class="ais-race-st" id="ais-race-st">AI math is millions of independent multiplications — the parallel machine wins by doing them simultaneously, not by being smarter.</span></div>';
  }

  /* ---------- interactive: zoom through a datacenter ---------- */
  window.AI_DC = 0;
  var DC = [
    { n: "GPU", f: ["208 billion transistors (Nvidia B200; 2026 pushes past 300B)", "~$30-50k street price per GPU", "NVLink: 1.8 TB/s chip-to-chip", "HBM stacked mm away — >1 TB/s per stack"] },
    { n: "Server", f: ["8 GPUs acting together", "one chassis, shared power + cooling"] },
    { n: "Rack", f: ["~72 GPUs, liquid-cooled (Nvidia NVL72)", "~120-130 kW — about 10× a classic rack", "NVLink fuses the 72 GPUs into ONE 130 TB/s domain"] },
    { n: "Pod / hall", f: ["10,000+ GPUs on one network", "800G InfiniBand/Ethernet fabric stitches them", "this is the contested networking layer"] },
    { n: "Campus", f: ["100s of MW to 1 GW+ of power", "the power of hundreds of thousands of homes", "power, not chips, sets where & how fast AI gets built"] },
  ];
  function dcBody() { var d = DC[window.AI_DC]; return '<div class="ais-dc-name">' + d.n + '</div><ul class="ais-ul" style="margin:0">' + d.f.map(function (x) { return "<li>" + x + "</li>"; }).join("") + "</ul>"; }
  window.aiDcZoom = function (i) { window.AI_DC = i; var b = el("ais-dc-body"); if (b) b.innerHTML = dcBody(); var tabs = document.querySelectorAll(".ais-dc-tab"); for (var j = 0; j < tabs.length; j++) tabs[j].classList.toggle("on", j === i); };
  function widgetDcZoom() {
    var tabs = DC.map(function (d, i) { return '<button class="ais-dc-tab' + (i === 0 ? " on" : "") + '" onclick="aiDcZoom(' + i + ')">' + d.n + '</button>'; }).join("");
    return '<div class="ais-widget"><div class="ais-widget-h">TRY IT · Zoom through a datacenter</div>' +
      '<div class="ais-dc-tabs">' + tabs + '</div><div id="ais-dc-body" class="ais-dc-bodybox">' + dcBody() + '</div>' +
      '<div class="ais-cap" style="margin-bottom:0">Every level multiplies cost, power and coordination — and each is a different company\'s battleground: chip (NVDA/AMD), interconnect (Astera), rack & switch (Arista, Broadcom), power & cooling (Vertiv), building & fleet (the clouds).</div></div>';
  }

  /* ---------- interactive: train a 2-weight model ---------- */
  window.AI_TRAIN = { w1: 0.30, w2: 0.40 };
  var TR_EX = [[1, 1, 0.5], [2, 1, 1.7], [1, 2, -0.2]];
  function trainErr() { var w = window.AI_TRAIN, e = 0; TR_EX.forEach(function (x) { var p = w.w1 * x[0] + w.w2 * x[1]; e += (p - x[2]) * (p - x[2]); }); return e / TR_EX.length; }
  function trainRows() { var w = window.AI_TRAIN; return TR_EX.map(function (x) { var p = w.w1 * x[0] + w.w2 * x[1]; return '<tr><td>x₁=' + x[0] + ", x₂=" + x[1] + "</td><td>" + x[2].toFixed(1) + "</td><td><b>" + p.toFixed(2) + "</b></td></tr>"; }).join(""); }
  function trainUpdate() {
    var w = window.AI_TRAIN;
    var s1 = el("ais-tr-w1"), s2 = el("ais-tr-w2"); if (s1) s1.value = w.w1; if (s2) s2.value = w.w2;
    var l1 = el("ais-tr-w1l"), l2 = el("ais-tr-w2l"); if (l1) l1.textContent = w.w1.toFixed(2); if (l2) l2.textContent = w.w2.toFixed(2);
    var rows = el("ais-tr-rows"); if (rows) rows.innerHTML = trainRows();
    var er = el("ais-tr-err"); if (er) er.textContent = trainErr().toFixed(3);
  }
  window.aiTrainSet = function (which, v) { window.AI_TRAIN[which] = parseFloat(v); trainUpdate(); };
  window.aiTrainStep = function (n) { var w = window.AI_TRAIN; for (var k = 0; k < n; k++) { var g1 = 0, g2 = 0; TR_EX.forEach(function (x) { var p = w.w1 * x[0] + w.w2 * x[1], d = 2 * (p - x[2]); g1 += d * x[0]; g2 += d * x[1]; }); w.w1 -= 0.03 * g1 / TR_EX.length; w.w2 -= 0.03 * g2 / TR_EX.length; } trainUpdate(); };
  window.aiTrainReset = function () { window.AI_TRAIN = { w1: 0.30, w2: 0.40 }; trainUpdate(); };
  function widgetTrainer() {
    return '<div class="ais-widget"><div class="ais-widget-h">TRY IT · Train a 2-weight model — then let the machine do it</div>' +
      '<div class="ais-tr-sliders"><label>w₁ = <b id="ais-tr-w1l">0.30</b><input type="range" min="-1" max="2" step="0.01" value="0.30" id="ais-tr-w1" oninput="aiTrainSet(\'w1\',this.value)"></label>' +
      '<label>w₂ = <b id="ais-tr-w2l">0.40</b><input type="range" min="-1" max="2" step="0.01" value="0.40" id="ais-tr-w2" oninput="aiTrainSet(\'w2\',this.value)"></label></div>' +
      '<table class="ais-tbl" style="max-width:420px"><thead><tr><th>Example</th><th>Target</th><th>Model says</th></tr></thead><tbody id="ais-tr-rows">' + trainRows() + '</tbody></table>' +
      '<div class="ais-tr-err-wrap">error <span id="ais-tr-err">' + trainErr().toFixed(3) + '</span></div>' +
      '<button class="ais-btn" onclick="aiTrainStep(1)">Train 1 step</button> <button class="ais-btn" onclick="aiTrainStep(25)">Train 25 steps</button> <button class="ais-btn ais-btn-ghost" onclick="aiTrainReset()">Reset</button>' +
      '<div class="ais-cap" style="margin-bottom:0">Drag the sliders and watch the error; or press train — the machine nudges each weight downhill on the error, automatically. A frontier model is THIS, with billions of weights instead of two, each nudged millions of times across a datacenter for months.</div></div>';
  }

  /* ---------- interactive: be the model — pick the next token ---------- */
  var TOK = [["blue", 62], ["clear", 14], ["falling", 7], ["a", 5], ["the", 4], ["grey", 3]];
  window.aiTok = function (t) { var n = el("ais-tok-sentence"); if (n) n.textContent = n.textContent.replace(/ ?…$/, "") + " " + t + " …"; };
  function widgetNextToken() {
    var chips = TOK.map(function (c) { return '<button class="ais-tok-chip" onclick="aiTok(\'' + c[0] + '\')">' + c[0] + ' <span class="ais-tok-prob"><span style="width:' + c[1] + '%"></span></span><i>' + c[1] + '%</i></button>'; }).join("");
    return '<div class="ais-widget"><div class="ais-widget-h">TRY IT · Be the model: pick the next token</div>' +
      '<div class="ais-tok-sentence" id="ais-tok-sentence">The sky is …</div><div class="ais-tok-chips">' + chips + '</div>' +
      '<div class="ais-cap" style="margin-bottom:0">Probabilities here are illustrative — a real model computes them from its weights, for every one of ~100,000 possible tokens, at every single step. That computation, repeated for every word it writes, is inference — the recurring cost of every query.</div></div>';
  }

  /* ---------- chain summary table (Ch6 top) ---------- */
  function chainTable(S) {
    var h = '<div class="ais-tblwrap"><div class="ais-tbl-title">The 11 links at a glance</div><table class="ais-tbl"><thead><tr><th>Link</th><th>Leader & share of its segment</th><th>Structure</th></tr></thead><tbody>';
    S.stages.forEach(function (st) {
      h += '<tr onclick="aiGoStage(\'' + st.id + '\')" style="cursor:pointer"><td><b>' + st.name + '</b></td><td>' + (S.chain_leaders[st.id] || "—") + '</td><td>' + (st.structure.label || "") + '</td></tr>';
    });
    return h + '</tbody></table><div class="ais-cap" style="margin-bottom:0">Concentration at every altitude — but for different reasons: expertise-decades (TSMC, ASML), software ecosystems (CUDA, EDA), qualification cycles (HBM), or sheer capital (cloud). Lock-in is strongest at the bottom of the chain and weakest at the model layer. Click a row to jump to its card.</div></div>';
  }

  /* ---------- block renderer ---------- */
  var FIGS = {
    wafers: figWafers, euv: figEUV, loop: figLoop, cpu_gpu: figCpuGpu, mem_latency: figMemLatency,
    datacenter: figDatacenter, scaleupout: figScaleUpOut, train_loop: figTrainLoop, eras: figEras,
    price_decline: figPriceDecline, lab_rev: figLabRev, consumer_mix: figConsumerMix,
    pool_chart: figPoolChart, capex_cascade: figCapexCascade, gdp_bars: figGdpBars, bottlenecks: figBottlenecks,
  };
  function renderBlock(b) {
    if (b.type === "p") return '<p class="ais-p">' + b.html + '</p>';
    if (b.type === "h3") return '<h3 class="ais-h3">' + b.html + '</h3>';
    if (b.type === "cap") return '<div class="ais-cap">' + b.html + '</div>';
    if (b.type === "ul") return '<ul class="ais-ul">' + b.items.map(function (i) { return "<li>" + i + "</li>"; }).join("") + '</ul>';
    if (b.type === "fig") return '<div class="ais-fig">' + (FIGS[b.fig] ? FIGS[b.fig]() : "") + '</div>';
    if (b.type === "table") {
      var t = b.table, h = '<div class="ais-tblwrap"><div class="ais-tbl-title">' + (t.title || "") + '</div><table class="ais-tbl"><thead><tr>';
      t.cols.forEach(function (c) { h += "<th>" + c + "</th>"; });
      h += "</tr></thead><tbody>";
      t.rows.forEach(function (r) { h += "<tr>" + r.map(function (cell, i) { return i === 0 ? "<td><b>" + cell + "</b></td>" : "<td>" + cell + "</td>"; }).join("") + "</tr>"; });
      return h + "</tbody></table></div>";
    }
    if (b.type === "debate")
      return '<div class="ais-debate"><div class="ais-debate-q"><span class="ais-debate-n">' + b.n + '</span>' + b.q + '</div><div class="ais-debate-r"><b>House read:</b> ' + b.read + '</div>' +
        (b.watch ? '<div class="ais-debate-w"><b>What I watch:</b> ' + b.watch + '</div>' : "") + '</div>';
    if (b.type === "widget" && b.widget === "precision") return widgetPrecision();
    if (b.type === "widget" && b.widget === "moe") return widgetMoe();
    if (b.type === "widget" && b.widget === "adder") return widgetAdder();
    if (b.type === "widget" && b.widget === "race") return widgetRace();
    if (b.type === "widget" && b.widget === "dczoom") return widgetDcZoom();
    if (b.type === "widget" && b.widget === "trainer") return widgetTrainer();
    if (b.type === "widget" && b.widget === "nexttoken") return widgetNextToken();
    if (b.type === "widget" && b.widget === "transistor")
      return '<div class="ais-widget"><div class="ais-widget-h">TRY IT · Flip a transistor</div>' +
        '<div class="ais-tr-wrap"><svg id="ai-tr-svg" viewBox="0 0 420 165" width="100%" style="max-width:420px">' + transistorSVG() + '</svg>' +
        '<div class="ais-tr-side"><div class="ais-tr-bit" id="ai-tr-bit">0</div><div class="ais-tr-cap">the bit</div>' +
        '<button class="ais-btn" onclick="aiFlipTransistor()">Put voltage on the gate</button></div></div>' +
        '<div class="ais-cap">Voltage on the gate opens the channel; current flows source→drain and the bit reads 1. Remove it and it reads 0. A modern AI chip carries 200+ billion of these switches, flipping billions every nanosecond.</div></div>';
    return "";
  }

  /* ---------- sidebar ---------- */
  function renderSidebar(S) {
    var ch = el("aistack-chapters");
    if (ch) ch.innerHTML = S.chapters.map(function (c) {
      var on = c.active ? "" : " ais-ch-soon";
      var click = c.active ? ' onclick="aiGoChapter(\'' + c.id + '\')"' : "";
      return '<button class="nav-btn ais-ch' + on + '"' + click + '><span class="ais-ch-n">' + c.n + '</span>' + c.title + (c.active ? "" : ' <span class="ais-soon">soon</span>') + '</button>';
    }).join("");
    var pl = el("aistack-pool");
    if (pl) {
      var rows = "";
      S.blocks.forEach(function (bl) {
        rows += '<div class="ais-poolbl">' + bl.name.split("—")[0].trim() + '</div>';
        S.stages.filter(function (s) { return s.block === bl.id; }).forEach(function (st) {
          var p = stagePools(st);
          var val = p.covOI != null ? fmtB(p.covOI) : (p.estOI != null ? fmtB(p.estOI) + "*" : "—");
          rows += '<div class="ais-poolrow" onclick="aiGoStage(\'' + st.id + '\')"><span>' + st.short + '</span><b>' + val + '</b></div>';
        });
      });
      pl.innerHTML = rows + '<div class="ais-poolfoot">Op income, latest FY (our EDGAR). * = uncovered est only.</div>';
    }
  }

  window.aiGoChapter = function (id) { var n = el("ais-" + id) || el("ais-block-" + id); if (n) n.scrollIntoView({ behavior: "smooth", block: "start" }); };
  window.aiGoStage = function (id) { var n = el("ais-" + id); if (n) { n.scrollIntoView({ behavior: "smooth", block: "center" }); n.classList.add("ais-flash"); setTimeout(function () { n.classList.remove("ais-flash"); }, 1200); } };

  /* ---------- main render ---------- */
  window.renderAIStack = function () {
    var S = window.AI_STACK; var c = el("aistack-container");
    if (!S || !c) return;
    renderSidebar(S);
    var h = '<div class="ais-main">';
    // header
    h += '<div class="ais-kicker">AI PRIMER — FROM ZERO</div>';
    h += '<h1 class="ais-title">' + S.title + '</h1>';
    h += '<p class="ais-intro">' + S.intro + '</p>';
    // glance strip
    h += '<div class="ais-glance">';
    S.glance.forEach(function (g, i) {
      h += '<div class="ais-glance-step" onclick="aiGoStage(\'' + g.to + '\')">' + g.name + '</div>';
      if (i < S.glance.length - 1) h += '<span class="ais-glance-arrow">→</span>';
    });
    h += '</div><div class="ais-cap">' + S.glance_note + '</div>';
    // chapters in order (chain map = chapter 6)
    var cc = S.chapters_content || {};
    S.chapters.forEach(function (ch) {
      if (ch.id === "chain") {
        h += '<div class="ais-chapter" id="ais-chain"><div class="ais-ch-tag">CHAPTER ' + ch.n + '</div><h2 class="ais-h2">' + ch.title + '</h2>';
        h += '<p class="ais-intro">' + S.chain_intro + '</p>';
        h += chainTable(S);
        S.blocks.forEach(function (bl) {
          h += '<div class="ais-block-head">' + bl.name + '</div><div class="ais-stages">';
          S.stages.filter(function (s) { return s.block === bl.id; }).forEach(function (st) { h += stageCard(st); });
          h += '</div>';
        });
        h += '<div class="ais-cap">' + S.pool_note + '</div></div>';
      } else if (cc[ch.id]) {
        h += '<div class="ais-chapter" id="ais-' + ch.id + '"><div class="ais-ch-tag">CHAPTER ' + ch.n + '</div><h2 class="ais-h2">' + ch.title + '</h2>';
        h += cc[ch.id].map(renderBlock).join("");
        h += '</div>';
      }
    });
    // sources
    h += '<div class="ais-sources"><b>Sources & method.</b> ' + S.sources + '</div>';
    h += '</div>';
    c.innerHTML = h;
  };
})();
