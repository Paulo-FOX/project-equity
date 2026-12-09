// === IC v2 utils - ported from the reference project (Equity Project) ===
// Plotly helpers: mkLayout, auto Y-range, smart data labels (bars labeled,
// lines labeled at endpoints+peak+trough), null-edge clipping, yoy, currency fmt.
// ═══ UTILS ═══════════════════════════════════════════════════════
// Shared utility functions and Plotly base layout used across renderers.
// YoY %: null-safe — returns null (not NaN/Infinity) when the current point, the
// year-ago point, or the year-ago base is missing/zero. A YoY'd series with leading
// nulls (e.g. a metric first disclosed mid-history) thus renders clean leading gaps.
function yoy(arr){return arr.map((v,i)=>{if(i<4)return null;const p=arr[i-4];if(v==null||p==null||p===0)return null;return (v-p)/Math.abs(p)*100;})}
// r1: round to 1 decimal; null/NaN/Infinity all collapse to null so non-finite values
// never reach a Plotly trace (NaN renders as a broken/zero point).
function r1(v){return (v==null||!isFinite(v))?null:Math.round(v*10)/10}
// Per-company display currency. Default USD; SKHYNIX = KRW (₩ trillions). Set at each tab's render entry.
// KRW is the FIRST non-USD name: P&L arrays are stored in the same magnitudes as a USD name (millions-
// equivalent → ₩ billion for SKHYNIX), so fmtB/fmtICB need NO numeric change — only the symbol/words
// differ (s=symbol, m/b/t = millions/billions/trillions suffix, ps = per-share decimals, capDiv = whether
// fmtCapB should ÷1000 to roll $B→$T; KRW shows whole ₩tn with thousands separators instead).
window.__CCY = null;
function ccyFor(company){
  if(company==='SKHYNIX'||company==='SAMSUNG') return {s:'₩', m:'bn', b:'tn', t:'tn', ps:0, capDiv:false};
  // TEL (Tokyo Electron) — JPY-native, ¥-BILLIONS display (P&L lines sit in the hundreds of ¥B, so the ₩-style
  // trillions unit would be too coarse). Values stored in ¥ MILLIONS (USD-millions convention) → fmtICB/1000 → ¥B.
  if(company==='TEL') return {s:'¥', m:'M', b:'B', t:'tn', ps:0, capDiv:false};
  return {s:'$', m:'M', b:'B', t:'T', ps:2, capDiv:true};
}
function ccySet(company){ window.__CCY = ccyFor(company); }
function ccy(){ return window.__CCY || {s:'$', m:'M', b:'B', t:'T', ps:2, capDiv:true}; }
// Price display: USD → "$123.45" (2 decimals); KRW → "₩2,288,000" (no decimals, thousands sep).
function ccyPrice(v){ if(v==null) return null; const c=ccy(); return c.s + (c.capDiv===false ? Math.round(v).toLocaleString('en-US') : v.toFixed(2)); }
// Per-share value display (EPS, dividend, target): USD → "$60.45"; KRW → "₩60,451" (ps=0 decimals).
function ccyPerShare(v){ if(v==null) return null; const c=ccy(); return c.s + v.toLocaleString('en-US',{minimumFractionDigits:c.ps,maximumFractionDigits:c.ps}); }
function fmtB(v){const c=ccy(); return v>=1000 ? c.s+(v/1000).toFixed(1)+c.b : c.s+v+c.m;}
// Adaptive $B / $T from a value already in $B (so small caps render "$15B", mega "$4.56T").
// Currency-aware: KRW (capDiv:false) shows whole ₩tn with thousands separators ("₩1,624tn") since the
// stored ₩tn magnitudes don't roll into a higher unit; USD keeps the existing $B→$T behavior exactly.
function fmtCapB(b){if(b==null)return null; const c=ccy(); if(c.capDiv===false) return c.s+Math.round(b).toLocaleString('en-US')+c.b; return b>=1000?(c.s+(b/1000).toFixed(2)+c.t):(c.s+b.toFixed(0)+c.b);}
// ── liveSnapshot(company) ── single source of truth for the four current figures shown
// across the app (Home table, Company Overview header, Price Action strip, Valuation KPI):
//   price, market cap ($B), EV ($B), NTM forward P/E.
// Price + Mkt Cap + Fwd P/E come from the LIVE feed (window.HOME_MARKET, same as the table);
// EV has no live source, so it = live Mkt Cap + the study's implied net debt (vctx EV − vctx Mkt Cap),
// which keeps EV consistent as Mkt Cap goes live. Everything falls back to valuation_ctx /
// FORWARD_PE_DATA / the weekly close when the live feed lacks a field. Never fabricates.
function liveSnapshot(company){
  const d  = (window.INVESTMENT_CASE_DATA || {})[company];
  const v  = d && d.valuation_ctx;
  const hm = (window.HOME_MARKET && window.HOME_MARKET.data) ? window.HOME_MARKET.data[company] : null;
  let price = null;
  if(v){ if(v.price != null) price = v.price; else { const k = Object.keys(v).find(k => /^price(_|$)/.test(k) && typeof v[k] === 'number'); if(k) price = v[k]; } }
  if(price == null && d && d.stock_price_weekly && d.stock_price_weekly.close && d.stock_price_weekly.close.length) price = d.stock_price_weekly.close[d.stock_price_weekly.close.length-1];
  let mcapB = v ? (v.mkt_cap_b != null ? v.mkt_cap_b : (v.mkt_cap_t != null ? v.mkt_cap_t*1000 : null)) : null;
  let evB   = v ? (v.ev_b != null ? v.ev_b : (v.ev_t != null ? v.ev_t*1000 : null)) : null;
  const netDebtB = (evB != null && mcapB != null) ? (evB - mcapB) : null;
  let priceLive = false;
  if(hm){
    if(hm.price != null){ price = hm.price; priceLive = true; }
    if(hm.mcap  != null){ mcapB = hm.mcap/1e9; if(netDebtB != null) evB = mcapB + netDebtB; }
  }
  let fwdPe = (hm && hm.fwd_pe != null) ? hm.fwd_pe : null, fwdPeLive = fwdPe != null;
  if(fwdPe == null){ const f = (window.FORWARD_PE_DATA || {})[company]; if(f && f.data && f.data.length) fwdPe = f.data[f.data.length-1].fwd_pe; }
  return { price, priceLive, mcapB, evB, fwdPe, fwdPeLive, asof: (window.HOME_MARKET || {}).as_of || '' };
}
function validSlice(arr,start){return arr.slice(start).map(r1)}
function yoySlice(arr,start){return yoy(arr).slice(start).map(r1)}

