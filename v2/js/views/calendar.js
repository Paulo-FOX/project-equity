/* FOX Hub v2 — aba CALENDAR. Porta do renderCalendar da v1 (estava dentro do app.js) — mesma regra:
   grade seg–sex de 4 semanas + "mais adiante", Confirmed/Expected (Bloomberg EXPECTED_REPORT_DT), auto-limpeza
   pelo relógio do navegador. Diferença: a reação do último print vem do manifest (er_rx) — não precisa carregar
   os 53 er_*.js só para o tooltip. */
(function () {
  "use strict";
  var EQ = window.EQ;
  var MO = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  var DOW = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  var MS = 86400000;
  function toD(s) { return new Date(s + "T00:00:00"); }
  function iso(d) { return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }

  function render(c) {
    var cal = window.EQ_CAL || {}, evs = cal.events || [];
    if (!evs.length) { c.innerHTML = '<div class="cal-wrap"><p class="cal-empty">No calendar data yet.</p></div>'; return; }
    var todayLocal = iso(new Date());
    var past = evs.filter(function (e) { return e.date < todayLocal; });
    evs = evs.filter(function (e) { return e.date >= todayLocal; });
    if (!evs.length) { c.innerHTML = '<div class="cal-wrap"><p class="cal-empty">Sem prints futuros no dado atual — rodar o build do calendário.</p></div>'; return; }
    var head = '<div class="fx-ph"><div><h1>Earnings Calendar</h1><p>Next earnings date per covered company · <b>Bloomberg EXPECTED_REPORT_DT</b> (official source) · updates daily · as of ' + (cal.as_of || "") +
      '</p><p><span class="cal-legend"><span class="cal-st cal-st-c">Confirmed</span> = ≤3 semanas do print (heurística sobre a data BBG; grandes nomes conferidos vs anúncio da empresa) · <span class="cal-st cal-st-e">Expected</span> = estimativa Bloomberg por padrão histórico' +
      (past.length ? ' · <span class="cal-past-note">' + past.length + " print(s) já reportado(s) ocultos — ver a aba Company/ER</span>" : "") + "</span></p></div></div>";
    var byDate = {};
    evs.forEach(function (e) { (byDate[e.date] = byDate[e.date] || []).push(e); });
    function chip(e) {
      var deep = EQ.coverage.has(e.ticker), info = EQ.coverage.info(e.ticker), rx = info && info.er_rx;
      var tip = e.name + " · " + (e.status === "Confirmed" ? "Confirmed" : "Expected (est. BBG)") +
        (rx ? " · últ. print " + (rx.q || "") + ": " + (rx.pct > 0 ? "+" : "") + rx.pct.toFixed(1) + "% EOD" : (e.last && e.last !== "None" ? " · último: " + e.last : ""));
      return '<span class="calw-chip' + (e.status === "Confirmed" ? " c" : " x") + (deep ? " link" : "") + '" data-eqtip="' + tip.replace(/"/g, "&quot;") + '"' +
        (deep ? " onclick=\"openCompanyER('" + e.ticker + "')\"" : "") + ">" + e.ticker + "</span>";
    }
    var t0 = toD(todayLocal), monday = new Date(t0.getTime() - ((t0.getDay() + 6) % 7) * MS), horizon = new Date(monday.getTime() + 28 * MS), grid = "";
    for (var w = 0; w < 4; w++) {
      var ws = new Date(monday.getTime() + w * 7 * MS), we = new Date(ws.getTime() + 4 * MS), n = 0, cells = "";
      for (var k = 0; k < 5; k++) {
        var dd = new Date(ws.getTime() + k * MS), di = iso(dd), list = byDate[di] || [];
        n += list.length;
        cells += '<div class="calw-day' + (di === todayLocal ? " today" : (di < todayLocal ? " past" : "")) + '"><div class="calw-dh">' + DOW[dd.getDay()] + " <b>" + dd.getDate() + "</b>" +
          (di === todayLocal ? ' <span class="calw-today">hoje</span>' : "") + '</div><div class="calw-cell">' + list.map(chip).join("") + "</div></div>";
      }
      var wkend = [5, 6].map(function (x) {
        var d2 = new Date(ws.getTime() + x * MS);
        return (byDate[iso(d2)] || []).map(function (e) { return '<span class="calw-wk-note">' + DOW[d2.getDay()] + " " + d2.getDate() + "</span>" + chip(e); }).join("");
      }).join("");
      grid += '<div class="calw-wklbl">' + MO[ws.getMonth()].slice(0, 3) + " " + ws.getDate() + " – " + MO[we.getMonth()].slice(0, 3) + " " + we.getDate() +
        (w === 0 ? " · <b>this week</b>" : (w === 1 ? " · next week" : "")) + (n ? ' <span class="calw-count">' + n + " print" + (n > 1 ? "s" : "") + "</span>" : "") + "</div>" +
        '<div class="calw-grid">' + cells + "</div>" + (wkend ? '<div class="calw-wkend">Fim de semana: ' + wkend + "</div>" : "");
    }
    var later = evs.filter(function (e) { return toD(e.date) >= horizon; });
    if (later.length) {
      var lg = {}, lo = [];
      later.forEach(function (e) { var m = e.date.slice(0, 7); if (!lg[m]) { lg[m] = []; lo.push(m); } lg[m].push(e); });
      grid += '<div class="calw-later-h">Mais adiante</div>' + lo.map(function (m) {
        var byD = {}, ds = [];
        lg[m].forEach(function (e) { if (!byD[e.date]) { byD[e.date] = []; ds.push(e.date); } byD[e.date].push(e); });
        return '<div class="cal-month-h">' + MO[+m.slice(5, 7) - 1] + " " + m.slice(0, 4) + '</div><div class="calw-later">' + ds.map(function (d) {
          var x = toD(d); return '<span class="calw-ld"><b>' + DOW[x.getDay()] + " " + x.getDate() + "</b> " + byD[d].map(chip).join("") + "</span>";
        }).join("") + "</div>";
      }).join("");
    }
    c.innerHTML = head + '<fx-card class="fx-gap" source="Bloomberg EXPECTED_REPORT_DT · Expected = estimativa (est.)"><div class="cal-wrap">' + grid + "</div></fx-card>";
  }

  EQ.tabs.calendar = {
    mount: function (r, root) {
      root.innerHTML = '<div class="fx-body"><main class="fx-main fx-wide"><div class="fx-inner" id="calendar-container">' + EQ.ui.loading("Carregando calendário…") + "</div></main></div>";
      EQ.loadAll(["js/tooltip.js", "data/calendar.js"]).then(function () { render(document.getElementById("calendar-container")); })
        .catch(function (e) { document.getElementById("calendar-container").innerHTML = EQ.ui.error(e.message); });
    }
  };
})();
