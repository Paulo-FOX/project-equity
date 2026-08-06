/* live-quotes.js — overlay de preço REAL-TIME para a tabela da Home (padrão da referência).
 *
 * DESLIGADO por padrão. Liga quando data/live_config.js define window.FMP_LIVE = {key:"..."}
 * (gerado por market-data/gen_live_config.py a partir do ~/.fmp_config.json — mesma chave do EOD).
 *
 * DESIGN (copiado da referência): o feed fornece só o PREÇO live (+ o Δ intradiário, direto do FMP).
 * Todas as outras colunas — 5D / 30D / YTD / Fwd P/E / Mkt Cap — são RECOMPUTADAS no cliente a partir
 * de ÂNCORAS derivadas UMA vez do arquivo diário (data/home.js), preservando a metodologia
 * Bloomberg/EDGAR do snapshot. 1D fica o da última sessão LIQUIDADA (não é sobreposto).
 * Sem chave, sem rede ou fora do ar: a tabela renderiza os valores baked byte a byte (zero regressão).
 */
(function () {
  "use strict";

  // KRX (Samsung, SK hynix): FMP US-only no nosso tier → sempre baked. Índices idem (símbolo ^ difere).
  var EXEMPT = { SAMSUNG: 1, SKHYNIX: 1 };

  var CFG = {
    base: "https://financialmodelingprep.com/stable",
    key: "",
    pollSecs: 45,          // nosso tier FMP nao aceita lista com virgula (402) -> chamadas single em rodizio
    coreSet: { AAPL: 1, MSFT: 1, GOOGL: 1, AMZN: 1, NVDA: 1, META: 1, TSLA: 1, TSM: 1 },
    rotN: 8                // além do core, 8 tickers por tick em round-robin (universo inteiro a cada ~4-5 min)
  };
  try {
    if (window.FMP_LIVE && window.FMP_LIVE.key) {
      CFG.key = String(window.FMP_LIVE.key).trim();
      if (window.FMP_LIVE.base) CFG.base = window.FMP_LIVE.base;
      if (window.FMP_LIVE.pollSecs) CFG.pollSecs = window.FMP_LIVE.pollSecs;
    }
  } catch (e) {}

  var STATE = { on: false, quotes: {}, ts: null, timer: null, anchors: null, tick: 0 };

  function baked() {
    var H = window.EQ_HOME || {};
    return H.rows || [];
  }

  // âncoras por ticker, do snapshot diário (uma vez)
  function anchors() {
    if (STATE.anchors) return STATE.anchors;
    var A = {};
    baked().forEach(function (d) {
      var p = d.price;
      if (p == null || !(p > 0)) return;
      A[d.ticker] = {
        p0: p,
        shares: (d.mktcap != null && d.mktcap > 0) ? d.mktcap / p : null,
        ntmEps: (d.fwd_pe != null && d.fwd_pe > 0) ? p / d.fwd_pe : null,
        ref5: (d.d5 != null) ? p / (1 + d.d5 / 100) : null,
        ref30: (d.d30 != null) ? p / (1 + d.d30 / 100) : null,
        refYtd: (d.ytd != null) ? p / (1 + d.ytd / 100) : null
      };
    });
    STATE.anchors = A;
    return A;
  }

  function derive(t) {
    if (!STATE.on || EXEMPT[t]) return null;
    var q = STATE.quotes[t];
    if (!q || q.price == null || !(q.price > 0)) return null;
    var A = anchors()[t];
    if (!A) return null;
    var p = q.price, o = { price: p, _live: true };
    o.live_delta = (q.chgPct != null) ? q.chgPct : null;
    o.d5 = (A.ref5 != null) ? (p / A.ref5 - 1) * 100 : null;
    o.d30 = (A.ref30 != null) ? (p / A.ref30 - 1) * 100 : null;
    o.ytd = (A.refYtd != null) ? (p / A.refYtd - 1) * 100 : null;
    if (A.ntmEps != null) o.fwd_pe = p / A.ntmEps;
    if (A.shares != null) o.mktcap = A.shares * p;
    return o;
  }

  // merge não-mutante da sobreposição live num row baked
  function overlay(t, d) {
    var o = derive(t);
    if (!o) return d;
    var m = {}, k;
    for (k in d) if (d.hasOwnProperty(k)) m[k] = d[k];
    for (k in o) if (o.hasOwnProperty(k)) m[k] = o[k];
    return m;
  }

  // pregão US via relógio de NY (DST por conta do Intl)
  function sessionOpen() {
    try {
      var parts = new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", weekday: "short", hour: "numeric", minute: "numeric", hour12: false }).formatToParts(new Date());
      var o = {};
      parts.forEach(function (x) { o[x.type] = x.value; });
      var DOW = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
      var dow = DOW[o.weekday], h = ((+o.hour) % 24) + (+o.minute) / 60;
      if (dow === 0 || dow === 6) return false;
      return h >= 9.5 && h < 16;
    } catch (e) { return true; }
  }
  function visible() {
    try { return document.visibilityState !== "hidden"; } catch (e) { return true; }
  }

  function symList() {
    var out = [];
    baked().forEach(function (d) {
      if (!d.is_index && !EXEMPT[d.ticker]) out.push(d.ticker);
    });
    return out;
  }

  function parseOne(j) {
    var it = Array.isArray(j) ? j[0] : j;
    if (!it || !it.symbol || it.price == null) return null;
    var pct = (it.changePercentage != null) ? it.changePercentage
      : (it.changesPercentage != null) ? it.changesPercentage
      : (it.change != null && it.previousClose > 0) ? it.change / it.previousClose * 100 : null;
    return { sym: String(it.symbol).toUpperCase(), price: it.price, chgPct: (pct != null ? +pct : null) };
  }

  var _rot = 0;
  function tickSyms() {
    // core (Mag7+TSM) todo tick + janela rotativa do resto do universo
    var all = symList(), core = [], rest = [];
    all.forEach(function (t) { (CFG.coreSet[t] ? core : rest).push(t); });
    if (!rest.length) return core;
    var out = core.slice();
    for (var i = 0; i < Math.min(CFG.rotN, rest.length); i++) {
      out.push(rest[(_rot + i) % rest.length]);
    }
    _rot = (_rot + CFG.rotN) % rest.length;
    return out;
  }

  function fetchNow() {
    if (!CFG.key || typeof fetch !== "function") return;
    var syms = tickSyms();
    if (!syms.length) return;
    var jobs = syms.map(function (t) {
      var url = CFG.base + "/quote?symbol=" + encodeURIComponent(t) + "&apikey=" + CFG.key;
      return fetch(url, { cache: "no-store" })
        .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
        .then(parseOne)
        .catch(function () { return null; });    // 402/429/rede → pula o símbolo, mantém o último bom
    });
    Promise.all(jobs).then(function (res) {
      var got = 0;
      res.forEach(function (q) {
        if (q) { STATE.quotes[q.sym] = { price: q.price, chgPct: q.chgPct }; got++; }
      });
      if (!got) return;                          // nada veio → mantém baked/último bom
      STATE.on = true;
      STATE.ts = Date.now();
      if (typeof window.renderHomeTable === "function") window.renderHomeTable();
      updateBadge();
    });
  }

  function updateBadge() {
    var el = document.getElementById("live-badge");
    if (!el) return;
    if (STATE.on && STATE.ts) {
      var t = new Date(STATE.ts);
      el.innerHTML = ' · <span style="color:#2563EB">●</span> live ' + t.toTimeString().slice(0, 8) +
        (sessionOpen() ? "" : ' <span style="color:#9CA3AF">(US closed)</span>');
    } else if (CFG.key) {
      el.innerHTML = ' · <span style="color:#9CA3AF">○ connecting…</span>';
    } else {
      el.innerHTML = "";
    }
  }

  function start() {
    if (!CFG.key || typeof fetch !== "function") { STATE.on = false; return; }
    stop();
    updateBadge();
    fetchNow();                                  // um pull imediato (fora de pregão: último print)
    STATE.tick = 0;
    // cadência: 30s em pregão; fora, 1 a cada 4 ticks (120s) — e nunca em aba escondida
    STATE.timer = setInterval(function () {
      STATE.tick++;
      var due = sessionOpen() || (STATE.tick % 4 === 0);
      if (due && visible()) fetchNow();
    }, CFG.pollSecs * 1000);
    try {
      document.addEventListener("visibilitychange", function () {
        if (visible() && CFG.key) fetchNow();
      });
    } catch (e) {}
  }
  function stop() { if (STATE.timer) { clearInterval(STATE.timer); STATE.timer = null; } }

  window.LiveQuotes = {
    cfg: CFG, state: STATE,
    overlay: overlay, derive: derive,
    start: start, stop: stop, fetchNow: fetchNow,
    sessionOpen: sessionOpen,
    enabled: function () { return !!CFG.key; }
  };

  // auto-start depois do load (dados da home já carregados)
  if (document.readyState === "complete" || document.readyState === "interactive") {
    setTimeout(start, 400);
  } else {
    window.addEventListener("DOMContentLoaded", function () { setTimeout(start, 400); });
  }
})();