const PLOTLY_BASE = {
  // visual v2 (nov/2026) — mesmo padrao do FOX Cloud Monitor / Industries: fonte de leitura, legenda no topo,
  // grade leve, sem fundo cinza. O acabamento por eixo/trace e feito em applyV2Style() na hora do plot.
  paper_bgcolor:'rgba(0,0,0,0)',plot_bgcolor:'rgba(0,0,0,0)',
  margin:{t:44,b:44,l:58,r:24},
  font:{family:"'Segoe UI',Inter,system-ui,-apple-system,sans-serif",size:13,color:'#1B2030'},
  legend:{orientation:'h',x:0,xanchor:'left',y:1.02,yanchor:'bottom',font:{size:13,color:'#5B6172'},itemsizing:'constant'},
  xaxis:{showgrid:false,tickfont:{size:12.5,color:'#5B6172'},showline:true,linecolor:'#C9CDD8'},
  yaxis:{gridcolor:'#E9EBF2',gridwidth:1,zeroline:false,tickfont:{size:12.5,color:'#5B6172'}},
  hoverlabel:{bgcolor:'#14161E',bordercolor:'#14161E',font:{color:'#fff',size:13}},
};
// IMPORTANT: clone PLOTLY_BASE's nested objects (xaxis/yaxis/margin/font/legend/hoverlabel) per call.
// A shallow Object.assign would share the SAME xaxis object across every chart; Plotly writes computed
// state back onto the user layout (e.g. xaxis.type='linear', autorange, _categories), so a year-axis
// chart would contaminate the shared xaxis and a later CATEGORY-axis chart (peer bars) would inherit
// type:'linear' → its category labels can't be placed → bars render at NaN and vanish (frame shows but
// no data). Per-call copies make each chart's layout independent. (Universal — every chart, every tab.)
function mkLayout(extra){
  const base={};
  for(const k in PLOTLY_BASE){
    const v=PLOTLY_BASE[k];
    base[k]=(v&&typeof v==='object'&&!Array.isArray(v))?Object.assign({},v):v;
  }
  return Object.assign(base, extra||{});
}

