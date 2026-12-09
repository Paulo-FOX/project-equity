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
    pollSecs: 120,         // nosso tier FMP nao aceita lista com virgula (402) -> chamadas single em rodizio
    coreSet: { AAPL: 1, MSFT: 1, GOOGL: 1, AMZN: 1, NVDA: 1, META: 1, TSLA: 1, TSM: 1 },
    rotN: 5                // 5 rotativos por tick (120s) + core. SÓ busca em PREGÃO (07-Ago: cota FMP é
                           // janela móvel 24h — poll fora de pregão só cobre equities = desperdício puro)
  };
  try {
    if (window.FMP_LIVE && window.FMP_LIVE.key) {
      CFG.key = String(window.FMP_LIVE.key).trim();
      if (window.FMP_LIVE.base) CFG.base = window.FMP_LIVE.base;
      if (window.FMP_LIVE.pollSecs) CFG.pollSecs = window.FMP_LIVE.pollSecs;
    }
    // ponte local do Terminal Bloomberg (bbg_live_server.py) — só existe no site LOCAL
    // (window.FMP_LIVE vem do live_config.js gitignored; público nem tenta localhost)
    if (window.FMP_LIVE) {
      CFG.bridge = window.FMP_LIVE.bridge || "http://127.0.0.1:8195";
    }
  } catch (e) {}

  var STATE = { on: false, quotes: {}, ts: null, timer: null, anchors: null, tick: 0, src: null };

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

  // tickers extras (só local, de um arquivo que não é publicado) — só a ponte BBG
  // busca (batch sem cota); o FMP fica no universo da Home p/ não queimar a janela de 24h
  function bookSyms() {
    var out = [];
    try {
      var P2 = window.EQ_PORTFOLIO;
      if (!P2 || !P2.dates || !P2.dates.length) return out;
      var b = P2.books[P2.dates[P2.dates.length - 1]];
      (b.positions || []).forEach(function (p) {
        if (p.section !== "CASH" && /^[A-Z]{1,6}$/.test(p.asset)) out.push(p.asset);
      });
    } catch (e) {}
    return out;
  }
  function bridgeSyms() {
    var seen = {}, out = [];
    symList().concat(BENCH).concat(bookSyms()).forEach(function (t) {
      if (!seen[t]) { seen[t] = 1; out.push(t); }
    });
    return out;
  }

  // benchmarks intraday p/ o Portfolio Live (SPX via "SPX Index" na ponte BBG / ^GSPC no FMP)
  var BENCH = ["SPX", "ACWI"];
  var FMP_SYM = { SPX: "^GSPC" };

  function parseOne(j) {
    var it = Array.isArray(j) ? j[0] : j;
    if (!it || !it.symbol || it.price == null) return null;
    var pct = (it.changePercentage != null) ? it.changePercentage
      : (it.changesPercentage != null) ? it.changesPercentage
      : (it.change != null && it.previousClose > 0) ? it.change / it.previousClose * 100 : null;
    // Δ absoluto do dia (para o P&L intradiário do Portfolio LIVE: qty × chg)
    var chg = (it.change != null) ? +it.change
      : (it.previousClose > 0) ? it.price - it.previousClose
      : (pct != null) ? it.price * (+pct) / (100 + (+pct)) : null;
    var sym = String(it.symbol).toUpperCase();
    if (sym === "^GSPC") sym = "SPX";
    return { sym: sym, price: it.price, chgPct: (pct != null ? +pct : null), chg: chg };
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

  function commit(got) {
    if (!got) return;                            // nada veio → mantém baked/último bom
    STATE.on = true;
    STATE.ts = Date.now();
    if (typeof window.renderHomeTable === "function") window.renderHomeTable();
    if (typeof window.renderPortfolioLive === "function") window.renderPortfolioLive();
    updateBadge();
  }

  function fetchFmp() {
    if (!CFG.key || typeof fetch !== "function") return;
    var syms = tickSyms().concat(BENCH);
    if (!syms.length) return;
    var jobs = syms.map(function (t) {
      var url = CFG.base + "/quote?symbol=" + encodeURIComponent(FMP_SYM[t] || t) + "&apikey=" + CFG.key;
      return fetch(url, { cache: "no-store" })
        .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
        .then(parseOne)
        .catch(function () { return null; });    // 402/429/rede → pula o símbolo, mantém o último bom
    });
    Promise.all(jobs).then(function (res) {
      var got = 0;
      res.forEach(function (q) {
        if (q) { STATE.quotes[q.sym] = { price: q.price, chgPct: q.chgPct, chg: q.chg }; got++; }
      });
      if (got) STATE.src = "FMP";
      commit(got);
    });
  }

  function fetchNow() {
    if (typeof fetch !== "function") return;
    // 1º a ponte do Terminal Bloomberg (batch, sem cota, real-time); 2º o FMP (rotação)
    if (CFG.bridge) {
      fetch(CFG.bridge + "/quotes?symbols=" + encodeURIComponent(bridgeSyms().join(",")), { cache: "no-store" })
        .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
        .then(function (list) {
          if (!Array.isArray(list) || !list.length) throw new Error("vazio");
          var got = 0;
          list.forEach(function (j) {
            var q = parseOne(j);
            if (q) { STATE.quotes[q.sym] = { price: q.price, chgPct: q.chgPct, chg: q.chg }; got++; }
          });
          if (!got) throw new Error("sem parse");
          STATE.src = (list[0] && list[0].src) || "BBG";      // ponte BBG local ou proxy Yahoo ("YF")
          commit(got);
        })
        .catch(function () {                     // ponte parada / Terminal deslogado → FMP
          if (STATE.src === "BBG") STATE.src = null;
          fetchFmp();
        });
    } else {
      fetchFmp();
    }
  }

  function updateBadge() {
    var el = document.getElementById("live-badge");
    if (!el) return;
    if (STATE.on && STATE.ts) {
      var t = new Date(STATE.ts);
      el.innerHTML = ' · <span style="color:#2563EB">●</span> live' + (STATE.src === "BBG" ? " <b>BBG</b>" : "") + " " + t.toTimeString().slice(0, 8) +
        (sessionOpen() ? "" : ' <span style="color:#9CA3AF">(US closed)</span>');
    } else if (CFG.key) {
      el.innerHTML = ' · <span style="color:#9CA3AF">○ connecting…</span>';
    } else {
      el.innerHTML = "";
    }
  }

  function start() {
    if ((!CFG.key && !CFG.bridge) || typeof fetch !== "function") { STATE.on = false; return; }
    stop();
    updateBadge();
    fetchNow();                                  // um pull imediato (fora de pregão: último print)
    STATE.tick = 0;
    // cadência: 30s em pregão; fora, 1 a cada 4 ticks (120s) — e nunca em aba escondida
    STATE.timer = setInterval(function () {
      STATE.tick++;
      // SÓ em pregão US: nosso universo é 100% equity — fora de sessão o preço não muda
      // e o poll queimava a cota móvel de 24h do FMP de madrugada (lição de 07-Ago).
      // EXCEÇÃO: enquanto a 1ª cotação não chegou (cota 429 / rede no load), re-tenta
      // 1x a cada 4 ticks (~8 min) mesmo fora de pregão — senão fica preso em "conectando".
      var due = sessionOpen() || (!STATE.on && STATE.tick % 4 === 0);
      if (due && visible()) fetchNow();
      else updateBadge();
    }, CFG.pollSecs * 1000);
    try {
      document.addEventListener("visibilitychange", function () {
        if (visible() && (CFG.key || CFG.bridge)) fetchNow();
      });
    } catch (e) {}
  }
  function stop() { if (STATE.timer) { clearInterval(STATE.timer); STATE.timer = null; } }

  window.LiveQuotes = {
    cfg: CFG, state: STATE,
    overlay: overlay, derive: derive,
    start: start, stop: stop, fetchNow: fetchNow,
    sessionOpen: sessionOpen,
    enabled: function () { return !!(CFG.key || CFG.bridge); }
  };

  // auto-start depois do load (dados da home já carregados)
  if (document.readyState === "complete" || document.readyState === "interactive") {
    setTimeout(start, 400);
  } else {
    window.addEventListener("DOMContentLoaded", function () { setTimeout(start, 400); });
  }
})();