// Frame each cartesian y-axis to start at 0 and cap ~20% above the series max, so data fills the
// plot instead of being squished. Respects axes that already declare an explicit `range`
// (e.g. [85,95] renewal, [0,100] mix). For series containing negatives, the range still includes 0
// and pads the data side by 20%. Skips pie/non-cartesian charts. Mutates + returns `layout`.
function applyAutoYRange(traces, layout){
  if(!layout || !Array.isArray(traces)) return layout;
  if(traces.some(t => t && (t.type==='pie' || t.type==='indicator'))) return layout;
  // ⚠️ STACKED bar charts must range to the STACK TOTAL (the sum of the bars at each x), NOT the
  // largest single series — otherwise a 3-segment stack (~$337M) was clipped at the tallest single
  // bar (~$140M) and the user had to double-click to autoscale (2026-06-19, Gui). Bar traces on an
  // axis stack (positives up / negatives down per x); line/scatter traces on the same axis stand
  // alone. Non-stacked charts keep the old per-value behavior.
  const stacked = layout.barmode === 'stack' || layout.barmode === 'relative';
  ['yaxis','yaxis2'].forEach(axKey => {
    const ax = layout[axKey];
    if(!ax || ax.range) return;                         // respect explicit ranges ([0,100] mix, [85,95] renewal)
    const axName = axKey === 'yaxis' ? 'y' : 'y2';
    const onAxis = traces.filter(t => t && (t.yaxis || 'y') === axName);
    if(!onAxis.length) return;
    let mx = -Infinity, mn = Infinity;
    const see = v => { if(typeof v === 'number' && isFinite(v)){ if(v > mx) mx = v; if(v < mn) mn = v; } };
    if(stacked){
      const bars  = onAxis.filter(t => t.type === 'bar' || t.type == null);   // bars stack
      const lines = onAxis.filter(t => !(t.type === 'bar' || t.type == null)); // scatter/line don't
      // Sum bars per X-CATEGORY — Plotly stacks by x value, NOT by array index. Some charts give each
      // trace its own single-x array (e.g. a per-year highlight bar: x:['FY2024'] vs x:['FY2025']);
      // index-summing those would fabricate a bogus stack. Key by x string (fall back to index if no x).
      const posByX = {}, negByX = {};
      bars.forEach(t => {
        const ys = Array.isArray(t.y) ? t.y : [], xs = Array.isArray(t.x) ? t.x : null;
        ys.forEach((v, i) => {
          if(typeof v !== 'number' || !isFinite(v)) return;
          const key = xs ? String(xs[i]) : ('#' + i);
          if(v >= 0) posByX[key] = (posByX[key] || 0) + v; else negByX[key] = (negByX[key] || 0) + v;
        });
      });
      Object.keys(posByX).forEach(k => see(posByX[k]));   // top of each positive stack
      Object.keys(negByX).forEach(k => see(negByX[k]));   // bottom of each negative stack
      lines.forEach(t => (Array.isArray(t.y) ? t.y : []).forEach(see));
    } else {
      onAxis.forEach(t => (Array.isArray(t.y) ? t.y : []).forEach(see));
    }
    if(!isFinite(mx) || !isFinite(mn) || mx === mn) return;   // no data / flat single value — leave to Plotly
    ax.range = [ Math.min(0, mn * 1.2), Math.max(0, mx * 1.2) ];
    delete ax.rangemode;                                 // explicit range supersedes rangemode
  });
  return layout;
}
// ── Smart & legible DATA LABELS (2026-06-19, Gui: "I like when the data in the charts have labels…
// make them well visible") ── auto-attach value labels at render time:
//   • non-stacked BAR traces → a label above each bar (formatted with the axis tickprefix/ticksuffix);
//   • STACKED bars → the TOTAL above each x-stack (via annotations — Plotly won't total a stack);
//   • LINE/SCATTER → label only the endpoints + the peak + the trough (the rest stay on hover);
//   • DENSE charts (> 16 x-categories — long quarterly bars) skip per-bar/stack labels (they'd overlap)
//     and lean on hover, but lines still get their 4 anchor labels.
// Respects any trace that already sets `text` and any layout that already sets `annotations` (curated
// charts win). Skips reference lines (dashed / hoverinfo:'skip' / avg·S&P·guide·target / flat). Mutates
// + returns layout; idempotent (the `text != null` / existing-annotations guards no-op on re-render).
function applyChartLabels(traces, layout){
  if(!layout || !Array.isArray(traces) || !traces.length) return layout;
  if(traces.some(t => t && (t.type==='pie' || t.type==='indicator'))) return layout;
  const DENSE = 16;
  const cats = Math.max(0, ...traces.map(t => Array.isArray(t.x) ? t.x.length : 0));
  const stacked = layout.barmode === 'stack' || layout.barmode === 'relative';
  // value formatter that mirrors the chosen axis's unit (tickprefix '$' + ticksuffix 'M'/'B'/'%')
  const fmtFor = axKey => {
    const ax = layout[axKey] || {};
    let pre = ax.tickprefix || '', suf = ax.ticksuffix || '';
    if(!pre && !suf){   // many charts carry the unit in the axis TITLE ('$B' / '$M' / '% of revenue') not the ticks
      const tt = (ax.title && (typeof ax.title === 'string' ? ax.title : ax.title.text)) || '';
      if(/%/.test(tt)) suf = '%';
      else if(/\$/.test(tt)){ pre = '$'; if(/B/.test(tt)) suf = 'B'; else if(/M/.test(tt)) suf = 'M'; }
    }
    return v => {
      if(typeof v !== 'number' || !isFinite(v)) return '';
      const a = Math.abs(v), s = v < 0 ? '−' : '';
      const n = a === 0 ? '0' : (a < 10 ? String(Math.round(a*10)/10) : Math.round(a).toLocaleString('en-US'));
      return s + pre + n + suf;
    };
  };
  const isBar  = t => t && (t.type === 'bar');
  const isLine = t => t && (t.type === 'scatter' || (t.type == null && typeof t.mode === 'string' && /lines|markers/.test(t.mode)));
  // a reference line we must NOT label (avg / benchmark / zero / guide / target / threshold)
  const isRef = t => !t || (t.line && t.line.dash) || t.hoverinfo === 'skip' ||
    (typeof t.name === 'string' && /\b(avg|average|mean|median|s&p|sp500|benchmark|guide|guidance|target|consensus|zero|threshold|midpoint)\b/i.test(t.name)) ||
    (Array.isArray(t.y) && t.y.filter(v => typeof v === 'number').length >= 2 && new Set(t.y.filter(v => typeof v === 'number')).size === 1); // flat line

  const bars = traces.filter(isBar);
  // ── BARS ──
  if(bars.length && cats > 0 && cats <= DENSE){
    if(stacked){
      // Label the stack TOTAL with a transparent TEXT-ONLY SCATTER trace that reuses the bars' OWN x
      // values, so it lands on exactly the category positions the bars do. (Annotations with a numeric
      // x on a CATEGORY axis are placed by category INDEX → far off-chart, and that collapsed the bars
      // — 2026-06-19, Gui's PLNT ic-rev-seg.) Idempotent via the `meta` tag (render runs per resize).
      if(!traces.some(t => t && t.meta === '__totalLabel') && !(layout.annotations && layout.annotations.length)){
        const fmt = fmtFor('yaxis');
        const order = [], tot = {};   // preserve first-seen x order; sum positives per x-category
        bars.forEach(t => { if((t.yaxis||'y') !== 'y') return; const xs = Array.isArray(t.x)?t.x:[];
          (Array.isArray(t.y)?t.y:[]).forEach((v,i)=>{ const k = String(xs[i]); if(!(k in tot)){ order.push({k, x:xs[i]}); tot[k]=0; } if(typeof v==='number'&&isFinite(v)&&v>0) tot[k]+=v; }); });
        const sx=[], sy=[], st=[];
        order.forEach(o => { if(tot[o.k] > 0){ sx.push(o.x); sy.push(tot[o.k]); st.push(fmt(tot[o.k])); } });
        if(sx.length) traces.push({x:sx, y:sy, text:st, type:'scatter', mode:'text', textposition:'top center', textfont:{size:12, color:'#1B2030'}, cliponaxis:false, showlegend:false, hoverinfo:'skip', meta:'__totalLabel'});
      }
    } else {
      bars.forEach(t => {
        if(t.text != null) return;                              // curated labels win
        const fmt = fmtFor(t.yaxis === 'y2' ? 'yaxis2' : 'yaxis');
        t.text = (Array.isArray(t.y)?t.y:[]).map(fmt);
        t.textposition = 'outside'; t.cliponaxis = false;
        t.textfont = Object.assign({size:12, color:'#1B2030'}, t.textfont || {});
      });
    }
  }
  // ── LINES / SCATTER: endpoints + peak + trough ──
  traces.forEach(t => {
    if(!isLine(t) || t.text != null || isRef(t) || t.stackgroup) return;   // area empilhada: rotulo de fim se sobrepoe (o hover mostra)
    const y = Array.isArray(t.y) ? t.y : [];
    const live = y.map((v,i)=> (typeof v==='number'&&isFinite(v))?i:-1).filter(i=>i>=0);
    if(live.length < 2) return;
    const firstI = live[0], lastI = live[live.length-1];
    let maxI = firstI, minI = firstI;
    live.forEach(i => { if(y[i] > y[maxI]) maxI = i; if(y[i] < y[minI]) minI = i; });
    const mark = new Set([lastI]);   // v2: rotulo direto so no fim da linha (o resto fica no hover)
    const fmt = fmtFor(t.yaxis === 'y2' ? 'yaxis2' : 'yaxis');
    t.text = y.map((v,i)=> mark.has(i) ? fmt(v) : '');
    // EDGE labels must aim INWARD or they clip on the plot boundary (Gui: "can't see the extreme left
    // and right ones"): the FIRST point (left edge) → text to the RIGHT; the LAST point (right edge) →
    // text to the LEFT; peak/trough → above. Per-point textposition array + cliponaxis:false.
    t.textposition = y.map((v,i)=> i===lastI ? 'top center' : 'top center');
    t.cliponaxis = false;
    t.textfont = Object.assign({size:12, color:'#1B2030'}, t.textfont || {});
    t.mode = (typeof t.mode === 'string' && t.mode) ? (/text/.test(t.mode) ? t.mode : t.mode + '+text') : 'lines+markers+text';
  });
  return layout;
}
function hline0(yref){return {type:'line',x0:0,x1:1,xref:'paper',y0:0,y1:0,yref:yref||'y',line:{color:'#9CA3AF',dash:'dot',width:1}}}

// ── Clip leading/trailing ALL-NULL positions from category charts (2026-06-11, Gui) ──
// A 10-year x-axis with data for only 5 years rendered 5 blank slots ("why not just show
// the 5-year chart?"). For charts whose x values are year ("2016"), quarter ("1Q26") or
// FY ("FY24") categories, drop the leading/trailing positions where EVERY trace's y is
// null. INTERIOR gaps are preserved (labeled disclosure breaks stay visible). Price /
// date-axis charts are untouched (x doesn't match the category patterns). Conservative:
// if ANY trace lacks same-length x/y category arrays, the chart is returned unchanged.
function clipNullEdges(traces){
  try{
    if(!Array.isArray(traces) || !traces.length) return traces;
    const isCat = v => /^(19|20)\d{2}$/.test(String(v)) || /^[1-4]Q\d{2}$/.test(String(v)) || /^FY\d{2,4}$/.test(String(v));
    for(const t of traces){
      if(!t || !Array.isArray(t.x) || !Array.isArray(t.y) || t.x.length !== t.y.length || t.x.length < 3) return traces;
      if(!t.x.every(isCat)) return traces;
    }
    const live = new Set();
    traces.forEach(t => t.x.forEach((xv, i) => { if(t.y[i] != null) live.add(String(xv)); }));
    if(!live.size) return traces;
    const order = [], seen = new Set();
    traces.forEach(t => t.x.forEach(xv => { const k = String(xv); if(!seen.has(k)){ seen.add(k); order.push(k); } }));
    let lo = 0, hi = order.length - 1;
    while(lo < order.length && !live.has(order[lo])) lo++;
    while(hi >= 0 && !live.has(order[hi])) hi--;
    if(lo <= 0 && hi >= order.length - 1) return traces;   // nothing to clip
    const keep = new Set(order.slice(lo, hi + 1));
    return traces.map(t => {
      const idx = t.x.map((xv, i) => i).filter(i => keep.has(String(t.x[i])));
      const sliceA = a => (Array.isArray(a) && a.length === t.x.length) ? idx.map(i => a[i]) : a;
      const nt = Object.assign({}, t);
      ['y','text','customdata','hovertext','base','width'].forEach(k => { if(nt[k] != null) nt[k] = sliceA(nt[k]); });
      if(nt.marker && Array.isArray(nt.marker.color) && nt.marker.color.length === t.x.length)
        nt.marker = Object.assign({}, nt.marker, {color: idx.map(i => nt.marker.color[i])});
      nt.x = idx.map(i => t.x[i]);
      return nt;
    });
  }catch(e){ return traces; }
}

// ── Visual v2 (nov/2026, Paulo: "graficos modernos, clean, boa leitura — todos iguais") ──
// Aplicado a TODO grafico do IC na hora do plot (_plotOne). Nao muda dado nem cor de serie: so tipografia,
// grade, legenda, hover, espessura de linha e cantos das barras. Layouts por grafico que substituem o
// yaxis/xaxis inteiro (mkLayout faz merge raso) recebem aqui o acabamento de volta, eixo a eixo.
function applyV2Style(traces, layout){
  if(!layout) return layout;
  // UM eixo so: barras (y) + uma linha no y2 (YoY/%) -> a linha vira a 2a linha do rotulo de cada barra
  try{
    const y2 = (traces||[]).filter(t => t && t.yaxis === 'y2' && t.type !== 'bar');
    const barsY = (traces||[]).filter(t => t && t.type === 'bar' && (t.yaxis || 'y') === 'y');
    if(y2.length === 1 && layout.yaxis2 && barsY.length){
      const L = y2[0], nm = String(L.name || ''), growth = /yoy|growth|y\/y|%/i.test(nm);
      const tot = traces.find(t => t && t.meta === '__totalLabel');
      const target = tot || (barsY.length === 1 ? barsY[0] : null);
      if(target){
        const byX = {}; (L.x||[]).forEach((x,i) => { byX[String(x)] = L.y[i]; });
        const fmt = v => (growth && v > 0 ? '+' : '') + (Math.abs(v) < 10 && v % 1 ? v.toFixed(1) : Math.round(v)) + (growth || /%/.test(nm) ? '%' : '');
        const old = Array.isArray(target.text) ? target.text : [];
        target.text = (target.x||[]).map((x,i) => {
          const v = byX[String(x)], base = old[i] || '';
          if(typeof v !== 'number' || !isFinite(v)) return base;
          const col = growth ? (v >= 0 ? '#1A7F37' : '#B42318') : '#5B6172';
          return (base ? base + '<br>' : '') + '<span style="color:' + col + '">' + fmt(v) + '</span>';
        });
        if(target.type === 'bar'){ target.textposition = 'outside'; target.cliponaxis = false; }
        else { target.mode = 'text'; target.textposition = 'top center'; }
        traces.splice(traces.indexOf(L), 1);
        delete layout.yaxis2;
        if(layout.yaxis && Array.isArray(layout.yaxis.range)) layout.yaxis.range = [layout.yaxis.range[0], layout.yaxis.range[1] * 1.14];
        layout.annotations = (layout.annotations || []).concat([{xref:'paper', yref:'paper', x:1, y:1.02, xanchor:'right', yanchor:'bottom',
          showarrow:false, text:'2nd label line: ' + nm, font:{size:12, color:'#8A90A2'}}]);
      }
    }
  }catch(e){}
  const pie = Array.isArray(traces) && traces.some(t => t && (t.type==='pie' || t.type==='indicator'));
  layout.font = Object.assign({}, PLOTLY_BASE.font, layout.font && layout.font.size > 13 ? layout.font : {});
  layout.paper_bgcolor = 'rgba(0,0,0,0)'; layout.plot_bgcolor = 'rgba(0,0,0,0)';
  layout.hoverlabel = Object.assign({}, PLOTLY_BASE.hoverlabel);
  if(pie){ layout.height = Math.max(layout.height || 0, 340); return layout; }
  layout.legend = Object.assign({}, PLOTLY_BASE.legend, {traceorder:(layout.legend && layout.legend.traceorder) || 'normal'});
  const m = layout.margin || {};
  layout.margin = {t:Math.max(m.t||0, 44), b:Math.max(m.b||0, 44), l:Math.max(m.l||0, 58), r:Math.max(m.r||0, layout.yaxis2 ? 58 : 24)};
  layout.height = Math.max(layout.height || 0, 330);
  Object.keys(layout).filter(k => /^[xy]axis\d*$/.test(k)).forEach(k => {
    const ax = layout[k] || {}, isY = k[0] === 'y';
    ax.tickfont = Object.assign({size:12.5, color:'#5B6172'}, ax.tickfont && ax.tickfont.size > 12.5 ? ax.tickfont : {});
    if(ax.title){ const tt = typeof ax.title === 'string' ? {text:ax.title} : Object.assign({}, ax.title);
      tt.font = {size:12.5, color:'#5B6172'}; ax.title = tt; }
    if(isY){ if(ax.gridcolor !== 'transparent') ax.gridcolor = '#E9EBF2'; ax.gridwidth = 1; ax.zeroline = false; ax.showline = false; }
    else { ax.showgrid = false; ax.showline = true; ax.linecolor = '#C9CDD8'; ax.ticks = ''; }
    layout[k] = ax;
  });
  if(!layout.xaxis){ layout.xaxis = Object.assign({}, PLOTLY_BASE.xaxis); }
  const cart = (traces||[]).filter(t => t && t.meta !== '__totalLabel' && t.showlegend !== false);
  if(cart.length > 1 && !layout.hovermode) layout.hovermode = 'x unified';
  if(layout.barcornerradius == null) layout.barcornerradius = 3;
  (traces||[]).forEach(t => {
    if(!t) return;
    const line = t.type === 'scatter' || (t.type == null && typeof t.mode === 'string');
    if(line && t.line && !t.line.dash && !t.stackgroup) t.line = Object.assign({}, t.line, {width:Math.max(t.line.width||0, 2.6)});
    if(line && typeof t.mode === 'string' && /markers/.test(t.mode)) t.marker = Object.assign({size:5}, t.marker||{}, {size:Math.min((t.marker&&t.marker.size)||5, 6)});
    if(t.type === 'bar' && t.textfont) t.textfont = Object.assign({}, t.textfont, {size:Math.max(t.textfont.size||0, 12)});
  });
  return layout;
}
