// === Investment Case v2 renderer - ported from the reference project (Equity Project) ===
// Structure: numbered sections + prose HTML with {{CHART:id}}/{{TIMELINE}}/{{FLYWHEEL}}/...
// placeholders, Plotly charts with auto data-labels (latest value + YoY% always visible).
// Data contract: window.INVESTMENT_CASE_DATA[T] (series) + window.EQ_IC2[T] (content).

(function injectICStyles(){
  const css = `
.ic2-wrap{display:flex;gap:20px;align-items:flex-start;max-width:1160px;margin:0 auto;padding:24px 20px}
.ic-side{position:sticky;top:14px;width:200px;flex-shrink:0;background:#fff;border:1px solid #E0E8F0;border-radius:8px;padding:14px 12px;box-shadow:0 1px 3px rgba(0,0,0,.06)}
.ic-side-title{font-size:10px;color:#6B7280;text-transform:uppercase;letter-spacing:.6px;font-weight:700;margin-bottom:9px;padding-bottom:7px;border-bottom:1px solid #EFF4FB}
.ic-side a{display:block;padding:7px 9px;border-radius:5px;font-size:12.5px;color:#1E3A5F;text-decoration:none;font-weight:500;margin-bottom:2px;line-height:1.4}
.ic-side a:hover{background:#F0F4F8}
.ic-side a.active{background:#1E3A5F;color:#fff;font-weight:700}
.ic-main{flex:1;min-width:0}
.ic-header{background:#1E3A5F;color:#fff;padding:18px 22px;border-radius:8px;margin-bottom:14px}
.ic-header h2{font-size:22px;font-weight:700}
.ic-header .sub{font-size:12.5px;color:#B0C4DE;margin-top:5px;line-height:1.5}
.ic-section{margin-bottom:32px;scroll-margin-top:14px}
.ic-section h3{background:#1E3A5F;color:#fff;padding:10px 16px;border-radius:6px;font-size:13.5px;font-weight:700;margin-bottom:14px;letter-spacing:.3px}
.ic-section-body{line-height:1.75;color:#1F2937;font-size:13.5px}
.ic-section-body p{margin-bottom:9px}
.ic-section-body b{color:#1E3A5F}
.ic-section-body ul{margin-bottom:9px}
.ic-section-body li{margin-bottom:4px}
.ic-section-body h4{color:#1E3A5F;font-size:14px;margin:18px 0 8px;font-weight:700}
.ic2-empty{padding:60px 20px;text-align:center;color:#6B7280;font-size:14px}
.ic-chart-wrap{background:#fff;border-radius:8px;padding:14px;margin:12px 0;box-shadow:0 1px 3px rgba(0,0,0,.06)}
.ic-chart-title{font-size:11.5px;color:#1E3A5F;font-weight:600;text-align:center;margin-bottom:4px} .ic-chart-note{margin:12px 0 6px 0;padding:0 0 0 22px;list-style:disc outside;font-size:13px;line-height:1.65;color:#333;text-align:left} .ic-chart-note li{margin:0 0 3px 0}
.ic-timeline{margin:14px 0 18px;background:#fff;border-radius:8px;padding:18px 20px;box-shadow:0 1px 3px rgba(0,0,0,.06);position:relative}
.ic-timeline::before{content:'';position:absolute;left:30px;top:30px;bottom:30px;width:2px;background:#E0E8F0}
.ic-tl-event{position:relative;padding-left:55px;margin-bottom:14px;min-height:40px}
.ic-tl-event:last-child{margin-bottom:0}
.ic-tl-dot{position:absolute;left:22px;top:5px;width:18px;height:18px;border-radius:50%;border:3px solid #fff;box-shadow:0 0 0 2px #1E3A5F;background:#1E3A5F}
.ic-tl-dot.M\&A{background:#E74C3C;box-shadow:0 0 0 2px #E74C3C}
.ic-tl-dot.produto{background:#27AE60;box-shadow:0 0 0 2px #27AE60}
.ic-tl-dot.governanca{background:#F39C12;box-shadow:0 0 0 2px #F39C12}
.ic-tl-dot.regulatorio{background:#8E44AD;box-shadow:0 0 0 2px #8E44AD}
.ic-tl-dot.fundacao{background:#1E3A5F;box-shadow:0 0 0 2px #1E3A5F}
.ic-tl-year{display:inline-block;font-size:12px;font-weight:700;color:#1E3A5F;background:#EFF4FB;padding:1px 8px;border-radius:4px;margin-right:6px}
.ic-tl-cat{display:inline-block;font-size:9.5px;font-weight:700;color:#6B7280;text-transform:uppercase;letter-spacing:.4px;margin-right:6px}
.ic-tl-title{font-size:13px;font-weight:700;color:#1E3A5F;display:inline}
.ic-tl-desc{font-size:12.5px;color:#374151;margin-top:3px;line-height:1.55}
.ic-tl-impact{font-size:12px;color:#6B7280;margin-top:2px;font-style:italic;line-height:1.5}
.ic-tl-impact::before{content:'→ ';color:#1E3A5F;font-weight:700;font-style:normal}
.ic-flywheel-wrap{background:#fff;border-radius:8px;padding:14px;margin:14px 0;text-align:center;box-shadow:0 1px 3px rgba(0,0,0,.06)}
.ic-flywheel-wrap svg{max-width:520px;width:100%;height:auto;display:block;margin:0 auto}
.ic-cmp-table{width:100%;border-collapse:collapse;font-size:12px;background:#fff;border-radius:8px;overflow:hidden;box-shadow:0 1px 3px rgba(0,0,0,.06);margin:12px 0}
.ic-cmp-table th{background:#1E3A5F;color:#fff;padding:8px 10px;text-align:left;font-size:11px;font-weight:600}
.ic-cmp-table th.num{text-align:right}
.ic-cmp-table td{padding:7px 10px;border-bottom:1px solid #EFF4FB;font-size:12px}
.ic-cmp-table td.num{text-align:right;font-variant-numeric:tabular-nums}
.ic-cmp-table tr:nth-child(even) td{background:#F7FAFF}
.ic-cmp-table td.label{font-weight:600;color:#1E3A5F}
.ic-cmp-table .pos{color:#27AE60;font-weight:600}
.ic-cmp-table .neg{color:#E74C3C;font-weight:600}
.ic-cagr-mini{display:inline-block;background:#fff;border-radius:6px;padding:8px 14px;margin:6px 0 14px;box-shadow:0 1px 3px rgba(0,0,0,.06)}
.ic-cagr-mini .label{font-size:10.5px;color:#6B7280;font-weight:600;text-transform:uppercase;letter-spacing:.4px;margin-bottom:4px}
.ic-cagr-mini table{border-collapse:collapse;font-size:12px}
.ic-cagr-mini th{background:#F0F4F8;color:#1E3A5F;padding:4px 14px;text-align:center;font-weight:700;font-size:11px}
.ic-cagr-mini td{padding:4px 14px;text-align:center;font-variant-numeric:tabular-nums}
.ic-seg-cagr{background:#fff;border-radius:8px;padding:14px;box-shadow:0 1px 3px rgba(0,0,0,.06);height:100%}
.ic-seg-cagr .title{font-size:11px;color:#6B7280;font-weight:700;text-transform:uppercase;letter-spacing:.5px;margin-bottom:8px;text-align:center}
.ic-seg-cagr table{width:100%;border-collapse:collapse;font-size:11.5px}
.ic-seg-cagr th{background:#F0F4F8;color:#1E3A5F;padding:6px 8px;text-align:right;font-weight:700;font-size:10.5px}
.ic-seg-cagr th:first-child{text-align:left}
.ic-seg-cagr td{padding:5px 8px;text-align:right;border-bottom:1px solid #EFF4FB;font-variant-numeric:tabular-nums}
.ic-seg-cagr td:first-child{text-align:left;font-weight:600;color:#1E3A5F}
.ic-period-btns{display:flex;gap:6px;justify-content:center;margin:8px 0 6px;flex-wrap:wrap}
.ic-period-btn{padding:5px 14px;font-size:12px;font-weight:600;color:#1E3A5F;background:#fff;border:1px solid #D5DEE8;border-radius:5px;cursor:pointer;transition:all .15s}
.ic-period-btn:hover{background:#F0F4F8}
.ic-period-btn.active{background:#1E3A5F;color:#fff;border-color:#1E3A5F}
.ic-eras-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:14px 0 16px}
.ic-era-card{background:#fff;border-radius:6px;padding:10px 12px;box-shadow:0 1px 3px rgba(0,0,0,.06);border-left:4px solid #ccc}
.ic-era-card .range{font-size:10.5px;color:#6B7280;font-weight:700;text-transform:uppercase;letter-spacing:.4px}
.ic-era-card .label{font-size:13px;font-weight:700;color:#1E3A5F;margin:2px 0 4px}
.ic-era-card .desc{font-size:12px;color:#374151;line-height:1.5}
/* Shareholders tree */
.ic-sh-tree{background:#fff;border-radius:8px;padding:18px;box-shadow:0 1px 3px rgba(0,0,0,.06);margin:12px 0}
.ic-sh-root{text-align:center;background:#1E3A5F;color:#fff;padding:10px 16px;border-radius:6px;display:inline-block;font-weight:700;font-size:13px;margin-bottom:14px}
.ic-sh-branches{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px;margin-top:8px;position:relative}
.ic-sh-card{background:#F7FAFF;border:1px solid #E0E8F0;border-radius:6px;padding:10px 12px;position:relative}
.ic-sh-card.founder{background:#FFF8E1;border-color:#F39C12}
.ic-sh-card.institutional{background:#EAF4FB;border-color:#3498DB}
.ic-sh-name{font-size:13px;font-weight:700;color:#1E3A5F;margin-bottom:4px}
.ic-sh-pct{display:flex;justify-content:space-between;align-items:baseline;margin-bottom:4px}
.ic-sh-pct .econ{font-size:18px;font-weight:700;color:#1E3A5F}
.ic-sh-pct .voting{font-size:11px;color:#6B7280}
.ic-sh-pct .voting b{color:#E74C3C}
.ic-sh-notes{font-size:11px;color:#6B7280;line-height:1.4;font-style:italic}
.ic-sh-others{margin-top:10px;text-align:center;font-size:12px;color:#6B7280}

/* P&L breakdown table */
.ic-pl-table{width:100%;border-collapse:collapse;font-size:12px;background:#fff;border-radius:8px;overflow:hidden;box-shadow:0 1px 3px rgba(0,0,0,.06);margin:12px 0}
.ic-pl-table th{background:#1E3A5F;color:#fff;padding:8px 10px;font-size:11px;font-weight:600;text-align:right}
.ic-pl-table th:first-child{text-align:left}
.ic-pl-table td{padding:5px 10px;font-size:12px;text-align:right;border-bottom:1px solid #EFF4FB;font-variant-numeric:tabular-nums}
.ic-pl-table td:first-child{text-align:left}
.ic-pl-table tr.header td{font-weight:700;background:#F0F4F8;color:#1E3A5F;border-top:1px solid #D5DEE8}
.ic-pl-table tr.subtle td:first-child{color:#6B7280;font-size:11.5px;padding-left:18px}
.ic-pl-table .pct{color:#6B7280;font-size:10.5px}

/* Capital invested stacked bar table */
.ic-cap-wrap{background:#fff;border-radius:8px;padding:14px;box-shadow:0 1px 3px rgba(0,0,0,.06);margin:12px 0}
.ic-cap-row{display:flex;align-items:center;margin-bottom:10px;gap:10px}
.ic-cap-label{width:170px;font-size:12px;font-weight:600;color:#1E3A5F;flex-shrink:0}
.ic-cap-bars{flex:1;display:flex;gap:14px;align-items:center}
.ic-cap-yearcol{flex:1}
.ic-cap-yearlabel{font-size:10px;color:#6B7280;text-transform:uppercase;font-weight:700;letter-spacing:.5px;margin-bottom:3px;text-align:center}
.ic-cap-bar{height:22px;background:#F0F4F8;border-radius:3px;position:relative;overflow:hidden}
.ic-cap-bar-fill{height:100%;display:flex;align-items:center;justify-content:flex-end;padding-right:6px;color:#fff;font-size:11px;font-weight:700;border-radius:3px}
.ic-cap-notes{font-size:11px;color:#6B7280;font-style:italic;margin-top:4px;padding-left:170px}
.ic-cap-headers{display:flex;gap:14px;align-items:center;margin-bottom:6px;padding-left:180px;font-size:11px;color:#6B7280;text-transform:uppercase;font-weight:700;letter-spacing:.5px}
.ic-cap-headers > div{flex:1;text-align:center}
.ic-cap-totals{display:flex;gap:14px;padding-left:180px;border-top:2px solid #1E3A5F;padding-top:8px;margin-top:8px;font-weight:700;color:#1E3A5F;font-size:13px}
.ic-cap-totals > div{flex:1;text-align:center}
/* Source footnote */
.ic-source{font-size:10px;color:#9CA3AF;font-style:italic;text-align:right;margin-top:6px;padding-top:4px;border-top:1px dotted #E5E7EB;line-height:1.4}
.ic-source b{color:#6B7280;font-weight:600;font-style:normal}
/* Era tooltip (hover no stock chart) */
.ic-era-tooltip{position:absolute;background:#fff;border:1px solid #E0E8F0;border-left:4px solid #ccc;border-radius:6px;padding:10px 14px;max-width:340px;box-shadow:0 4px 14px rgba(0,0,0,.18);z-index:1000;pointer-events:none;display:none;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif}
.ic-era-tooltip .et-title{font-size:13px;font-weight:700;color:#1E3A5F;margin-bottom:3px;line-height:1.3}
.ic-era-tooltip .et-range{font-size:10.5px;color:#6B7280;font-weight:700;text-transform:uppercase;margin-bottom:6px;letter-spacing:.4px;background:#EFF4FB;display:inline-block;padding:1px 6px;border-radius:3px}
.ic-era-tooltip .et-desc{font-size:11.5px;color:#374151;line-height:1.5}
`;
  const s=document.createElement('style');
  s.textContent=css;
  document.head.appendChild(s);
})();

// ─── Plotly chart builders ──────────────────────────────────────


// Default IC section list (companies can override via EQ_IC2[T].sections)
const IC_SECTIONS = [
  {id:'conclusao',      label:'Executive Summary'},
  {id:'historia',       label:'1. History'},
  {id:'modelo',         label:'2. Business Overview'},
  {id:'mercado',        label:'3. Market & TAM'},
  {id:'competicao',     label:'4. Competition'},
  {id:'management',     label:'5. Management & Shareholders'},
  {id:'business_model', label:'6. Business Model'},
  {id:'financeiro',     label:'7. Financials'},
  {id:'riscos',         label:'8. Risks'},
  {id:'valuation',      label:'9. Valuation'},
];

// --- Chart builder (v2) - generic Alphabet-style set; extend per-ticker as ICs migrate ---
function buildICCharts2(company){
  const __charts = _buildIC2ChartsCore(company);
  // Universal guards (ported from the reference): (1) integer-YEAR x-values must render on a
  // CATEGORY axis or Plotly emits fractional ticks; (2) charts whose primary-axis data goes
  // negative must not floor the y-axis at 0.
  try {
    if(__charts) for(const __k in __charts){
      const __c = __charts[__k];
      if(__c && __c.layout && __c.traces && __c.traces[0]){
        const __x = __c.traces[0].x || [];
        const __allYear = __x.length > 0 && __x.every(v => typeof v === 'number' && Number.isInteger(v) && v >= 1990 && v <= 2100);
        if(__allYear && (!__c.layout.xaxis || !__c.layout.xaxis.type)){
          __c.layout.xaxis = Object.assign({}, __c.layout.xaxis, {type:'category'});
        }
        let __mn = null;
        __c.traces.forEach(tr => { if(tr && tr.yaxis === 'y2') return; (tr && tr.y || []).forEach(v => { if(typeof v === 'number' && (__mn === null || v < __mn)) __mn = v; }); });
        const __ya = __c.layout.yaxis;
        if(__mn !== null && __mn < 0 && __ya){
          if(__ya.rangemode === 'tozero') delete __ya.rangemode;
          if(Array.isArray(__ya.range) && __ya.range[0] === 0) __ya.range = [__mn * 1.15, __ya.range[1]];
        }
      }
    }
  } catch(e){}
  return __charts;
}
function _buildIC2ChartsCore(company){
  const d = window.INVESTMENT_CASE_DATA && window.INVESTMENT_CASE_DATA[company];
  if(!d) return {};
  const yrs = d.years;
  const rev = d.revenue || {};
  const pl = d.pl || {};
  // ANNUAL YoY (i-1) - the ic2-utils yoy() is the quarterly (i-4) variant
  const yoy = arr => arr.map((v,i) => i===0 || arr[i-1]==null || arr[i-1]===0 ? null : Math.round((v/arr[i-1]-1)*1000)/10);
  const colors=['#1E3A5F','#E74C3C','#F39C12','#27AE60','#3498DB','#8E44AD'];
  const charts = {};
  const _L = Array.isArray(rev.total) ? rev.total.length - 1 : 0;

  // -- Revenue pie (latest FY) --
  let pieLabels, pieValues, pieSource;
  if(rev.search){
    pieLabels = ['Search','YouTube','Network','Subs/Devices','Cloud','Other Bets'];
    pieValues = [rev.search[_L],rev.youtube[_L],rev.network[_L],rev.subs[_L],rev.cloud[_L],rev.bets[_L]].map(v=>v/1000);
    pieSource = 'SEC EDGAR - Alphabet 10-K FY2025 (Segment Information)';
  }
  if(pieLabels){
    charts['ic-rev-pie'] = {caption:'2025 revenue breakdown ($B)', source: pieSource,
      traces:[{
        type:'pie', hole:0.55,
        labels: pieLabels,
        values: pieValues,
        marker:{colors:colors},
        textinfo:'label+percent', textposition:'outside',
        hovertemplate:'<b>%{label}</b><br>$%{value:.1f}B<br>%{percent}<extra></extra>'
      }],
      layout:mkLayout({height:340,margin:{t:20,b:20,l:20,r:20},showlegend:false})
    };
  }

  // -- Total revenue + YoY --
  if(Array.isArray(rev.total)){
    charts['ic-rev-total'] = {caption:'Total Annual Revenue ($B) + YoY %', source:'SEC EDGAR - company 10-K filings (annual revenue); YoY % calculated',
      traces:[
        {x:yrs,y:rev.total.map(v=>v/1000),type:'bar',name:'Revenue ($B)',marker:{color:'#1E3A5F'}},
        {x:yrs,y:yoy(rev.total),type:'scatter',mode:'lines+markers',name:'YoY %',yaxis:'y2',line:{color:'#E74C3C',width:2}}
      ],
      layout:mkLayout({height:300,yaxis:{title:'$B',gridcolor:'#E5E7EB'},yaxis2:{title:'YoY %',overlaying:'y',side:'right',ticksuffix:'%',gridcolor:'transparent'}})
    };
  }

  // -- Segment stack + mix (GOOGL default segs; extend per-ticker on migration) --
  const segs = rev.search ? [{k:'search',name:'Search'},{k:'youtube',name:'YouTube'},{k:'network',name:'Network'},
          {k:'subs',name:'Subs/Devices'},{k:'cloud',name:'Cloud'},{k:'bets',name:'Other Bets'}] : null;
  if(segs && Array.isArray(rev.total)){
    const _segSrc = 'SEC EDGAR - company 10-K (segment disclosures)';
    charts['ic-rev-seg'] = {caption:'Revenue by Segment ($B)', source: _segSrc,
      traces: segs.map((s,i)=>({x:yrs,y:(rev[s.k]||[]).map(v=>v==null?null:v/1000),type:'bar',name:s.name,marker:{color:colors[i]}})),
      layout:mkLayout({height:320,barmode:'stack',yaxis:{title:'$B',gridcolor:'#E5E7EB'}})
    };
    const mixPct = segs.map(s=>({k:s.k,name:s.name,values:(rev[s.k]||[]).map((v,i)=>v==null||!rev.total[i]?null:Math.round(v/rev.total[i]*1000)/10)}));
    charts['ic-rev-mix'] = {caption:'Revenue Mix (% of total)', source:_segSrc,
      traces: mixPct.map((s,i)=>({x:yrs,y:s.values,type:'scatter',mode:'lines',stackgroup:'one',name:s.name,line:{color:colors[i]}})),
      layout:mkLayout({height:300,yaxis:{title:'%',gridcolor:'#E5E7EB',ticksuffix:'%',range:[0,100]}})
    };
  }

  let geoTraces;
  if(d.geo_pct){
    geoTraces = [
      {x:yrs,y:d.geo_pct.us,type:'scatter',mode:'lines',stackgroup:'g',name:'EUA',line:{color:'#1E3A5F'}},
      {x:yrs,y:d.geo_pct.emea,type:'scatter',mode:'lines',stackgroup:'g',name:'EMEA',line:{color:'#E74C3C'}},
      {x:yrs,y:d.geo_pct.apac,type:'scatter',mode:'lines',stackgroup:'g',name:'APAC',line:{color:'#F39C12'}},
      {x:yrs,y:d.geo_pct.other,type:'scatter',mode:'lines',stackgroup:'g',name:'Others',line:{color:'#27AE60'}}
    ];
  }
  const geoSrc = (company === 'META') ? 'SEC EDGAR — Meta 10-K (Geographic Information)' : (company === 'MSFT') ? 'SEC EDGAR — Microsoft 10-K (US vs. Other)' : (company === 'AMZN') ? 'SEC EDGAR — Amazon 10-K (US vs. International)' : (company === 'AAPL') ? 'SEC EDGAR — Apple 10-K (Americas/Europe/China/Japan/RoAP)' : (company === 'NVDA') ? 'SEC EDGAR — NVIDIA 10-K (Geographic Information; Taiwan large due to OEM billing)' : (company === 'TSLA') ? 'SEC EDGAR — Tesla 10-K (US / China / Other)' : (company === 'NFLX') ? 'SEC EDGAR — Netflix 10-K (Streaming Revenue by Region %)' : (company === 'ABNB') ? 'Airbnb 10-K (revenue by region, % of total)' : (company === 'UBER') ? 'Uber 10-K (revenue by geography, % of total)' : 'SEC EDGAR — company 10-K (Geographic Information note)';
  if(geoTraces && !charts['ic-geo']) charts['ic-geo'] = {caption:'Revenue by geography (% of total)', source: geoSrc,
    traces: geoTraces,
    layout:mkLayout({height:280,yaxis:{title:'%',ticksuffix:'%',range:[0,100],gridcolor:'#E5E7EB'}})
  };

  // GENERIC (Alphabet-style) fallback charts: only build a chart a company-specific branch did NOT
  // already define. This makes the generic tail a true fallback so custom per-company
  // gross-margin / op-margin / capex / fcf / roic / roe charts (incl. GAAP-vs-non-GAAP 2-trace
  // versions) are never clobbered. (This block formerly ran unconditionally and overwrote them.)
  if(!charts['ic-gm']) charts['ic-gm'] = {caption:'Annual Gross Margin %', source:'SEC EDGAR — company 10-K (Cost of Revenue / Revenue)',
    traces:[{x:yrs,y:pl.gross_margin_pct,type:'scatter',mode:'lines+markers',name:'GM %',line:{color:'#1E3A5F',width:2.5},fill:'tozeroy',fillcolor:'rgba(30,58,95,.08)'}],
    layout:mkLayout({height:260,yaxis:{title:'%',ticksuffix:'%',gridcolor:'#E5E7EB',range:[0,80]}})
  };

  // Only plot opex series that a company actually reports. Retailers (e.g. WMT) report a single
  // combined SG&A line — no separate R&D or S&M — so those arrays are all-zero; plotting them as
  // flat-zero lines is misleading. Drop all-zero series; if R&D and S&M are both absent, the lone
  // remaining line is the combined SG&A, so label it "SG&A".
  const _nz = a => Array.isArray(a) && a.some(v => v != null && v !== 0);
  const _opexTraces = [];
  if(_nz(pl.rd_pct)) _opexTraces.push({x:yrs,y:pl.rd_pct,type:'scatter',mode:'lines+markers',name:'R&D',line:{color:'#1E3A5F',width:2}});
  if(_nz(pl.sm_pct)) _opexTraces.push({x:yrs,y:pl.sm_pct,type:'scatter',mode:'lines+markers',name:'S&M',line:{color:'#E74C3C',width:2}});
  if(_nz(pl.ga_pct)){ const _gaName = (!_nz(pl.sm_pct)) ? 'SG&A' : 'G&A'; _opexTraces.push({x:yrs,y:pl.ga_pct,type:'scatter',mode:'lines+markers',name:_gaName,line:{color:'#27AE60',width:2}}); }
  if(!charts['ic-opex']) charts['ic-opex'] = {caption:'Operating expenses % of revenue', source:'SEC EDGAR — 10-K opex line items (R&D / S&M / G&A where reported; retailers report combined SG&A)',
    traces:_opexTraces,
    layout:mkLayout({height:260,yaxis:{title:'% of revenue',ticksuffix:'%',gridcolor:'#E5E7EB',rangemode:'tozero'}})
  };

  if(!charts['ic-opm']) charts['ic-opm'] = {caption:'Annual Operating Margin %', source:'SEC EDGAR — company 10-K (Operating Income / Revenue)',
    traces:[{x:yrs,y:pl.op_margin_pct,type:'scatter',mode:'lines+markers',name:'EBIT %',line:{color:'#1E3A5F',width:2.5},fill:'tozeroy',fillcolor:'rgba(30,58,95,.08)'}],
    layout:mkLayout({height:260,yaxis:{title:'%',ticksuffix:'%',gridcolor:'#E5E7EB',rangemode:'tozero'}})
  };

  const capexPct = pl.capex.map((v,i)=>(v==null||!rev.total[i])?null:Math.round(v/rev.total[i]*1000)/10);  // null-guard: a null/0 revenue year (e.g. STNE's consolidated-basis seam) must not print Infinity
  if(!charts['ic-capex']) charts['ic-capex'] = {caption:'Absolute capex ($B) and capex % of revenue', source:'SEC EDGAR — company 10-K Cash Flow (Purchases of PP&E)',
    traces:[
      {x:yrs,y:pl.capex.map(v=>v/1000),type:'bar',name:'Capex ($B)',marker:{color:'#1E3A5F'}},
      {x:yrs,y:capexPct,type:'scatter',mode:'lines+markers',name:'% revenue',yaxis:'y2',line:{color:'#E74C3C',width:2}}
    ],
    layout:mkLayout({height:300,yaxis:{title:'$B',gridcolor:'#E5E7EB'},yaxis2:{title:'% revenue',overlaying:'y',side:'right',ticksuffix:'%',gridcolor:'transparent'}})
  };

  // Guard on the arrays existing — some companies (e.g. MELI, whose reported FCF is float-inflated and
  // deliberately NOT stored as a clean pl.ocf/pl.fcf series) omit these; the unconditional .map() would throw.
  if(!charts['ic-fcf'] && Array.isArray(pl.ocf) && Array.isArray(pl.fcf)) charts['ic-fcf'] = {caption:'Annual OCF and FCF ($B)', source:'SEC EDGAR — company 10-K Cash Flow; FCF = OCF − Capex',
    traces:[
      {x:yrs,y:pl.ocf.map(v=>v==null?null:v/1000),type:'bar',name:'OCF',marker:{color:'#3498DB'}},
      {x:yrs,y:pl.fcf.map(v=>v==null?null:v/1000),type:'bar',name:'FCF',marker:{color:'#1E3A5F'}}
    ],
    layout:mkLayout({height:280,barmode:'group',yaxis:{title:'$B',gridcolor:'#E5E7EB'}})
  };

  // ROIC / ROE generic fallback: reported (with goodwill) + ex-goodwill if available. Only build if
  // the company's own branch didn't already define a custom version (e.g. WDAY's 2-trace GAAP/non-GAAP).
  if(!charts['ic-roic']){
  const roicTraces = [{x:yrs,y:pl.roic_pct,type:'scatter',mode:'lines+markers',name:'ROIC reported',line:{color:'#1E3A5F',width:2.5}}];
  if(pl.roic_ex_goodwill_pct){
    roicTraces.push({x:yrs,y:pl.roic_ex_goodwill_pct,type:'scatter',mode:'lines+markers',name:'ROIC ex-goodwill',line:{color:'#27AE60',width:2.5,dash:'dash'}});
  }
  charts['ic-roic'] = {caption:'ROIC % annual — reported vs. ex-goodwill (average balance methodology)', source:'Calculation: NOPAT (Op Income × (1 − adjusted effective tax rate)) / avg(IC_y-1, IC_y). IC = Net PP&E + Goodwill + Intangibles + ROU Assets + Working Capital. Ex-goodwill removes Goodwill from denominator. Y-axis capped at 150% for visualization; some early-year values may exceed cap (see notes in IC text).',
    traces: roicTraces,
    layout:mkLayout({height:280,yaxis:{title:'%',ticksuffix:'%',gridcolor:'#E5E7EB',rangemode:'tozero'}})
  };
  }

  // ROE chart: shows reported (with goodwill) + ex-goodwill if available.
  // ⚠️ OMIT cleanly when roe_pct is absent OR entirely null (negative-equity names — AZO/ORLY/HD/LOW
  // null ROE because book equity is negative, the §22 / buyback-compounder pattern). Without this guard
  // the fallback built an EMPTY ic-roe frame (axes, zero data points) — a broken-looking chart. The
  // company's own block (ROST/BURL/ULTA) sets ic-roe when ROE is real, so this only suppresses the
  // genuinely-null case. ic-roic (real for these names) still renders. (Iterative-learning sweep: fixes
  // AZO/ORLY's empty frame AND the same latent empty frame on HD/LOW, which also null roe_pct.)
  const _roeAllNull = !Array.isArray(pl.roe_pct) || pl.roe_pct.every(v => v == null);
  if(!charts['ic-roe'] && !_roeAllNull){
  const roeTraces = [{x:yrs,y:pl.roe_pct,type:'scatter',mode:'lines+markers',name:'ROE reported',line:{color:'#1E3A5F',width:2.5}}];
  if(pl.roe_ex_goodwill_pct){
    roeTraces.push({x:yrs,y:pl.roe_ex_goodwill_pct,type:'scatter',mode:'lines+markers',name:'ROE ex-goodwill',line:{color:'#27AE60',width:2.5,dash:'dash'}});
  }
  charts['ic-roe'] = {caption:'ROE % annual — reported vs. ex-goodwill (average balance methodology)', source:'Calculation: NI_adj / avg(Equity_y-1, Equity_y). Ex-goodwill removes Goodwill from equity denominator. Y-axis capped at 200% for visualization.',
    traces: roeTraces,
    layout:mkLayout({height:260,yaxis:{title:'%',ticksuffix:'%',gridcolor:'#E5E7EB',rangemode:'tozero'}})
  };
  }

  // Leverage chart (generic, requires balance_sheet + ebitda_adj_b). Net Debt consistent with IC funding-side.
  if(d.balance_sheet && d.balance_sheet.years && pl.ebitda_adj_b && d.net_cash_b){
    const bs = d.balance_sheet;
    const levYrs = bs.years;
    const netDebtArr = levYrs.map((y, bsIdx) => {
      const plIdx = yrs.indexOf(y);
      const nc = (plIdx >= 0 && d.net_cash_b[plIdx] != null) ? d.net_cash_b[plIdx] : 0;
      const ol = bs.lease_liab_b ? (bs.lease_liab_b[bsIdx] || 0) : 0;
      const fl = bs.finance_lease_liab_b ? (bs.finance_lease_liab_b[bsIdx] || 0) : 0;
      const s965 = bs.tcja_965_payable_b ? (bs.tcja_965_payable_b[bsIdx] || 0) : 0;
      return Math.round((-nc + ol + fl + s965) * 10) / 10;
    });
    // EBITDA is stored in $M in pl.ebitda_adj_b; convert to $B by /1000 for chart display
    const ebitdaArr = levYrs.map(y => {
      const plIdx = yrs.indexOf(y);
      if(plIdx < 0 || !pl.ebitda_adj_b[plIdx]) return null;
      const raw = pl.ebitda_adj_b[plIdx];
      // Same heuristic as IC %: if max value < 5000, assume $B; else $M
      const maxE = Math.max(...pl.ebitda_adj_b.filter(v => v != null && isFinite(v)));
      return maxE < 5000 ? raw : raw / 1000;
    });
    const ratioArr = netDebtArr.map((nd, i) => {
      const eb = ebitdaArr[i];
      return (eb && eb > 0) ? Math.round(nd / eb * 100) / 100 : null;
    });
    charts['ic-leverage'] = {caption:'Net Debt (lease-adjusted) and Net Debt / EBITDA',
      source:'SEC EDGAR 10-K BS + Leases note + Income Taxes note. Net Debt = −Net Cash + Op Lease + Finance Lease + TCJA §965 (consistent with IC framework v2). EBITDA adjusted for company-specific one-times (see data file comments). Negative bar = net cash position.',
      traces:[
        {x:levYrs, y:netDebtArr, type:'bar', name:'Net Debt ($B)', marker:{color: netDebtArr.map(v => v < 0 ? '#27AE60' : '#E74C3C')}},
        {x:levYrs, y:ratioArr, type:'scatter', mode:'lines+markers', name:'Net Debt / EBITDA (x)', yaxis:'y2', line:{color:'#1E3A5F', width:2.5}, marker:{size:8}}
      ],
      layout:mkLayout({height:320, yaxis:{title:'$B', gridcolor:'#E5E7EB', zeroline:true, zerolinecolor:'#6B7280', zerolinewidth:2}, yaxis2:{title:'x EBITDA', overlaying:'y', side:'right', gridcolor:'transparent', zeroline:true, zerolinecolor:'#6B7280'}})
    };
  }

  if(Array.isArray(d.market_cloud_infra_b)){
  charts['ic-mkt-cloud'] = {caption:'TAM Cloud Infra ($B) + YoY %', source:'Synergy Research Group + Gartner + IDC (Cloud Infrastructure TAM estimates)',
    traces:[
      {x:yrs,y:d.market_cloud_infra_b,type:'bar',name:'TAM Cloud ($B)',marker:{color:'#27AE60'}},
      {x:yrs,y:yoy(d.market_cloud_infra_b),type:'scatter',mode:'lines+markers',name:'YoY %',yaxis:'y2',line:{color:'#E74C3C',width:2}}
    ],
    layout:mkLayout({height:300,yaxis:{title:'$B',gridcolor:'#E5E7EB'},yaxis2:{title:'YoY %',overlaying:'y',side:'right',ticksuffix:'%',gridcolor:'transparent'}})
  };
  }

  if(d.share_ads){
  charts['ic-share-ads'] = {caption:'Market share digital ads global (%)', source:'eMarketer + WPP/GroupM + Magna Global (estimates de share)',
    traces:[
      {x:yrs,y:d.share_ads.google,type:'scatter',mode:'lines+markers',name:'Google',line:{color:'#1E3A5F',width:2.5}},
      {x:yrs,y:d.share_ads.meta,type:'scatter',mode:'lines+markers',name:'Meta',line:{color:'#3498DB',width:2}},
      {x:yrs,y:d.share_ads.amazon,type:'scatter',mode:'lines+markers',name:'Amazon',line:{color:'#F39C12',width:2}},
      {x:yrs,y:d.share_ads.bytedance,type:'scatter',mode:'lines+markers',name:'ByteDance/TikTok',line:{color:'#E74C3C',width:2}},
      {x:yrs,y:d.share_ads.other,type:'scatter',mode:'lines',name:'Others',line:{color:'#9CA3AF',width:1.5,dash:'dot'}}
    ],
    layout:mkLayout({height:300,yaxis:{title:'Share %',ticksuffix:'%',gridcolor:'#E5E7EB'}})
  };
  }

  if(d.share_cloud){
  charts['ic-share-cloud'] = {caption:'Market share Cloud Infra (%)', source:'Synergy Research Quarterly Cloud Market Share Reports 2010-2025',
    traces:[
      {x:yrs,y:d.share_cloud.aws,type:'scatter',mode:'lines+markers',name:'AWS',line:{color:'#F39C12',width:2.5}},
      {x:yrs,y:d.share_cloud.azure,type:'scatter',mode:'lines+markers',name:'Azure',line:{color:'#3498DB',width:2.5}},
      {x:yrs,y:d.share_cloud.gcp,type:'scatter',mode:'lines+markers',name:'GCP',line:{color:'#1E3A5F',width:2.5}},
      {x:yrs,y:d.share_cloud.oracle,type:'scatter',mode:'lines+markers',name:'Oracle',line:{color:'#E74C3C',width:2}},
      {x:yrs,y:d.share_cloud.other,type:'scatter',mode:'lines',name:'Others',line:{color:'#9CA3AF',width:1.5,dash:'dot'}}
    ],
    layout:mkLayout({height:300,yaxis:{title:'Share %',ticksuffix:'%',gridcolor:'#E5E7EB'}})
  };
  }

  if(d.peer_growth && d.peer_growth.uber_yoy){
  const pg = d.peer_growth;
  charts['ic-peer-growth'] = {caption:'Revenue YoY % — Uber vs. Lyft & DoorDash (2021-2025)', source:'Company filings — UBER, LYFT, DASH',
    traces:[
      {x:pg.years,y:pg.uber_yoy,type:'scatter',mode:'lines+markers',name:'Uber',line:{color:'#000000',width:2.5}},
      {x:pg.years,y:pg.lyft_yoy,type:'scatter',mode:'lines+markers',name:'Lyft',line:{color:'#E74C3C',width:2}},
      {x:pg.years,y:pg.dash_yoy,type:'scatter',mode:'lines+markers',name:'DoorDash',line:{color:'#27AE60',width:2}}
    ],
    layout:mkLayout({height:300,yaxis:{title:'YoY %',ticksuffix:'%',gridcolor:'#E5E7EB'}})
  };
  } else if(d.peer_growth && d.peer_growth.abnb_yoy){
  const pg = d.peer_growth;
  charts['ic-peer-growth'] = {caption:'Revenue YoY % — Airbnb vs. OTA peers (2021-2025)', source:'Company filings — ABNB, Booking (BKNG), Expedia (EXPE)',
    traces:[
      {x:pg.years,y:pg.abnb_yoy,type:'scatter',mode:'lines+markers',name:'ABNB', line:{color:'#FF5A5F',width:2.5}},
      {x:pg.years,y:pg.bkng_yoy,type:'scatter',mode:'lines+markers',name:'Booking',line:{color:'#1E3A5F',width:2}},
      {x:pg.years,y:pg.expe_yoy,type:'scatter',mode:'lines+markers',name:'Expedia',line:{color:'#F39C12',width:2}}
    ],
    layout:mkLayout({height:300,yaxis:{title:'YoY %',ticksuffix:'%',gridcolor:'#E5E7EB'}})
  };
  } else if(d.peer_growth && d.peer_growth.nflx_yoy){
  const pg = d.peer_growth;
  charts['ic-peer-growth'] = {caption:'Revenue YoY % — Netflix vs. streaming/internet peers (2016–2025)', source:'SEC EDGAR — 10-K filings of NFLX, DIS, AMZN, GOOGL',
    traces:[
      {x:pg.years,y:pg.nflx_yoy,  type:'scatter',mode:'lines+markers',name:'NFLX', line:{color:'#E50914',width:2.5}},
      {x:pg.years,y:pg.disney_yoy,type:'scatter',mode:'lines+markers',name:'Disney',line:{color:'#1E3A5F',width:2}},
      {x:pg.years,y:pg.amzn_yoy,  type:'scatter',mode:'lines+markers',name:'AMZN', line:{color:'#F39C12',width:2}},
      {x:pg.years,y:pg.googl_yoy, type:'scatter',mode:'lines+markers',name:'GOOGL',line:{color:'#27AE60',width:2}}
    ],
    layout:mkLayout({height:300,yaxis:{title:'YoY %',ticksuffix:'%',gridcolor:'#E5E7EB'}})
  };
  } else if(d.peer_growth && d.peer_growth.intc_yoy){
  const pg = d.peer_growth;
  charts['ic-peer-growth'] = {caption:'Revenue YoY % — Intel vs. AMD & Nvidia (2021-2025)', source:'SEC EDGAR — 10-K filings of INTC, AMD, NVDA',
    traces:[
      {x:pg.years,y:pg.intc_yoy,type:'scatter',mode:'lines+markers',name:'Intel',line:{color:'#1E3A5F',width:2.5}},
      {x:pg.years,y:pg.amd_yoy, type:'scatter',mode:'lines+markers',name:'AMD',  line:{color:'#E74C3C',width:2}},
      {x:pg.years,y:pg.nvda_yoy,type:'scatter',mode:'lines+markers',name:'Nvidia',line:{color:'#27AE60',width:2}}
    ],
    layout:mkLayout({height:300,yaxis:{title:'YoY %',ticksuffix:'%',gridcolor:'#E5E7EB'}})
  };
  } else if(d.peer_growth && d.peer_growth.googl_yoy){
  const pg = d.peer_growth;
  charts['ic-peer-growth'] = {caption:'Revenue YoY % — Big 5 tech (2016–2025)', source:'SEC EDGAR — 10-K filings of GOOGL, META, MSFT, AMZN, AAPL',
    traces:[
      {x:pg.years,y:pg.googl_yoy,type:'scatter',mode:'lines+markers',name:'GOOGL',line:{color:'#1E3A5F',width:2.5}},
      {x:pg.years,y:pg.meta_yoy, type:'scatter',mode:'lines+markers',name:'META', line:{color:'#3498DB',width:2}},
      {x:pg.years,y:pg.msft_yoy, type:'scatter',mode:'lines+markers',name:'MSFT', line:{color:'#27AE60',width:2}},
      {x:pg.years,y:pg.amzn_yoy, type:'scatter',mode:'lines+markers',name:'AMZN', line:{color:'#F39C12',width:2}},
      {x:pg.years,y:pg.aapl_yoy, type:'scatter',mode:'lines+markers',name:'AAPL', line:{color:'#E74C3C',width:2}}
    ],
    layout:mkLayout({height:300,yaxis:{title:'YoY %',ticksuffix:'%',gridcolor:'#E5E7EB'}})
  };
  }

  // NOVOS CHARTS para v3
  // Ad market evolution — only for companies with ad_market data (GOOGL/META)
  if(d.ad_market){
  const am = d.ad_market;
  const amYoy = yoy(am.total);
  charts['ic-ad-market-evol'] = {caption:'Global Advertising TAM by media type ($B) + YoY % total', source:'WPP/GroupM "This Year, Next Year" + MAGNA Global Ad Forecast + eMarketer (estimates 2015-2025)',
    traces:[
      {x:am.years,y:am.digital,type:'bar',name:'Digital', marker:{color:'#1E3A5F'}},
      {x:am.years,y:am.tv,     type:'bar',name:'TV',      marker:{color:'#E74C3C'}},
      {x:am.years,y:am.ooh,    type:'bar',name:'OOH',     marker:{color:'#F39C12'}},
      {x:am.years,y:am.print,  type:'bar',name:'Print',   marker:{color:'#8E44AD'}},
      {x:am.years,y:am.radio,  type:'bar',name:'Radio',   marker:{color:'#3498DB'}},
      {x:am.years,y:am.other,  type:'bar',name:'Others',  marker:{color:'#9CA3AF'}},
      {x:am.years,y:amYoy,     type:'scatter',mode:'lines+markers',name:'YoY % total',yaxis:'y2',line:{color:'#000',width:2.5}}
    ],
    layout:mkLayout({height:340,barmode:'stack',yaxis:{title:'$B',gridcolor:'#E5E7EB'},yaxis2:{title:'YoY %',overlaying:'y',side:'right',ticksuffix:'%',gridcolor:'transparent'}})
  };

  // Ad market mix evolution (stacked area %)
  const adTotal = am.total;
  charts['ic-ad-market-mix'] = {caption:'Advertising market mix (% of total)', source:'WPP/GroupM + MAGNA + eMarketer (% of total mix calculated)',
    traces:[
      {x:am.years,y:am.digital.map((v,i)=>Math.round(v/adTotal[i]*1000)/10),type:'scatter',mode:'lines',stackgroup:'a',name:'Digital',line:{color:'#1E3A5F'}},
      {x:am.years,y:am.tv.map((v,i)=>Math.round(v/adTotal[i]*1000)/10),     type:'scatter',mode:'lines',stackgroup:'a',name:'TV',     line:{color:'#E74C3C'}},
      {x:am.years,y:am.ooh.map((v,i)=>Math.round(v/adTotal[i]*1000)/10),    type:'scatter',mode:'lines',stackgroup:'a',name:'OOH',    line:{color:'#F39C12'}},
      {x:am.years,y:am.print.map((v,i)=>Math.round(v/adTotal[i]*1000)/10),  type:'scatter',mode:'lines',stackgroup:'a',name:'Print',  line:{color:'#8E44AD'}},
      {x:am.years,y:am.radio.map((v,i)=>Math.round(v/adTotal[i]*1000)/10),  type:'scatter',mode:'lines',stackgroup:'a',name:'Radio',  line:{color:'#3498DB'}},
      {x:am.years,y:am.other.map((v,i)=>Math.round(v/adTotal[i]*1000)/10),  type:'scatter',mode:'lines',stackgroup:'a',name:'Others', line:{color:'#9CA3AF'}}
    ],
    layout:mkLayout({height:300,yaxis:{title:'%',ticksuffix:'%',range:[0,100],gridcolor:'#E5E7EB'}})
  };
  }
  // Also guard market_cloud_infra_b (must be array for GOOGL flow)
  // (no-op placeholder; the existing GOOGL handler uses if(d.market_cloud_infra_b) but for MSFT/AMZN it's an object)

  // Cloud quarterly YoY
  if(d.cloud_quarterly){
  const cq = d.cloud_quarterly;
  charts['ic-cloud-q-yoy'] = {caption:'Quarterly Cloud YoY % — AWS, Azure, GCP (last 12 quarters)', source:'Quarterly 8-K earnings releases — AMZN (AWS), MSFT (Azure CC), GOOGL (Cloud)',
    traces:[
      {x:cq.labels,y:cq.aws_yoy,  type:'scatter',mode:'lines+markers',name:'AWS',  line:{color:'#F39C12',width:2.5}},
      {x:cq.labels,y:cq.azure_yoy,type:'scatter',mode:'lines+markers',name:'Azure',line:{color:'#3498DB',width:2.5}},
      {x:cq.labels,y:cq.gcp_yoy,  type:'scatter',mode:'lines+markers',name:'GCP',  line:{color:'#1E3A5F',width:2.5}}
    ],
    layout:mkLayout({height:300,yaxis:{title:'YoY %',ticksuffix:'%',gridcolor:'#E5E7EB'}})
  };
  }

  // Backlog quarterly
  if(d.backlog_quarterly){
  const bq = d.backlog_quarterly;
  charts['ic-backlog-q'] = {caption:'Quarterly Backlog / RPO ($B) — GOOGL Cloud vs. MSFT vs. AWS', source:'SEC 10-Q + quarterly earnings call transcripts (Remaining Performance Obligations / Backlog)',
    traces:[
      {x:bq.labels,y:bq.msft,  type:'scatter',mode:'lines+markers',name:'MSFT (RPO)',  line:{color:'#3498DB',width:2.5}},
      {x:bq.labels,y:bq.googl, type:'scatter',mode:'lines+markers',name:'GOOGL (Cloud backlog)', line:{color:'#1E3A5F',width:2.5}},
      {x:bq.labels,y:bq.amzn,  type:'scatter',mode:'lines+markers',name:'AMZN (AWS perf.obrig.)', line:{color:'#F39C12',width:2}}
    ],
    layout:mkLayout({height:300,yaxis:{title:'$B',gridcolor:'#E5E7EB'}})
  };
  }

  // Hyperscaler capex annual (only for companies with hyperscaler_capex data)
  if(d.hyperscaler_capex){
  const hc = d.hyperscaler_capex;
  charts['ic-hyperscaler-capex'] = {caption:'Annual Hyperscaler capex ($B) — GOOGL, META, MSFT, AMZN', source:'SEC EDGAR — 10-K Cash Flow Statements for GOOGL, META, MSFT, AMZN; 2026 = management guidance',
    traces:[
      {x:hc.years,y:hc.amzn, type:'bar',name:'AMZN', marker:{color:'#F39C12'}},
      {x:hc.years,y:hc.msft, type:'bar',name:'MSFT', marker:{color:'#3498DB'}},
      {x:hc.years,y:hc.googl,type:'bar',name:'GOOGL',marker:{color:'#1E3A5F'}},
      {x:hc.years,y:hc.meta, type:'bar',name:'META', marker:{color:'#8E44AD'}}
    ],
    layout:mkLayout({height:320,barmode:'group',yaxis:{title:'$B',gridcolor:'#E5E7EB'}})
  };
  }


  return charts;
}

function stockSpanYears(qLabels){
  if(!qLabels || !qLabels.length) return 0;
  const toDate = (lab) => {
    let m = /^([1-4])Q(\d{2}|\d{4})$/.exec(lab); if(m){ const q=+m[1]; let y=+m[2]; if(y<100)y+=2000; return new Date(y,(q-1)*3,1); }
    m = /^(\d{4})-Q([1-4])$/.exec(lab); if(m){ return new Date(+m[1],(+m[2]-1)*3,1); }
    m = /^(\d{4})-(\d{2})(-\d{2})?$/.exec(lab); if(m){ return new Date(+m[1],+m[2]-1,m[3]?+m[3].slice(1):1); }
    return null;
  };
  const a=toDate(qLabels[0]), b=toDate(qLabels[qLabels.length-1]);
  return (a&&b) ? (b-a)/(365.25*24*3600*1000) : 0;
}
function stockPeriodButtons(qLabels){
  const yr = stockSpanYears(qLabels);
  const defs = [ {p:'20Y',show:yr>10}, {p:'10Y',show:yr>5}, {p:'5Y',show:yr>2}, {p:'2Y',show:true}, {p:'YTD',show:true} ];
  const vis = defs.filter(d=>d.show);
  const active = vis.some(d=>d.p==='10Y') ? '10Y' : vis[0].p;
  return { html: vis.map(d=>'<button class="ic-period-btn'+(d.p===active?' active':'')+'" data-period="'+d.p+'">'+d.p+'</button>').join(''), active:active };
}
function buildICStockPrice(company){
  company = company || 'GOOGL';
  const d = window.INVESTMENT_CASE_DATA && window.INVESTMENT_CASE_DATA[company];
  if(!d || !d.stock_price) return null;
  // Normalize era colors in-place (by full-array index) so a stock_eras set that lacks `color`
  // still renders DISTINCT shading — and so the chart and the era cards use the SAME color per era.
  // (Bug: AVGO's eras had no `color` → every era shaded the same fallback grey.)
  (d.stock_eras || []).forEach((e,i)=>{ if(e && !e.color) e.color = ERA_PALETTE[i % ERA_PALETTE.length]; });
  const sd = {
    quarterly: { labels: d.stock_price.labels, close: d.stock_price.close, sp500: d.stock_price.sp500 || null },
    weekly:    d.stock_price_weekly ? { labels: d.stock_price_weekly.labels, close: d.stock_price_weekly.close, sp500: d.stock_price_weekly.sp500 || null } : null,
    eras:      d.stock_eras || []
  };
  // Attach each era's RELATIVE-vs-S&P performance (house rule: era accent color = relative
  // spread vs the benchmark, never the absolute move). See eraColor/_attachEraRelPerf.
  _attachEraRelPerf(sd);
  return sd;
}

// Helper: convert a quarter label like "2018-Q2" or "2018-Q1" to a YYYY-MM-DD date string.
// start=true → first day of quarter; start=false → last day of quarter.
function quarterLabelToDate(label, start){
  // Accept "YYYY-Qn" or "YYYY-MM" (legacy "2026-05" format used in some quarterly arrays)
  const qm = /^(\d{4})-Q([1-4])$/.exec(label);
  if(qm){
    const y = parseInt(qm[1],10), q = parseInt(qm[2],10);
    if(start){
      const m = (q-1)*3 + 1; // Q1→1, Q2→4, Q3→7, Q4→10
      return `${y}-${String(m).padStart(2,'0')}-01`;
    } else {
      const m = q*3; // Q1→3, Q2→6, Q3→9, Q4→12
      const day = (m===3||m===12) ? 31 : 30;
      return `${y}-${String(m).padStart(2,'0')}-${day}`;
    }
  }
  const mm = /^(\d{4})-(\d{2})$/.exec(label);
  if(mm){
    const y = mm[1], m = parseInt(mm[2],10);
    if(start) return `${y}-${mm[2]}-01`;
    const day = [31,28,31,30,31,30,31,31,30,31,30,31][m-1];
    return `${y}-${mm[2]}-${day}`;
  }
  // Fallback: assume already a date string
  return label;
}

// Returns the index in `labels` of the closest week to `targetDate` (YYYY-MM-DD).
// `mode`: 'after' → first label >= target; 'before' → last label <= target; 'nearest' → closest.
function findClosestWeekIdx(labels, targetDate, mode){
  if(!labels || !labels.length) return -1;
  if(mode === 'after'){
    for(let i=0; i<labels.length; i++) if(labels[i] >= targetDate) return i;
    return labels.length - 1;
  }
  if(mode === 'before'){
    for(let i=labels.length-1; i>=0; i--) if(labels[i] <= targetDate) return i;
    return 0;
  }
  // nearest
  let best = 0, bestDiff = Infinity;
  for(let i=0; i<labels.length; i++){
    const d = Math.abs(labels[i].localeCompare(targetDate));
    if(d < bestDiff){ bestDiff = d; best = i; }
  }
  return best;
}

// Filters stock price data by the selected period.
// Returns { labels, close, granularity, eraBounds }
//   granularity: 'quarterly' for MAX, 'weekly' for all others
//   eraBounds: per-era {start_idx, end_idx} computed from the original era quarter labels
function filterStockByPeriod(stockData, period, eras){
  // MAX → quarterly array, no slicing
  if(period === '25Y' || period === 'MAX' || period === '20Y'){
    const q = stockData.quarterly;
    let labels = q.labels;
    let close = q.close;
    let sp500 = q.sp500 || null;
    if(period === '20Y' && labels.length > 80){
      const _st = labels.length - 80;
      labels = labels.slice(_st); close = close.slice(_st); sp500 = sp500 ? sp500.slice(_st) : null;
    }
    // Robust era→quarter-index mapping. Two conventions exist:
    //   (a) mega-caps: era boundaries ARE quarter labels matching `labels` ("2018-Q2") → direct indexOf.
    //   (b) retailers: era boundaries are DATE strings ("2015-01-02") while labels are "1Q15" → indexOf
    //       fails (-1) and the eras silently vanish at MAX. Map by converting both sides to dates.
    const _anyQToDate = (label) => {
      if(label == null) return null;
      let m = /^([1-4])Q(\d{2}|\d{4})$/.exec(label);            // "1Q15" / "2Q2026"
      if(m){ const qn=+m[1]; let y=+m[2]; if(y<100) y+=2000; return `${y}-${String((qn-1)*3+1).padStart(2,'0')}-01`; }
      m = /^(\d{4})-Q([1-4])$/.exec(label);                      // "2018-Q2"
      if(m){ return `${m[1]}-${String((+m[2]-1)*3+1).padStart(2,'0')}-01`; }
      m = /^(\d{4})-(\d{2})(-\d{2})?$/.exec(label);              // "2026-05" or "2015-01-02"
      if(m){ return `${m[1]}-${m[2]}-01`; }
      return null;
    };
    const qDates = labels.map(_anyQToDate);
    const eraIdx = (boundary) => {
      const direct = labels.indexOf(boundary);                  // convention (a)
      if(direct >= 0) return direct;
      const bd = _anyQToDate(boundary);                         // convention (b) — boundary is a date
      if(!bd) return -1;
      let idx = -1;
      for(let k=0;k<qDates.length;k++){ if(qDates[k] && qDates[k] <= bd) idx = k; }  // last quarter starting on/before the date
      return idx < 0 ? 0 : idx;
    };
    const _winFirst = qDates[0], _winLast = qDates[qDates.length-1];
    const eraBounds = (eras||[]).map(e => {
      const _ed = _anyQToDate(e.end), _sd = _anyQToDate(e.start);
      if(_ed && _winFirst && _ed < _winFirst) return { era:e, s_idx:-1, e_idx:-1 };
      if(_sd && _winLast && _sd > _winLast) return { era:e, s_idx:-1, e_idx:-1 };
      return { era: e, s_idx: eraIdx(e.start), e_idx: eraIdx(e.end) };
    });
    return { labels, close, sp500, granularity:'quarterly', eraBounds };
  }
  // Weekly array → period filter
  const w = stockData.weekly;
  if(!w) return null;
  const allLabels = w.labels;
  const allClose = w.close;
  const allSp = w.sp500 || null;
  const n = allLabels.length;
  const lastLabel = allLabels[n-1];
  let startIdx = 0;
  if(period === '10Y') startIdx = Math.max(0, n - 521);  // ~52*10 + 1
  else if(period === '5Y')  startIdx = Math.max(0, n - 261);
  else if(period === '2Y')  startIdx = Math.max(0, n - 105);
  else if(period === 'YTD'){
    const curYear = lastLabel.substring(0,4);
    const ytdStart = allLabels.findIndex(l => l.startsWith(curYear));
    startIdx = ytdStart >= 0 ? ytdStart : Math.max(0, n - 52);
  }
  const labels = allLabels.slice(startIdx);
  const close = allClose.slice(startIdx);
  const sp500 = allSp ? allSp.slice(startIdx) : null;
  // Map each era's quarter-label boundaries to weekly index within the sliced range
  const firstDate = labels[0];
  const lastDate  = labels[labels.length-1];
  const eraBounds = (eras||[]).map(e => {
    const sDate = quarterLabelToDate(e.start, true);
    const eDate = quarterLabelToDate(e.end, false);
    // Skip eras entirely outside the visible range
    if(eDate < firstDate) return { era:e, s_idx:-1, e_idx:-1 };
    if(sDate > lastDate)  return { era:e, s_idx:-1, e_idx:-1 };
    // Clip to visible range
    const sUse = sDate < firstDate ? firstDate : sDate;
    const eUse = eDate > lastDate ? lastDate : eDate;
    const s_idx = findClosestWeekIdx(labels, sUse, 'after');
    const e_idx = findClosestWeekIdx(labels, eUse, 'before');
    return { era:e, s_idx, e_idx };
  });
  return { labels, close, sp500, granularity:'weekly', eraBounds };
}

// ─── Visual element renderers ─────────────────────────────
function renderICTimeline(events){
  const CAT_LABEL = {fundacao:'Founding', produto:'Product', governanca:'Governance', mercado:'Market', tecnologia:'Technology', tech:'Technology', ma:'M&A', regulacao:'Regulation', regulatorio:'Regulatory', financeiro:'Financial', estrategia:'Strategy', riscos:'Risks', management:'Management', coverage:'Coverage'};
  let h = '<div class="ic-timeline">';
  events.forEach(e=>{
    h += `<div class="ic-tl-event"><div class="ic-tl-dot ${e.cat}"></div>`;
    h += `<span class="ic-tl-year">${e.year}</span>`;
    h += `<span class="ic-tl-cat">${CAT_LABEL[e.cat] || e.cat}</span>`;
    h += `<span class="ic-tl-title">${e.title}</span>`;
    h += `<div class="ic-tl-desc">${e.desc}</div>`;
    h += `<div class="ic-tl-impact">${e.impact}</div></div>`;
  });
  return h + '</div><div class=\"ic-source\"><b>Source:</b> Investor Relations + historical press releases + SEC filings (milestone dates verified)</div>';
}

function renderICFlywheel(nodes){
  const n = nodes.length;
  const FWPAL=['#1E3A5F','#3498DB','#27AE60','#F39C12','#E74C3C','#8E44AD'];
  const cx = 270, cy = 230, r = 160, BR = 54;
  const wrap = (str, maxChars) => { const words=String(str).split(' '); const lines=[]; let cur=''; words.forEach(w=>{ if((cur+' '+w).trim().length>maxChars){ if(cur)lines.push(cur); cur=w; } else cur=(cur+' '+w).trim(); }); if(cur)lines.push(cur); return lines; };
  let svg = '<div class="ic-flywheel-wrap"><svg viewBox="0 0 540 470" xmlns="http://www.w3.org/2000/svg">';
  svg += `<circle cx="${cx}" cy="${cy}" r="${r+34}" fill="none" stroke="#EFF4FB" stroke-width="2"/>`;
  svg += `<text x="${cx}" y="${cy-4}" text-anchor="middle" font-size="14" font-weight="700" fill="#1E3A5F">FLYWHEEL</text>`;
  svg += `<text x="${cx}" y="${cy+15}" text-anchor="middle" font-size="10.5" fill="#6B7280">self-reinforcing moat</text>`;
  for(let i=0;i<n;i++){
    const a1 = (i/n)*2*Math.PI - Math.PI/2 + 0.20;
    const a2 = ((i+1)/n)*2*Math.PI - Math.PI/2 - 0.20;
    const x1 = cx + (r-10)*Math.cos(a1);
    const y1 = cy + (r-10)*Math.sin(a1);
    const x2 = cx + (r-10)*Math.cos(a2);
    const y2 = cy + (r-10)*Math.sin(a2);
    const mx = cx + (r-50)*Math.cos((a1+a2)/2);
    const my = cy + (r-50)*Math.sin((a1+a2)/2);
    svg += `<path d="M ${x1} ${y1} Q ${mx} ${my} ${x2} ${y2}" fill="none" stroke="#9CA3AF" stroke-width="1.6" marker-end="url(#fw-arrow)"/>`;
  }
  svg += '<defs><marker id="fw-arrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L0,6 L6,3 z" fill="#9CA3AF"/></marker></defs>';
  nodes.forEach((node,i)=>{
    const angle = (i/n)*2*Math.PI - Math.PI/2;
    const nx = cx + r*Math.cos(angle);
    const ny = cy + r*Math.sin(angle);
    svg += `<g><circle cx="${nx}" cy="${ny}" r="${BR}" fill="${node.color||FWPAL[i%FWPAL.length]}" opacity="0.92"/>`;
    const labLines = wrap(node.label, 13);
    const subLines = node.sub ? node.sub.split('<br>') : [];
    const total = labLines.length + subLines.length;
    let yy = ny - (total-1)*6.5;
    labLines.forEach(line=>{ svg += `<text x="${nx}" y="${yy}" text-anchor="middle" font-size="10" font-weight="700" fill="#fff">${line}</text>`; yy+=13; });
    subLines.forEach(line=>{ svg += `<text x="${nx}" y="${yy}" text-anchor="middle" font-size="8.5" fill="#fff" opacity="0.9">${line}</text>`; yy+=11; });
    svg += `</g>`;
  });
  return svg + '</svg></div><div class=\"ic-source\" style=\"text-align:right\"><b>Source:</b> own qualitative analysis based on Investor Relations + 10-K</div>';
}

function renderICSegTable(segments, ebitNote){
  let h = '<table class="ic-cmp-table"><thead><tr>';
  h += '<th>Segment</th><th class="num">Revenue 2025 ($B)</th><th class="num">YoY %</th><th class="num">Est. EBIT margin</th><th class="num">Est. % of consol. EBIT</th>';
  h += '</tr></thead><tbody>';
  let sum = 0;
  segments.forEach(s=>{
    const yoyClass = s.yoy_2025>=0?'pos':'neg';
    const ebClass  = s.contrib_ebit_pct>=0?'pos':'neg';
    h += `<tr><td class="label" style="border-left:4px solid ${s.color||'#9CA3AF'}">${s.name}</td>`;
    h += `<td class="num">${s.size_2025!=null?Number(s.size_2025).toFixed(1):'—'}</td>`;
    h += `<td class="num ${yoyClass}">${s.yoy_2025!=null?(s.yoy_2025>=0?'+':'')+s.yoy_2025+'%':'—'}</td>`;
    h += `<td class="num">${s.ebit_margin_est!=null?s.ebit_margin_est+'%':'—'}</td>`;
    h += `<td class="num ${ebClass}">${s.contrib_ebit_pct!=null?(s.contrib_ebit_pct>=0?'+':'')+s.contrib_ebit_pct+'%':'—'}</td>`;
    h += '</tr>';
    if(s.contrib_ebit_pct!=null) sum += s.contrib_ebit_pct;
  });
  h += `<tr style="background:#F4F8FC;font-weight:600"><td>Total</td><td></td><td></td><td></td><td class="num">${segments.some(x=>x.contrib_ebit_pct!=null)?sum+'%':'—'}</td></tr>`;
  h += '</tbody></table>';
  const noteText = ebitNote || 'EBIT margins and % of consolidated EBIT are analyst estimates (companies typically do not disclose full segment P&L). Calculation: segment revenue × estimated segment margin, divided by total operating income. Sums may differ from 100% due to unallocated corporate items or cross-segment items.';
  h += '<div class="ic-source"><b>Methodology / source:</b> ' + noteText + '</div>';
  return h;
}

function renderICStrategyTable(strategy){
  let h = '<table class="ic-cmp-table"><thead><tr><th>Dimension</th>';
  strategy.competitors.forEach(c=>h += `<th>${c}</th>`);
  h += '</tr></thead><tbody>';
  strategy.rows.forEach(row=>{
    h += `<tr><td class="label">${row.dim}</td>`;
    row.values.forEach(v=>h += `<td>${v}</td>`);
    h += '</tr>';
  });
  return h + '</tbody></table><div class=\"ic-source\"><b>Source:</b> Investor presentations + 10-K filings + 10-Q for the respective companies; own qualitative analysis of strategic positioning</div>';
}

function renderICCAGRMini(label, values){
  const n = values.length;
  function cagr(yrs){
    if(n<=yrs) return null;
    const start = values[n-1-yrs], end = values[n-1];
    if(!start || start<=0) return null;
    return (Math.pow(end/start, 1/yrs) - 1) * 100;
  }
  const c10 = cagr(10), c5 = cagr(5), c2 = cagr(2);
  const fmt = v => v===null ? '—' : v.toFixed(1) + '%';
  let h = '<div class="ic-cagr-mini"><div class="label">' + label + ' — CAGR</div>';
  h += '<table><thead><tr><th>10Y</th><th>5Y</th><th>2Y</th></tr></thead>';
  h += `<tbody><tr><td>${fmt(c10)}</td><td>${fmt(c5)}</td><td>${fmt(c2)}</td></tr></tbody></table></div>`;
  return h;
}

// CAGR table by segment (10Y/5Y/2Y) — used next to the Business Model donut
function renderICSegCAGR(d){
  // Detect segments based on existing revenue keys
  const isMeta = d.revenue && d.revenue.ads !== undefined;
  const isMsft = d.revenue && d.revenue.pbp !== undefined;
  const isAmzn = d.revenue && d.revenue.na !== undefined && d.revenue.aws !== undefined;
  const isAapl = d.revenue && d.revenue.iphone !== undefined;
  const isNflx = d.revenue && d.revenue.ucan !== undefined;
  const isAbnb = d.ops !== undefined && d.revenue && d.revenue.na !== undefined && d.revenue.aws === undefined;
  const isUber = d.ops !== undefined && d.revenue && d.revenue.mobility !== undefined;
  const isIntc = d.revenue && d.revenue.ccg !== undefined;
  const isAdbe = d.revenue && d.revenue.subscription !== undefined && d.revenue.product !== undefined && d.revenue.products_services !== undefined;
  const isWday = !isAdbe && d.revenue && d.revenue.subscription !== undefined && d.revenue.services !== undefined && d.revenue.merchant === undefined;
  const isShop = d.revenue && d.revenue.subscription !== undefined && !isWday && !isAdbe;
  const isCost = d.revenue && d.revenue.mem_fee !== undefined;
  const isWmt  = d.revenue && d.revenue.us !== undefined && d.revenue.sams !== undefined;
  const isTgt  = d.revenue && d.revenue.merchandise !== undefined;
  const isBby  = d.revenue && d.revenue.domestic !== undefined && d.revenue.international !== undefined;
  const isTsm  = d.revenue && d.revenue.hpc !== undefined && d.revenue.smartphone !== undefined;
  const isAmd  = d.revenue && d.revenue.client !== undefined && d.revenue.embedded !== undefined;
  const isCsco = d.revenue && d.revenue.networking !== undefined && d.revenue.observability !== undefined;
  const isSndk = d.revenue && d.revenue.datacenter !== undefined && d.revenue.edge !== undefined;
  const isGoog = d.revenue && d.revenue.search !== undefined;
  const isCrm  = d.revenue && d.revenue.sales !== undefined && d.revenue.marketing_commerce !== undefined;
  const isNow = d.revenue && d.revenue.na !== undefined && d.revenue.emea !== undefined
                && d.revenue.apac !== undefined && d.revenue.latam === undefined
                && d.revenue.aws === undefined && d.ops === undefined;
  const isSap = d.revenue && d.revenue.cloud !== undefined && d.revenue.software_support !== undefined && d.revenue.software_licenses !== undefined;
  const isOrcl = d.revenue && d.revenue.cloud_services_support !== undefined && d.revenue.cloud_license_onprem !== undefined && d.revenue.hardware !== undefined;
  const isBkng = d.revenue && d.revenue.merchant !== undefined && d.revenue.agency !== undefined && d.revenue.advertising !== undefined;
  const isExpe = d.revenue && d.revenue.b2c !== undefined && d.revenue.b2b !== undefined && d.revenue.trivago !== undefined;
  const isTjx = d.revenue && d.revenue.marmaxx !== undefined && d.revenue.homegoods !== undefined;
  const isPlnt = d.revenue && d.revenue.franchise !== undefined && d.revenue.equipment !== undefined && d.revenue.corporate !== undefined;
  // Samsung Electronics — conglomerate SOTP segments (DX/DS/SDC/Harman). Segment series is the
  // DX-regime FY2021-2025 (leading-null 2015-2020 = old IM/CE/DS/DP regime), so the 10Y/5Y CAGRs
  // honestly read "—" (the cagr()/yoy() helpers null out on a null/≤0 start) while 2Y/YoY compute.
  const isSamsung = d.revenue && d.revenue.dx !== undefined && d.revenue.ds !== undefined && d.revenue.sdc !== undefined && d.revenue.harman !== undefined;
  const isDis = d.revenue && d.revenue.entertainment !== undefined && d.revenue.experiences !== undefined && d.revenue.sports !== undefined;
  const isVrt = d.revenue && d.revenue.americas !== undefined && d.revenue.products !== undefined && d.revenue.emea !== undefined;
  const isEtn = d.revenue && d.revenue.electrical_americas !== undefined;
  const isGev = d.revenue && d.revenue.power !== undefined && d.revenue.wind !== undefined && d.revenue.electrification !== undefined;
  let segs;
  if(isVrt){
    segs = [{k:'americas',name:'Americas'},{k:'apac',name:'APAC'},{k:'emea',name:'EMEA'},{k:'total',name:'Total'}];
  } else if(isEtn){
    segs = [{k:'electrical_americas',name:'Electrical Americas'},{k:'electrical_global',name:'Electrical Global'},{k:'aerospace',name:'Aerospace'},{k:'vehicle',name:'Vehicle (to spin)'},{k:'emobility',name:'eMobility (to spin)'},{k:'total',name:'Total'}];
  } else if(isGev){
    segs = [{k:'power',name:'Power'},{k:'wind',name:'Wind'},{k:'electrification',name:'Electrification'},{k:'total',name:'Total'}];
  } else if(isSamsung){
    segs = [{k:'dx',name:'DX (Mobile + VD/DA)'},{k:'ds',name:'DS (Semiconductor)'},{k:'sdc',name:'SDC (Display)'},{k:'harman',name:'Harman'},{k:'total',name:'Total (consolidated)'}];
  } else if(isDis){
    segs = [{k:'entertainment',name:'Entertainment'},{k:'experiences',name:'Experiences'},{k:'sports',name:'Sports (ESPN)'},{k:'total',name:'Total'}];
  } else if(isExpe){
    segs = [{k:'b2c',name:'B2C'},{k:'b2b',name:'B2B'},{k:'trivago',name:'trivago'},{k:'total',name:'Total'}];
  } else if(isTjx){
    segs = [{k:'marmaxx',name:'Marmaxx (US)'},{k:'homegoods',name:'HomeGoods (US)'},{k:'canada',name:'TJX Canada'},{k:'intl',name:'TJX International'},{k:'total',name:'Total'}];
  } else if(isPlnt){
    segs = [{k:'franchise',name:'Franchise'},{k:'corporate',name:'Corporate-owned'},{k:'equipment',name:'Equipment'},{k:'total',name:'Total'}];
  } else if(isBkng){
    segs = [{k:'merchant',name:'Merchant'},{k:'agency',name:'Agency'},{k:'advertising',name:'Advertising & other'},{k:'total',name:'Total'}];
  } else if(isOrcl){
    segs = [{k:'cloud_services_support',name:'Cloud services & support'},{k:'cloud_license_onprem',name:'Cloud license & on-prem'},{k:'hardware',name:'Hardware'},{k:'services',name:'Services'},{k:'total',name:'Total'}];
  } else if(isSap){
    segs = [{k:'cloud',name:'Cloud'},{k:'software_support',name:'Software Support'},{k:'software_licenses',name:'Software Licenses'},{k:'services',name:'Services'},{k:'total',name:'Total'}];
  } else if(isAdbe){
    segs = [{k:'subscription',name:'Subscription'},{k:'products_services',name:'Product & Services'},{k:'total',name:'Total'}];
  } else if(isWday){
    segs = [{k:'subscription',name:'Subscription'},{k:'services',name:'Professional Services'},{k:'total',name:'Total'}];
  } else if(isNow){
    segs = [{k:'na',name:'North America'},{k:'emea',name:'EMEA'},{k:'apac',name:'Asia Pacific'},{k:'total',name:'Total'}];
  } else if(isCrm){
    segs = [{k:'sales',name:'Sales'},{k:'service',name:'Service'},{k:'platform',name:'Platform & Slack'},{k:'marketing_commerce',name:'Marketing & Commerce'},{k:'data',name:'Data (Tableau/MuleSoft)'},{k:'total',name:'Total'}];
  } else if(isCsco){
    segs = [{k:'networking',name:'Networking'},{k:'security',name:'Security'},{k:'collab',name:'Collaboration'},{k:'observability',name:'Observability'},{k:'total',name:'Total'}];
  } else if(isSndk){
    segs = [{k:'datacenter',name:'Datacenter'},{k:'edge',name:'Edge'},{k:'consumer',name:'Consumer'},{k:'total',name:'Total'}];
  } else if(isAmd){
    segs = [{k:'dc',name:'Data Center'},{k:'client',name:'Client'},{k:'gaming',name:'Gaming'},{k:'embedded',name:'Embedded'},{k:'total',name:'Total'}];
  } else if(isTsm){
    segs = [{k:'hpc',name:'HPC'},{k:'smartphone',name:'Smartphone'},{k:'iot',name:'IoT'},{k:'auto',name:'Automotive'},{k:'dce',name:'DCE & Other'},{k:'total',name:'Total'}];
  } else if(isCost){
    segs = [{k:'net_sales',name:'Net Merchandise Sales'},{k:'mem_fee',name:'Membership Fee Income'},{k:'total',name:'Total'}];
  } else if(isWmt){
    segs = [{k:'us',name:'Walmart US'},{k:'intl',name:'International'},{k:'sams',name:"Sam's Club"},{k:'total',name:'Total'}];
  } else if(isTgt){
    segs = [{k:'merchandise',name:'Merchandise'},{k:'other',name:'Other Revenue'},{k:'total',name:'Total'}];
  } else if(isBby){
    segs = [{k:'domestic',name:'Domestic'},{k:'international',name:'International'},{k:'total',name:'Total'}];
  } else if(isShop){
    segs = [{k:'subscription',name:'Subscription Solutions'},{k:'merchant',name:'Merchant Solutions'},{k:'total',name:'Total'}];
  } else if(isIntc){
    segs = [{k:'ccg',name:'CCG (Client)'},{k:'dcai',name:'DCAI (Data Center & AI)'},{k:'foundry',name:'Intel Foundry (ext)'},{k:'other',name:'All Other'},{k:'total',name:'Total'}];
  } else   if(isUber){
    segs = [{k:'mobility',name:'Mobility'},{k:'delivery',name:'Delivery'},{k:'freight',name:'Freight'},{k:'total',name:'Total'}];
  } else if(isAbnb){
    segs = [{k:'na',name:'North America'},{k:'emea',name:'EMEA'},{k:'latam',name:'Latin America'},{k:'apac',name:'Asia-Pacific'},{k:'total',name:'Total'}];
  } else if(isNflx){
    segs = [{k:'ucan',name:'UCAN'},{k:'emea',name:'EMEA'},{k:'latam',name:'LATAM'},{k:'apac',name:'APAC'},{k:'total',name:'Total'}];
  } else if(isAapl){
    segs = [{k:'iphone',name:'iPhone'},{k:'services',name:'Services'},{k:'mac',name:'Mac'},{k:'wearables',name:'Wearables/HA'},{k:'ipad',name:'iPad'},{k:'total',name:'Total'}];
  } else if(isAmzn){
    segs = [{k:'na',name:'NA Retail'},{k:'intl',name:'International'},{k:'aws',name:'AWS'},{k:'total',name:'Total'}];
  } else if(isMsft){
    segs = [{k:'pbp',name:'PBP'},{k:'ic',name:'IC (Azure)'},{k:'mpc',name:'MPC'},{k:'total',name:'Total'}];
  } else if(isMeta){
    segs = [{k:'ads',name:'Ads (FoA)'},{k:'fa_oth',name:'FoA Other'},{k:'rl',name:'Reality Labs'},{k:'total',name:'Total'}];
  } else if(isGoog){
    segs = [{k:'search',name:'Search'},{k:'youtube',name:'YouTube'},{k:'network',name:'Network'},
            {k:'subs',name:'Subs/Devices'},{k:'cloud',name:'Cloud'},{k:'bets',name:'Other Bets'},{k:'total',name:'Total'}];
  } else if(Array.isArray(d.seg_cagr) && d.seg_cagr.length){
    segs = d.seg_cagr;   // generic data-driven fallback (book-wide GOOGL-pattern rollout 2026-06-24): each {k,name} maps to a d.revenue.<k> array
  } else {
    // Unrecognized / single-segment company (e.g. KR, MU, AVGO) — no segment-revenue split to tabulate.
    return '';
  }
  function cagr(arr, yrs){
    if(!arr || !arr.length) return null;
    const n = arr.length;
    if(n<=yrs) return null;
    const start = arr[n-1-yrs], end = arr[n-1];
    if(!start || start<=0) return null;
    return (Math.pow(end/start, 1/yrs) - 1) * 100;
  }
  function yoy(arr){
    if(!arr || arr.length < 2) return null;
    const n = arr.length, prev = arr[n-2], curr = arr[n-1];
    if(!prev || prev <= 0) return null;
    return (curr/prev - 1) * 100;
  }
  const fmt = v => v===null ? '—' : v.toFixed(1) + '%';
  let h = '<div class="ic-seg-cagr"><div class="title">CAGR & YoY by Segment</div><table>';
  h += '<thead><tr><th>Segment</th><th>10Y</th><th>5Y</th><th>2Y</th><th>YoY</th></tr></thead><tbody>';
  segs.forEach(s=>{
    const arr = d.revenue[s.k];
    const isTotal = s.k === 'total';
    h += `<tr${isTotal?' style="font-weight:700;background:#F4F8FC;border-top:1px solid #1E3A5F"':''}><td>${s.name}</td><td>${fmt(cagr(arr,10))}</td><td>${fmt(cagr(arr,5))}</td><td>${fmt(cagr(arr,2))}</td><td>${fmt(yoy(arr))}</td></tr>`;
  });
  return h + '</tbody></table><div class=\"ic-source\"><b>Source:</b> SEC EDGAR 10-K (revenue by segment); CAGRs and YoY calculated</div></div>';
}

// Tabela de formatos do digital advertising (linha por formato)
function renderICAdFormatTable(formats){
  let h = '<table class="ic-cmp-table"><thead><tr>';
  h += '<th>Format</th><th class="num">% of digital (2025)</th><th class="num">YoY Growth</th><th>Leading players / notes</th>';
  h += '</tr></thead><tbody>';
  formats.forEach(f=>{
    const gClass = f.growth>=10?'pos':(f.growth<5?'neg':'');
    h += `<tr><td class="label">${f.name}</td>`;
    h += `<td class="num">${f.pct!=null?f.pct+'%':'—'}</td>`;
    h += `<td class="num ${gClass}">${f.growth!=null?'+'+f.growth+'%':'—'}</td>`;
    h += `<td>${f.notes}</td></tr>`;
  });
  return h + '</tbody></table><div class=\"ic-source\"><b>Source:</b> MAGNA Global Ad Forecast 2025 + WPP/GroupM + eMarketer (format breakdown and growth)</div>';
}

// Cards de apps da Family of Apps — overview por app (single column, tabela-like)
function renderICProductApps(apps){
  if(!apps || !apps.length) return '';
  let h = '<table class="ic-cmp-table" style="margin:12px 0"><thead><tr>';
  h += '<th>App</th><th class="num">MAU</th><th class="num">DAU</th><th class="num">% FoA Revenue</th><th>Role</th><th>Demographics</th><th>Attention</th>';
  h += '</tr></thead><tbody>';
  apps.forEach(a => {
    h += `<tr><td class="label">${a.name}</td>`;
    h += `<td class="num">${a.mau_b!=null?a.mau_b+'B':'—'}</td>`;
    h += `<td class="num">${a.dau_b!=null?a.dau_b+'B':'—'}</td>`;
    h += `<td class="num">${a.rev_share_2025_pct!=null?a.rev_share_2025_pct+'%':'—'}</td>`;
    h += `<td>${a.role||''}</td>`;
    h += `<td style="font-size:11px">${a.demographics||'—'}</td>`;
    h += `<td style="font-size:11px;color:#9C2A2A">${a.concern||''}</td>`;
    h += '</tr>';
  });
  return h + '</tbody></table><div class="ic-source"><b>Source:</b> Meta Investor Relations + analyst estimates (Sensor Tower, eMarketer); Meta parou de disclosar revenue por app desde 2023</div>';
}

// Top 5 Shareholders — tree visual com card por shareholder
function renderICShareholders(top5, otherPct, rootLabel){
  if(!top5 || !top5.length) return '';
  let h = '<div class="ic-sh-tree">';
  h += '<div style="text-align:center"><div class="ic-sh-root">' + (rootLabel || 'Company') + '</div></div>';
  h += '<div class="ic-sh-branches">';
  top5.forEach(s=>{
    h += `<div class="ic-sh-card ${s.type}">`;
    h += `<div class="ic-sh-name">${s.name}</div>`;
    h += `<div class="ic-sh-pct"><span class="econ">${s.pct!=null?s.pct+'%':'—'}</span>`;
    h += `${s.voting_pct!=null?`<span class="voting">voto: <b>${s.voting_pct}%</b></span>`:''}</div>`;
    h += `<div class="ic-sh-notes">${s.notes}</div>`;
    h += '</div>';
  });
  h += '</div>';
  if(otherPct){
    h += `<div class="ic-sh-others">+ Others (smaller institutionals, retail, minority ETFs): <b>~${otherPct}%</b> economic</div>`;
  }
  return h + '<div class=\"ic-source\"><b>Source:</b> SEC 13F filings (institutional holders) + company proxy statement (founder / Class B super-voting holdings) + 10-K (share-class structure). Economic % = ownership; voting % reflects super-voting shares where applicable.</div></div>';
}

// Management-team table — Name | Position | Year joined | Background. Driven by d.management_team
// (an array of {name, role, joined, bg}); auto-prepended to the Management & Governance section by
// renderInvestmentCase for any company that has the array. Returns '' if absent (graceful).
function renderICMgmtTeam(team){
  if(!Array.isArray(team) || !team.length) return '';
  let h = '<h4 style="color:#1E3A5F;font-size:14px;margin:2px 0 6px;font-weight:700">Management team</h4>';
  h += '<table style="width:100%;font-size:12px;border-collapse:collapse;margin:6px 0 14px">';
  h += '<thead style="background:#F2F6FC;border-bottom:2px solid #1E3A5F"><tr>'
    +  '<th style="text-align:left;padding:6px 8px;white-space:nowrap">Name</th>'
    +  '<th style="text-align:left;padding:6px 8px">Position</th>'
    +  '<th style="text-align:center;padding:6px 8px;white-space:nowrap">Joined</th>'
    +  '<th style="text-align:left;padding:6px 8px">Background</th></tr></thead><tbody>';
  team.forEach((m,i)=>{
    const shade = (i%2) ? 'background:#FAFBFD;' : '';
    h += '<tr style="'+shade+'border-bottom:1px solid #eee">'
      +  '<td style="padding:6px 8px;vertical-align:top"><b>'+(m.name||'')+'</b></td>'
      +  '<td style="padding:6px 8px;vertical-align:top">'+(m.role||'')+'</td>'
      +  '<td style="padding:6px 8px;text-align:center;vertical-align:top;white-space:nowrap">'+(m.joined!=null&&m.joined!==''?m.joined:'—')+'</td>'
      +  '<td style="padding:6px 8px;vertical-align:top;line-height:1.5">'+(m.bg||'')+'</td></tr>';
  });
  h += '</tbody></table>';
  h += '<div class="ic-source"><b>Source:</b> company 10-K / proxy statement (DEF 14A) executive-officer disclosures + company leadership bios. "Joined" = year the executive joined the company (per filings/company bios); "—" where not disclosed.</div>';
  return h;
}

// Cross-coverage box — the synthesis links that tie this name into the Themes
// view + its cohort peers in coverage. Data-driven off THEME_MEMBERSHIP /
// THEME_PEERS (built by scripts/build_themes.js into data/themes.js). Returns
// '' when the data isn't loaded (e.g. the sanity-check bundle) or the company
// isn't mapped — fully graceful, never breaks an IC render.
function renderICCrossCoverage(company){
  if(typeof THEME_MEMBERSHIP === 'undefined' || !THEME_MEMBERSHIP || !THEME_MEMBERSHIP[company]) return '';
  const themes = THEME_MEMBERSHIP[company] || [];
  if(!themes.length) return '';
  const peers = (typeof THEME_PEERS !== 'undefined' && THEME_PEERS && THEME_PEERS[company]) ? THEME_PEERS[company] : [];
  const chipBase = 'display:inline-block;font-size:12px;font-weight:600;border-radius:6px;padding:3px 9px;margin:3px 4px 3px 0;text-decoration:none;cursor:pointer;line-height:1.5;';
  let h = '<div style="background:#F4F8FD;border:1px solid #D6E2F0;border-radius:8px;padding:13px 15px;margin:18px 0 4px">';
  h += '<div style="font-size:11px;font-weight:700;letter-spacing:.5px;text-transform:uppercase;color:#3B5378;margin-bottom:8px">Cross-coverage</div>';
  // Themes this name sits in → open the Themes view at that page.
  h += '<div style="font-size:12.5px;color:#1F2937;margin-bottom:9px"><b>Themes:</b> ';
  themes.forEach(t=>{
    h += '<a href="#" onclick="switchTopBar(\'themes\');if(typeof showTheme===\'function\')showTheme(\''+t.slug+'\');return false" '
      +  'style="'+chipBase+'background:#E7EFFA;border:1px solid #C2D6EE;color:#1E3A5F" '
      +  'onmouseover="this.style.background=\'#1E3A5F\';this.style.color=\'#fff\'" '
      +  'onmouseout="this.style.background=\'#E7EFFA\';this.style.color=\'#1E3A5F\'">'+t.title+'</a>';
  });
  h += '</div>';
  // Cohort peers in coverage → jump to that company's Overview.
  if(peers.length){
    h += '<div style="font-size:12.5px;color:#1F2937"><b>Cohort peers in coverage:</b> ';
    peers.forEach(p=>{
      h += '<a href="#" onclick="goToCompany(\''+p+'\');return false" '
        +  'style="'+chipBase+'background:#EDF3EC;border:1px solid #CADCC6;color:#2C5234" '
        +  'onmouseover="this.style.background=\'#2C5234\';this.style.color=\'#fff\'" '
        +  'onmouseout="this.style.background=\'#EDF3EC\';this.style.color=\'#2C5234\'">'+p+'</a>';
    });
    h += '</div>';
  }
  h += '</div>';
  return h;
}

// P&L Multi-year breakdown
function renderICPnLBreakdown(pl){
  if(!pl || !pl.items || !pl.years) return '';
  const yrs = pl.years;
  // Per-company source line (was hardcoded to "Alphabet 10-K" for every company — bug).
  const src = pl.source || 'SEC EDGAR — company 10-K / 10-Q filings (latest fiscal year)';
  // Find the TOTAL revenue line to compute % of revenue. ⚠️ Use the LARGEST-magnitude
  // revenue-matching row, NOT the first match — for names whose statement leads with a
  // component (e.g. Visa "Service revenue" before "Net revenue"), the first match is a
  // sub-line and every % would be computed off the wrong base.
  const _revRows = pl.items.filter(it => !/^\s/.test(it.label) && /revenue|receita|net sales|total revenue|sales/i.test(it.label));
  const _val0 = it => { const a = (it.values && it.values.length) ? it.values : (it.v != null ? [it.v] : []); let v=null; for(let i=a.length-1;i>=0;i--){ if(a[i]!=null){v=a[i];break;} } return v; };
  let revRow = null, _rmax = -1;
  _revRows.forEach(it => { const v = _val0(it); if(v != null && Math.abs(v) > _rmax){ _rmax = Math.abs(v); revRow = it; } });
  if(!revRow) revRow = pl.items.find(it => !/^\s/.test(it.label) && /revenue|receita|net sales/i.test(it.label));
  // Display unit: values stored in $M (revenue row > 1000) format as $B by ÷1000. (A $B-stored
  // revenue is always <1000 [max ~720]; a $M-stored revenue is always >1000.) Strip a trailing
  // unit suffix like "($M)" / "(CHF M)" / "($B)" from labels so they don't contradict the display.
  const _detM = (revRow && _val0(revRow) != null && Math.abs(_val0(revRow)) > 1000);
  // $B-stored SMALL name (revenue < $2B — PLNT 1.32): every cell otherwise rounds to a coarse
  // "$0.x B". Show such a block in $M per value ($M < $1B, $B at/above). Unambiguous: a $M-stored
  // name's revenue row here is > 1000, never < 2. (2026-06-19, PLNT — §8/§9 breakdown.)
  const _detSmallB = (revRow && _val0(revRow) != null && Math.abs(_val0(revRow)) < 2);
  const _stripUnit = s => String(s).replace(/\s*\((?:US)?\$?\s*[MB]\)\s*$/i, '').replace(/\s*\(CHF\s*[MB]\)\s*$/i, '').replace(/\s*\(\$M\)\s*$/i, '');

  // DETAIL mode: 4 columns — Line | latest-year value | % of revenue | Description.
  // Triggered when items carry a `desc` field (single-year income-statement walk).
  const detail = pl.items.some(it => it.desc);
  if(detail){
    // Show the latest REPORTED year: `detail_year` if given, else the last column.
    let li = yrs.length - 1;
    if(pl.detail_year != null && yrs.indexOf(pl.detail_year) >= 0) li = yrs.indexOf(pl.detail_year);
    const ly = yrs[li];
    const ylabel = /^\d+$/.test(String(ly)) ? ('FY' + ly) : String(ly);  // 2025→FY2025; "FY25"/"2025A" as-is
    const revLraw = (revRow && revRow.values) ? revRow.values[li] : (revRow && revRow.v != null ? revRow.v : 0);   // raw (unscaled) for the % ratio
    const _cur = pl.cur || (_detM && revRow && /CHF/i.test(revRow.label) ? 'CHF' : '$');   // honor pl.cur ('€' for EUR names); ONON CHF
    let h = '<table class="ic-pl-table ic-pl-detail"><thead><tr>'+
            '<th>Line item</th>'+
            `<th>${ylabel}</th>`+
            '<th>% of revenue</th>'+
            '<th style="text-align:left">What it is</th>'+
            '</tr></thead><tbody>';
    pl.items.forEach(it => {
      const isHeader = it.isHeader;
      const isSubtle = it.label.startsWith('  ');
      const cls = isHeader ? 'header' : (isSubtle ? 'subtle' : '');
      const vRaw = (it.values ? it.values[li] : it.v);
      let valDisp;
      if(vRaw == null) valDisp = '—';
      else if(it.format === 'pure') valDisp = _cur + vRaw.toFixed(2);
      else if(_detSmallB){
        // $B-stored small → $M (per value): PLNT revenue 1.32→"$1.3B", opex 0.70→"$699M", op inc 0.39→"$395M".
        const m = vRaw * 1000, a = Math.abs(m), s = m < 0 ? '(' : '', c = m < 0 ? ')' : '';
        valDisp = a >= 1000 ? s + _cur + (a/1000).toFixed(1) + 'B' + c : s + _cur + Math.round(a) + 'M' + c;
      } else {
        const vDisp = _detM ? vRaw/1000 : vRaw, s = vDisp < 0 ? '(' : '', c = vDisp < 0 ? ')' : '';   // $M→$B for the display
        valDisp = s + _cur + Math.abs(vDisp).toFixed(1) + 'B' + c;
      }
      let pctDisp = '—';
      // Magnitude as % of revenue (expense lines are stored negative in many companies; the
      // value column already carries the sign via parentheses, so the % reads as a clean share).
      // Computed on RAW values (ratio is scale-invariant).
      if(it.format !== 'pure' && revLraw && vRaw != null){ pctDisp = (Math.abs(vRaw) / Math.abs(revLraw) * 100).toFixed(1) + '%'; }
      h += `<tr class="${cls}">`+
           `<td>${_stripUnit(it.label)}</td>`+
           `<td>${valDisp}</td>`+
           `<td class="pct">${pctDisp}</td>`+
           `<td style="text-align:left;font-weight:400;color:#374151;font-size:12px;line-height:1.45">${it.desc || ''}</td>`+
           '</tr>';
    });
    return h + `</tbody></table><div class="ic-source"><b>Source:</b> ${src}</div>`;
  }

  // MULTI-YEAR mode (default): year columns + % of revenue columns.
  let h = '<table class="ic-pl-table"><thead><tr><th>Line item</th>';
  yrs.forEach(y => h += `<th>${y}</th>`);
  yrs.forEach(y => h += `<th>% Rev ${y}</th>`);
  h += '</tr></thead><tbody>';
  const revs = revRow ? revRow.values : yrs.map(()=>0);
  pl.items.forEach(it => {
    const isHeader = it.isHeader;
    const isSubtle = it.label.startsWith('  ');
    const cls = isHeader ? 'header' : (isSubtle ? 'subtle' : '');
    h += `<tr class="${cls}">`;
    h += `<td>${it.label}</td>`;
    it.values.forEach(v => {
      const sign = (v != null && v < 0) ? '(' : '';
      const close = (v != null && v < 0) ? ')' : '';
      const display = (v == null) ? '—' : (it.format === 'pure' ? '$' + v.toFixed(2) : sign + '$' + Math.abs(v).toFixed(1) + 'B' + close);
      h += `<td>${display}</td>`;
    });
    it.values.forEach((v,i) => {
      if(it.format === 'pure' || !revs[i] || v == null){ h += '<td class="pct">—</td>'; return; }
      const pct = (v / revs[i] * 100);
      h += `<td class="pct">${pct.toFixed(1)}%</td>`;
    });
    h += '</tr>';
  });
  return h + `</tbody></table><div class="ic-source"><b>Source:</b> ${src}</div>`;
}

// Capital Investido — stacked horizontal bars
function renderICCapitalBreakdown(cap){
  if(!cap || !cap.items || !cap.years) return '';
  const yrs = cap.years;
  // LAST-FULL-YEAR COMPOSITION (2026-06-23, Gui): §8's invested-capital breakdown is a SNAPSHOT of
  // the make-up of invested capital in the latest disclosed year — NOT the multi-year evolution
  // (that lives in §9 {{ICPCT}}). Render a proportional stacked bar + a legend ($ + % of total).
  // Pick the latest year that actually has ≥1 non-null component value (null-safe for KR/BBY gaps).
  let yi = yrs.length - 1;
  const hasData = i => cap.items.some(it => it.values && it.values[i] != null);
  while(yi > 0 && !hasData(yi)) yi--;
  const latestYr = yrs[yi];
  const comps = cap.items
    .map(it => ({ label: it.label, color: it.color || '#1E3A5F', v: (it.values && it.values[yi] != null) ? it.values[yi] : null, notes: it.notes }))
    .filter(c => c.v != null);
  if(!comps.length) return '';
  const total = comps.reduce((s, c) => s + c.v, 0);
  // Adaptive unit (2026-06-19, PLNT): capital_invested is $B for all names, but a sub-$2B block
  // (e.g. PLNT) renders coarse "$0.xB" — show the whole block in $M; also any sub-$0.05B line.
  const _capMax = comps.length ? Math.max.apply(null, comps.map(c => Math.abs(c.v))) : 0;
  const _capM = _capMax > 0 && _capMax < 2;
  const _capCur = cap.cur || '$';   // honor cap.cur ('€' for EUR names)
  const _fmtCapVal = v => {
    if(_capM) return _capCur + Math.round(v * 1000) + 'M';
    if(Math.abs(v) > 0 && Math.abs(v) < 0.05) return _capCur + Math.round(v * 1000) + 'M';
    return _capCur + v.toFixed(1) + 'B';
  };
  const pctOf = v => total > 0 ? (v / total * 100) : 0;
  let h = '<div class="ic-cap-wrap">';
  h += `<div style="font-weight:700;color:#1E3A5F;font-size:13px;margin-bottom:6px">Invested-capital composition — FY${latestYr}`
     + (total > 0 ? ` · total ${_fmtCapVal(total)}` : '') + `</div>`;
  // Proportional stacked bar = the composition of invested capital this year
  h += '<div style="display:flex;width:100%;height:32px;border-radius:6px;overflow:hidden;margin:0 0 12px;border:1px solid #E5E9F0">';
  comps.forEach(c => {
    const p = Math.max(pctOf(c.v), 0);
    h += `<div title="${c.label}: ${_fmtCapVal(c.v)} (${pctOf(c.v).toFixed(0)}%)" style="width:${p}%;background:${c.color};display:flex;align-items:center;justify-content:center;color:#fff;font-size:10px;font-weight:700;white-space:nowrap;overflow:hidden">${p >= 10 ? pctOf(c.v).toFixed(0) + '%' : ''}</div>`;
  });
  h += '</div>';
  // Legend: swatch | component | $ value | % of total
  comps.forEach(c => {
    h += `<div style="display:flex;align-items:baseline;gap:8px;padding:3px 0;font-size:12px">`
       + `<span style="flex:0 0 auto;width:11px;height:11px;border-radius:2px;background:${c.color};align-self:center"></span>`
       + `<span class="ic-cap-label" style="flex:1">${c.label}</span>`
       + `<span style="font-weight:700;color:#1E3A5F;white-space:nowrap">${_fmtCapVal(c.v)}</span>`
       + `<span style="color:#6B7280;white-space:nowrap;min-width:40px;text-align:right">${pctOf(c.v).toFixed(0)}%</span>`
       + `</div>`;
    if(c.notes){ h += `<div class="ic-cap-notes">${c.notes}</div>`; }
  });
  return h + `<div class=\"ic-source\"><b>Source:</b> SEC EDGAR 10-K Balance Sheet, FY${latestYr}. Invested-capital composition (single-year snapshot; the multi-year turnover/ICPCT evolution is in the Financials section). Working Capital = Receivables + Inventory − Payables − Deferred Revenue (simplified).</div></div>`;
}

// Invested Capital as % of Revenue table — last 11 years (so delta = true 10-year change)
// Framework: see memory/frameworks/invested-capital-pct.md
// Methodology: ratio = avg(IC_component_{t-1}, IC_component_t) / Revenue_t (current year)
//              IC = WK + (PP&E + ROU) + Intangibles + Goodwill + Others = Equity − Net Cash − Equity Investments + Lease Liab
//              ROU folded into PP&E line (operating asset deployed)
//              Lease liabilities folded into "debt" on funding side (subtract from Net Cash equivalently: + on Equity side)
//              Non-marketable equity investments EXCLUDED (non-operating financial asset; subtracted from funding)
//              Others = deferred tax + other long-term operating items (residual that closes the identity); IS part of IC
// Peer-comparison table — competitive P&L / size / growth / leverage / financial health
function renderICPeerComp(pc){
  if(!pc || !pc.names) return '';
  const n = pc.names.length;
  const shopIdx = pc.names.indexOf('Shopify');
  const fnum = (v,suf,pre)=> (v===null||v===undefined) ? '<span style="color:#9CA3AF">—</span>' : (pre||'')+v+(suf||'');
  // Each row renders only if its field is present on pc — so peer tables that omit
  // optional metrics (e.g. MU has no non-GAAP opm / S&M / R&D peer split) just skip those rows.
  const netCashFmt = v => (v===null||v===undefined)?'<span style="color:#9CA3AF">—</span>':(v<0?'<span style="color:#E74C3C">('+Math.abs(v)+')</span>':'$'+v+'B');
  const levFmt = v => v?('<span style="font-size:11px">'+v+'</span>'):'<span style="color:#9CA3AF">—</span>';
  const rowDefs = [
    ['rev_b','Revenue (latest FY, $B)', v=>fnum(v,'B','$')],
    ['rev_2y_cagr','2-yr revenue CAGR', v=>fnum(v,'%')],
    ['gross_margin','Gross margin', v=>fnum(v,'%')],
    ['op_margin_gaap','Operating margin (GAAP)', v=>fnum(v,'%')],
    ['op_margin_nongaap','Operating margin (non-GAAP)', v=>fnum(v,'%')],
    ['fcf_margin','FCF margin', v=>fnum(v,'%')],
    ['rd_pct','R&D % of revenue', v=>fnum(v,'%')],
    ['sm_pct','S&M % of revenue', v=>fnum(v,'%')],
    ['ga_pct','G&A % of revenue', v=>fnum(v,'%')],
    ['net_cash_b','Net cash ($B)', netCashFmt],
    ['leverage','Leverage', levFmt],
    ['ev_sales','EV / Sales', v=>fnum(v,'x')]
  ];
  const rows = rowDefs.filter(rd=>Array.isArray(pc[rd[0]])).map(rd=>[rd[1], pc[rd[0]].map(rd[2])]);
  let h = '<div style="overflow-x:auto"><table style="width:100%;font-size:12px;border-collapse:collapse;margin:10px 0">';
  h += '<thead style="background:#EAF7EF;border-bottom:2px solid #5C6AC4"><tr><th style="text-align:left;padding:6px 8px">Metric</th>';
  pc.names.forEach((nm,i)=>{ h += '<th style="text-align:right;padding:6px 8px'+(i===shopIdx?';background:#DDE3F8;color:#1E3A5F':'')+'">'+nm+'</th>'; });
  h += '</tr></thead><tbody>';
  rows.forEach((r,ri)=>{
    h += '<tr'+(ri%2?' style="background:#FAFBFD"':'')+'><td style="padding:5px 8px;font-weight:600">'+r[0]+'</td>';
    r[1].forEach((cell,i)=>{ h += '<td style="text-align:right;padding:5px 8px'+(i===shopIdx?';background:#EEF1FB;font-weight:600':'')+'">'+cell+'</td>'; });
    h += '</tr>';
  });
  h += '</tbody></table></div>';
  if(pc.note) h += '<p style="font-size:11px;color:#6B7280;margin:2px 0 10px;font-style:italic">'+pc.note+'</p>';
  return h;
}

function renderICInvestedCapitalPct(d){
  if(!d || !d.balance_sheet || !d.revenue || !d.net_cash_b) {
    return '<div style="padding:14px;background:#FFF8E1;border-left:3px solid #F39C12;border-radius:6px;color:#6B7280;font-size:12px;margin:10px 0;font-style:italic">Invested Capital % of Revenue table — data not yet populated for this company. Required fields in <code>data/{ticker}.js</code>: <code>balance_sheet</code> (with ppe, goodwill, intang, rou, recv, inventory, payables, accrued_comp, deferred_rev, equity, equity_investments_b, lease_liab_b) + <code>net_cash_b</code> + <code>revenue.total</code>. See framework: <code>memory/frameworks/invested-capital-pct.md</code>.</div>';
  }
  const bs = d.balance_sheet;
  // Show up to 11 years (delta = up-to-10-year change). Adaptive: companies with fewer than 12
  // balance-sheet years (e.g. AVGO, 8y of cleanly-tagged SEC data) still render — the delta column
  // simply spans the available history. Needs the WC component arrays to be present.
  if(!Array.isArray(bs.recv)) return '';
  const N = Math.min(11, (bs.years ? bs.years.length : 0) - 1);
  if(N < 2) return '';
  const bsYears = bs.years;
  const revYears = d.years;
  // Null-safe component access: some companies (e.g. V — a payment network with no inventory and no
  // separately-disclosed accrued-comp/deferred-revenue WK lines) carry `recv`/`payables` but omit
  // `inventory`/`accrued_comp`/`deferred_rev` entirely. Guard each array so a missing component
  // contributes 0 rather than throwing on `undefined[i]`.
  const _bsa = k => Array.isArray(bs[k]) ? bs[k] : [];
  function wk(i){
    return (_bsa('recv')[i]||0) + (_bsa('inventory')[i]||0) - (_bsa('payables')[i]||0) - (_bsa('accrued_comp')[i]||0) - (_bsa('deferred_rev')[i]||0);
  }
  function avg(arr, i){ return (arr[i-1] + arr[i]) / 2; }
  function avgWK(i){ return (wk(i-1) + wk(i)) / 2; }
  const eqInvAvail = Array.isArray(bs.equity_investments_b) && bs.equity_investments_b.length === bsYears.length;
  const rouAvail = Array.isArray(bs.rou) && bs.rou.length === bsYears.length;
  const leaseLiabAvail = Array.isArray(bs.lease_liab_b) && bs.lease_liab_b.length === bsYears.length;
  // Damodaran framework v2 additions:
  const finLeaseAvail = Array.isArray(bs.finance_lease_liab_b) && bs.finance_lease_liab_b.length === bsYears.length;
  const sec965Avail = Array.isArray(bs.tcja_965_payable_b) && bs.tcja_965_payable_b.length === bsYears.length;
  // Detect revenue unit: most companies store revenue.total in $M, but MSFT (and possibly others
  // added later) stores it in $B already. Heuristic: any mega-cap has revenue > $5B; if max raw
  // value < 5000, assume $B; else assume $M. Safe for all current 7 companies.
  const _maxRev = Math.max(...d.revenue.total.filter(v => v != null && isFinite(v)));
  // Revenue stored in $B is always < ~1000 (MSFT ~281); the smallest $M-stored revenue in
  // coverage is ~4475 (PLTR). A 5000 threshold mis-tagged PLTR/SNOW ($M) as $B → ICPCT % ~1000x off.
  const _revInB = _maxRev < 1000;
  const rows = [];
  for(let n = 0; n < N; n++){
    const bsIdx = bsYears.length - N + n;
    const yr = bsYears[bsIdx];
    const rvIdx = revYears.indexOf(yr);
    if(rvIdx < 0) continue;
    const rev = _revInB ? d.revenue.total[rvIdx] : d.revenue.total[rvIdx] / 1000;  // normalize to $B
    const aWk = avgWK(bsIdx);
    const aPpePure = avg(bs.ppe, bsIdx);
    const aRou = rouAvail ? avg(bs.rou, bsIdx) : 0;
    const aPpe = aPpePure + aRou;  // PP&E line includes ROU (both op and finance lease ROU sit here)
    const aIntang = avg(bs.intang, bsIdx);  // Intangibles (pure, no ROU)
    const aGw = avg(bs.goodwill, bsIdx);
    // Funding-side IC (Damodaran v2): Equity + ALL debt-equivalents − non-op cash − non-op equity inv
    const aEq = avg(bs.equity, bsIdx);
    const aNc = avg(d.net_cash_b, rvIdx);  // net cash = Cash + STI − total commercial debt
    const aEqInv = eqInvAvail ? avg(bs.equity_investments_b, bsIdx) : 0;
    const aLeaseLiab = leaseLiabAvail ? avg(bs.lease_liab_b, bsIdx) : 0;  // operating lease liab
    const aFinLease = finLeaseAvail ? avg(bs.finance_lease_liab_b, bsIdx) : 0;
    const aSec965 = sec965Avail ? avg(bs.tcja_965_payable_b, bsIdx) : 0;
    const aIc = aEq - aNc - aEqInv + aLeaseLiab + aFinLease + aSec965;  // funding-side IC
    // Others = residual that closes asset-side decomposition; INCLUDED in IC (deferred tax + other long-term items)
    const aOthers = aIc - aWk - aPpe - aIntang - aGw;
    const icExGw = aIc - aGw;
    rows.push({
      year: yr,
      wk: aWk/rev, ppe: aPpe/rev, intang: aIntang/rev, gw: aGw/rev,
      others: aOthers/rev, ic: aIc/rev, ic_exgw: icExGw/rev
    });
  }
  if(!rows.length) return '';
  const first = rows[0], last = rows[rows.length-1];
  const dlt = {};
  ['wk','ppe','intang','gw','others','ic','ic_exgw'].forEach(k => dlt[k] = last[k] - first[k]);
  const deltaYrs = rows.length - 1;
  // Format: integer percent, Unicode minus, "—" for null
  function fmtPct(v){
    if(v === null || v === undefined || !isFinite(v)) return '—';
    const p = Math.round(v * 100);
    if(p === 0) return '0%';
    return (p < 0 ? '−' : '') + Math.abs(p) + '%';
  }
  function fmtDelta(v){
    if(v === null || v === undefined || !isFinite(v)) return '—';
    const p = Math.round(v * 100);
    if(p === 0) return '0%';
    return (p > 0 ? '+' : '−') + Math.abs(p) + '%';
  }
  let h = '<table class="ic-pl-table" style="font-size:11px"><thead><tr>';
  h += '<th>IC as % of net revenues</th>';
  rows.forEach(r => h += `<th>${r.year}</th>`);
  h += `<th style="background:#2C4E7E">${deltaYrs}y Δ</th>`;
  h += '</tr></thead><tbody>';
  function rowHtml(label, key, isSubtotal){
    let row = '<tr' + (isSubtotal ? ' class="header"' : '') + `><td>${label}</td>`;
    rows.forEach(r => row += `<td>${fmtPct(r[key])}</td>`);
    row += `<td style="background:#F0F8F0;font-weight:600">${fmtDelta(dlt[key])}</td>`;
    return row + '</tr>';
  }
  h += rowHtml('Traditional WK', 'wk', false);
  h += rowHtml('PP&E (incl. ROU)', 'ppe', false);
  h += rowHtml('Intangibles', 'intang', false);
  h += rowHtml('Goodwill', 'gw', false);
  h += rowHtml('Others', 'others', false);
  h += rowHtml('IC', 'ic', true);
  h += rowHtml('IC ex-Goodwill', 'ic_exgw', true);
  h += '</tbody></table>';
  h += '<div class="ic-source"><b>Methodology:</b> Each IC component as % of current-year revenue, using <b>average</b> of prior year-end and current year-end balances (consistent with ROIC/ROE denominator). ' +
       'WK = Receivables + Inventory − Payables − Accrued Compensation − Deferred Revenue. ' +
       'PP&E line includes both operating and finance lease ROU assets (on-BS post-ASC 842). ' +
       'Funding-side debt includes: commercial debt + operating leases + finance leases + TCJA §965 transition tax (if applicable). ' +
       'Damodaran framework: ignores DTA/DTL (accounting fictions) and UTPs (contingent, not debt). All cash is non-operating. ' +
       '<b>Identity:</b> IC = WK + (PP&E + ROU) + Intangibles + Goodwill + Others = Equity − Net Cash − Eq Investments + Op Lease + Finance Lease + §965 payable. ' +
       '<b>Others</b> = residual closing the equation (mostly Other LT assets/liabs residuals, DTA/DTL net, pension if any). ' +
       'Target |Others| < 5% of revenue for clean reconciliation; larger values warrant investigation. ' +
       `<b>Delta column = ${deltaYrs}-year change</b> (${last.year} ratio − ${first.year} ratio). ` +
       'Sources: 10-K balance sheets + Lease note + Income Taxes note (SEC EDGAR).</div>';
  return h;
}

// IC display rule: convert $M → $B with formatting rule.
// Rule (general for all IC tables/charts/diagrams):
//   - Final displayed value always in range 0-999 (use B scale; if >999 use T scale)
//   - If single-digit (|v| < 10): one decimal place (e.g., 8.5, 0.7)
//   - Else: integer rounded (e.g., 19, 544, 70)
//   - Negative numbers use Unicode minus "−"
//   - Null/undefined → "—"
function fmtICB(v_in_M){
  if(v_in_M === null || v_in_M === undefined) return '—';
  const b = v_in_M / 1000;
  if(b === 0) return '0';
  const abs = Math.abs(b);
  const sign = b < 0 ? '−' : '';
  if(abs < 10) return sign + abs.toFixed(1);
  return sign + Math.round(abs).toLocaleString('en-US');
}

// Cash Sources and Uses — historical reconciliation table (variable years)
// Framework: see memory/frameworks/cash-sources-uses.md
// Methodology:
//   Sources side: Maint FCF (+) + Org capex (−) + Org WC (−) + [SBC exp (+)] + Others = FCF before acq
//   FCF = FCF before acq + Acquisitions (signed) = Sum of Uses (cash conservation)
//   Uses side: [SBC net payments] + Buybacks + Dividends + Decline in net debt
//   "Others" is the residual closing the equation (FX, equity gains, deferred tax, leases)
// SBC lines are OPTIONAL — if csu.sbc_expense and csu.sbc_net_payments are missing/all-zero,
// those rows are omitted from the table.
function renderICCashSourcesUses(csu){
  if(!csu || !csu.years) {
    return '<div style="padding:14px;background:#FFF8E1;border-left:3px solid #F39C12;border-radius:6px;color:#6B7280;font-size:12px;margin:10px 0;font-style:italic">Cash Sources and Uses table — data not yet populated for this company. Required field in <code>data/{ticker}.js</code>: <code>cash_sources_uses</code> block with years + maintenance_fcf + organic_growth_capex + organic_growth_wc + sbc_expense (optional) + others + fcf_before_acq + acquisitions + fcf + sbc_net_payments (optional) + buybacks + capital_increase + dividends + decline_in_net_debt. See framework: <code>memory/frameworks/cash-sources-uses.md</code>.</div>';
  }
  const yrs = csu.years;
  const sum = arr => arr.reduce((a,b)=>a+(b||0), 0);
  const avg = arr => sum(arr)/arr.length;
  // SBC source row and SBC-net-payments use row are DECOUPLED: a company can carry SBC expense
  // (a non-cash add-back, part of the Sources identity) with ~zero RSU-withholding cash outflow
  // (e.g. Shopify settles in shares). Showing the source but hiding it broke footing — fixed here.
  const hasSBCexp = Array.isArray(csu.sbc_expense) && csu.sbc_expense.some(v => v && v !== 0);
  const hasSBCpay = Array.isArray(csu.sbc_net_payments) && csu.sbc_net_payments.some(v => v && v !== 0);
  const hasSBC = hasSBCexp || hasSBCpay;
  const rows = [
    {label:'Maintenance FCF',                 data: csu.maintenance_fcf},
    {label:'Organic growth capex',            data: csu.organic_growth_capex},
    {label:'Organic growth working capital',  data: csu.organic_growth_wc}
  ];
  if(hasSBCexp) rows.push({label:'SBC expense (non-cash add-back)', data: csu.sbc_expense});
  rows.push(
    {label: csu.others_label || 'Others',     data: csu.others},
    {label:'FCF before acquisitions',         data: csu.fcf_before_acq, isHeader:true},
    {label:'Acquisitions',                    data: csu.acquisitions},
    {label:'FCF',                             data: csu.fcf, isHeader:true},
    {section: 'Shareholders and debtholders'}
  );
  if(hasSBCpay) rows.push({label:'SBC net payments', data: csu.sbc_net_payments});
  rows.push(
    {label:'Shares buyback',                  data: csu.buybacks},
    {label:'Capital increase',                data: csu.capital_increase || csu.years.map(()=>0)},
    {label:'Dividends',                       data: csu.dividends},
    {label:'Decline in net debt',             data: csu.decline_in_net_debt}
  );
  // Adaptive display unit (2026-06-19, Gui): cash_sources_uses is ALWAYS $M; fmtICB ÷1000 → $B, so a
  // small company's whole table collapses to coarse "0.3"/"−0.0" cells under a "US$B" header. When the
  // max |value| across all rows is < $2B (2000 $M), show the table in $M (bare numbers) + an "in US$M"
  // header instead. USD small-caps only (a ₩tn name is far larger → never triggers).
  const _csuAll = rows.filter(r => Array.isArray(r.data)).flatMap(r => r.data).filter(v => v != null);
  const _csuMaxM = _csuAll.length ? Math.max.apply(null, _csuAll.map(Math.abs)) : 0;
  const _csuM = _csuMaxM > 0 && _csuMaxM < 2000;
  const _fmtCsu = v => {
    if(v == null) return '—';
    if(!_csuM) return fmtICB(v);                  // $B (unchanged) — normal/large names
    if(v === 0) return '0';
    const a = Math.abs(v), s = v < 0 ? '−' : '';   // $M bare number, mirrors fmtICB's style at $M scale
    return a < 10 ? s + a.toFixed(1) : s + Math.round(a).toLocaleString('en-US');
  };
  let h = '<table class="ic-pl-table" style="font-size:11px"><thead><tr>';
  // Currency-aware unit header: "in US$B" for USD names; "in ₩tn" for SKHYNIX (KRW). NO-OP for USD.
  const _csuC = (typeof ccy === 'function') ? ccy() : null;
  const _csuUnit = csu.cur ? ('in ' + csu.cur + (_csuM ? 'M' : 'B'))
                 : (_csuM ? ((_csuC && _csuC.capDiv === false) ? ('in ' + _csuC.s + 'M') : 'in US$M')
                          : ((_csuC && _csuC.capDiv === false) ? ('in ' + _csuC.s + _csuC.b) : 'in US$B'));
  h += '<th>Cash sources and uses (' + _csuUnit + ')</th>';
  yrs.forEach(y => h += `<th>${y}</th>`);
  h += '<th style="background:#2C4E7E">Total</th><th style="background:#2C4E7E">Average</th>';
  h += '</tr></thead><tbody>';
  rows.forEach(r => {
    if(r.section){
      h += `<tr class="header"><td colspan="${yrs.length + 3}" style="font-weight:700;background:#1E3A5F;color:#fff;padding-top:10px">${r.section}</td></tr>`;
      return;
    }
    h += '<tr' + (r.isHeader ? ' class="header"' : '') + '>';
    h += `<td>${r.label}</td>`;
    r.data.forEach(v => h += `<td>${_fmtCsu(v)}</td>`);
    h += `<td style="background:#F0F8F0;font-weight:600">${_fmtCsu(sum(r.data))}</td>`;
    h += `<td style="background:#F0F8F0;font-weight:600">${_fmtCsu(avg(r.data))}</td>`;
    h += '</tr>';
  });
  h += '</tbody></table>';
  if(csu.notes && typeof csu.notes==='string'){
    h += '<div style="font-size:11px;color:#6B7280;margin:8px 0;line-height:1.55">' + csu.notes + '</div>';
  } else if(csu.notes){
    h += '<div style="font-size:11px;color:#6B7280;margin:8px 0;line-height:1.55"><b>Notes on outliers in "Others":</b><ul style="margin:4px 0 4px 18px">';
    Object.keys(csu.notes).forEach(y => {
      h += `<li><b>${y}:</b> ${csu.notes[y]}</li>`;
    });
    h += '</ul></div>';
  }
  const sbcText = hasSBC
    ? 'Cash conservation: <b>FCF = SBC net payments + Buybacks + Capital Increase + Dividends + Decline in net debt</b>. '
    : 'Cash conservation: <b>FCF = Buybacks + Capital Increase + Dividends + Decline in net debt</b>. ';
  h += '<div class="ic-source"><b>Methodology:</b> Maintenance FCF = Adjusted Net Income (one-time items normalized — impairments, settlements, divestiture gains, discontinued ops excluded). Organic growth capex = −(Capex − D&A). Organic growth WC = −ΔWorking Capital. ' +
       sbcText +
       '<b>Capital Increase</b> negative = cash IN from stock issuance (IPOs, follow-ons, non-cash M&A). ' +
       '"Others" is the residual closing the equation (FX, equity investment gains/losses, deferred tax, lease activity). ' +
       (csu.sources_note || 'Sources: company 10-K filings (SEC EDGAR); WC derived from balance sheet.') + '</div>';
  return h;
}

// Stock era cards (each era with color, range, label, desc)
// Shared era palette — used as a fallback so an eras array missing `color` still renders DISTINCT
// colors (not all one grey). Keyed by index so the chart shading and these cards agree.
const ERA_PALETTE = ['#E74C3C','#27AE60','#F39C12','#3498DB','#9B59B6','#1E3A5F','#16A085','#E67E22','#2C5282','#C0392B'];
// ─── Era performance colors are RELATIVE to the S&P (house rule, 2026-06-10) ───
// "When the stock underperforms the SPX, that's not a good (green) performance."
// An era's accent color is derived from its total-return SPREAD vs the S&P over the era:
//   spread > +2pts → green (outperformed) · spread < −2pts → red (underperformed) ·
//   |spread| ≤ 2pts → amber (in line). The per-era `color` stored in the data files is a
// FALLBACK only where the aligned S&P series is missing for the era — never used to encode
// good/bad when the benchmark is available.
function eraColor(e, i){
  if(e && e._relColor) return e._relColor;
  return (e && e.color) ? e.color : ERA_PALETTE[i % ERA_PALETTE.length];
}

// 3-way annotation style for a relative spread (pts vs the S&P). Returns null when spread
// is not computable (no S&P for the window) so callers can fall back to absolute coloring.
function eraRelStyle(spread){
  if(spread == null || !isFinite(spread)) return null;
  if(spread > 2)  return { font:'#1B7A3F', bg:'rgba(220,247,228,0.9)', border:'#27AE60' };
  if(spread < -2) return { font:'#B0252C', bg:'rgba(252,225,227,0.9)', border:'#E74C3C' };
  return { font:'#946200', bg:'rgba(253,243,219,0.9)', border:'#E6A23C' };
}

// Computes each era's FULL-span total-return spread vs the S&P (from the MAX/quarterly series,
// which covers the whole history) and attaches `_relSpread` + `_relColor` to the shared era
// objects. Idempotent — era objects are shared between the chart, the era cards and tooltips.
function _attachEraRelPerf(stockData){
  const eras = (stockData && stockData.eras) || [];
  if(!eras.length) return;
  let f = null;
  try { f = filterStockByPeriod(stockData, 'MAX', eras); } catch(_) { f = null; }
  eras.forEach((e, i) => {
    if(!e) return;
    let spread = null;
    // PRIMARY: the dense WEEKLY series. Era boundaries map to accurate week indices (the SAME basis
    // the chart bands use), and it is correct even for SHORT eras or eras whose boundaries fall
    // mid-quarter. Quarter-end snapping on the MAX series mismeasures — and can even FLIP the sign of
    // — such eras (e.g. an Oct->Jan drawdown snaps to Q4-end->Q1-end = Dec-low->Mar-recovery = a
    // POSITIVE number), which made underperforming era CARDS render green under red chart bands. The
    // cards read _relColor, so the card colour must be computed on the same weekly basis as the band.
    if(stockData.weekly && Array.isArray(stockData.weekly.sp500)){
      const w = stockData.weekly;
      try {
        const sDate = quarterLabelToDate(e.start, true);
        const eDate = quarterLabelToDate(e.end, false);
        const sIdx = findClosestWeekIdx(w.labels, sDate, 'after');
        const eIdx = findClosestWeekIdx(w.labels, eDate, 'before');
        if(sIdx >= 0 && eIdx > sIdx){
          const c0 = w.close[sIdx], c1 = w.close[eIdx];
          const s0 = w.sp500[sIdx], s1 = w.sp500[eIdx];
          if(c0 && c1 && s0 && s1) spread = ((c1/c0) / (s1/s0)) * 100 - 100;
        }
      } catch(_) {}
    }
    // FALLBACK: the quarterly MAX series, for eras BEFORE the weekly series begins (e.g. pre-2015
    // history) or companies with no weekly data. Coarser, but the only source that far back.
    if(spread == null && f && Array.isArray(f.sp500)){
      const eb = f.eraBounds && f.eraBounds[i];
      if(eb && eb.s_idx >= 0 && eb.e_idx > eb.s_idx){
        const c0 = f.close[eb.s_idx], c1 = f.close[eb.e_idx];
        const s0 = f.sp500[eb.s_idx], s1 = f.sp500[eb.e_idx];
        if(c0 && c1 && s0 && s1) spread = ((c1/c0) / (s1/s0)) * 100 - 100;
      }
    }
    e._relSpread = spread;
    e._relColor = spread == null ? null
                : spread > 2 ? '#27AE60'
                : spread < -2 ? '#E74C3C'
                : '#E6A23C';
  });
}
function renderICStockEras(eras, company){
  if(!eras || !eras.length) return '';
  // Make sure the relative-vs-S&P era colors are attached before the cards render (the cards can
  // render before the chart's own buildICStockPrice call; the helper is idempotent + cheap).
  if(company && typeof buildICStockPrice === 'function'){ try { buildICStockPrice(company); } catch(_){} }
  let h = '<div class="ic-eras-grid">';
  eras.forEach((e,i)=>{
    h += `<div class="ic-era-card" data-era-idx="${i}" style="border-left-color:${eraColor(e,i)}">`;
    h += `<div class="range">${e.start} → ${e.end}</div>`;
    h += `<div class="label">${e.label}</div>`;
    h += `<div class="desc">${e.desc||''}</div>`;
    h += '</div>';
  });
  return h + '</div><div class=\"ic-source\"><b>Source:</b> own analysis — eras categorized from price history + 10-K/8-K + sell-side coverage of the period</div>';
}

// Tabela comparativa de tipos de ads (Digital/TV/CTV/OOH/Print/Radio/Direct mail)
function renderICAdTypeTable(types){
  let h = '<table class="ic-cmp-table"><thead><tr>';
  h += '<th>Type</th><th>Targeting</th><th>Measurable ROI</th><th>Format</th><th>Reach</th><th>Pricing</th><th>Cyclicality</th>';
  h += '</tr></thead><tbody>';
  types.forEach(t=>{
    h += `<tr><td class="label">${t.type}</td>`;
    h += `<td>${t.targeting}</td>`;
    h += `<td>${t.roi}</td>`;
    h += `<td>${t.format}</td>`;
    h += `<td>${t.reach}</td>`;
    h += `<td>${t.pricing}</td>`;
    h += `<td>${t.cyclicality}</td></tr>`;
  });
  return h + '</tbody></table><div class=\"ic-source\"><b>Source:</b> own qualitative analysis based on marketing literature (CMO Council, IAB Standards, eMarketer)</div>';
}

// ═══ RENDER ENGINE ══════════════════════════════════════════════════



var IC_OPEX_LUMP_DENY = {BBY:1,COST:1,DG:1,DIS:1,DLTR:1,HD:1,KR:1,LOW:1,LTH:1,ONON:1,PAGS:1,PG:1,PLNT:1,TGT:1,TJX:1,VFC:1,VRT:1,WMT:1};  // single-SG&A lump filers: opex-split chart suppressed (leave untouched)

function renderInvestmentCase(company){
  if(typeof ccySet === 'function') ccySet(company);   // per-company display currency (₩ for SKHYNIX; $ default)
  const container = document.getElementById('ic-container');
  if(!container) return;
  const ic = window.EQ_IC2 && window.EQ_IC2[company];
  if(!ic){
    container.innerHTML = '<div class="ic2-empty">Investment Case for <b>'+company+'</b> not yet available.<br>Available today: <b>Alphabet (GOOGL)</b>.</div>';
    return;
  }
  const d = window.INVESTMENT_CASE_DATA[company];
  if(!d){ container.innerHTML = '<div class="ic2-empty">IC data missing for '+company+'.</div>'; return; }
  const charts = buildICCharts2(company);
  const chartsToRender = [];
  // Dedup chart DOM ids GLOBALLY across the whole IC render (all sections), not per-section.
  // replacePlaceholders runs once per section; a chart id referenced in two sections (e.g. MU's
  // ic-rev-total in §2 and §9.1) would otherwise emit the SAME elId twice → duplicate DOM ids →
  // Plotly plots the first div twice and the second stays blank. A render-scoped counter gives the
  // 2nd+ occurrence a unique '-plot-2' id so every placeholder gets its own plotted chart.
  const _chartIdSeen = {};

  function getByPath(obj, path){
    return path.split('.').reduce((o,k)=>o?o[k]:undefined, obj);
  }

  function splitChartCaption(cap){
    cap = String(cap||'').trim();
    if(!cap) return {title:'', note:''};
    var LIM = 110, cands = [];
    var pm = cap.search(/[.]\s+(?=[A-Z0-9⚠$("'+−-])/);
    if(pm>=4 && pm<=LIM) cands.push({cut:pm+1, noteAt:pm+1});
    var cm = cap.indexOf(': ');
    if(cm>=4 && cm<=LIM) cands.push({cut:cm, noteAt:cm+2});
    var dm = cap.indexOf(' — ');
    if(dm>=4 && dm<=LIM) cands.push({cut:dm, noteAt:dm+3});
    var hm = cap.indexOf(' -- ');
    if(hm>=4 && hm<=LIM) cands.push({cut:hm, noteAt:hm+4});
    var wm = cap.indexOf('⚠️');
    if(wm>=4 && wm<=LIM) cands.push({cut:wm, noteAt:wm});
    if(!cands.length){
      if(cap.length<=120) return {title:cap, note:''};
      var cut0 = cap.slice(0,116).replace(/\s+\S*$/,'');
      return {title:cut0+'…', note:cap.slice(cut0.length).trim()};
    }
    cands.sort(function(a,b){return a.cut-b.cut;});
    var c0 = cands[0];
    var title = cap.slice(0,c0.cut).trim().replace(/[.:;\s]+$/,'');
    var note = cap.slice(c0.noteAt).trim();
    if(title.length<3){ title=cap.slice(0,Math.min(60,cap.length)); note=''; }
    return {title:title, note:note};
  }
  function capFirstNote(t){
    if(!t) return '';
    t = String(t).trim();
    var m = t.match(/^([^A-Za-z<]*)([a-z])([\s\S]*)$/);
    if(m) t = m[1] + m[2].toUpperCase() + m[3];
    if(!/[.!?…)]$/.test(t)) t = t + '.';
    return t;
  }
  function replacePlaceholders(text){
    if(!text) return '';
    text = text.replace(/\{\{CHART:([a-z0-9_-]+)\}\}/g, (_,id) => {
      const c = charts[id];
      if(!c){ if(typeof console!=='undefined'&&console.warn) console.warn('[IC] chart not built: '+id+(typeof company!=='undefined'?' ('+company+')':'')); return ''; }
      // Generate unique elId for each placeholder occurrence to avoid duplicate HTML IDs
      _chartIdSeen[id] = (_chartIdSeen[id]||0) + 1;
      const elId = id + '-plot-' + company + (_chartIdSeen[id]>1 ? ('-' + _chartIdSeen[id]) : '');
      chartsToRender.push({elId, traces:c.traces, layout:c.layout});
      const srcHtml = c.source ? `<div class="ic-source"><b>Source:</b> ${c.source}</div>` : '';
      const _cap=c.caption||''; const _sc=splitChartCaption(_cap); const _lead=(typeof CHART_LEADS!=='undefined'&&CHART_LEADS[company]&&CHART_LEADS[company][id])?CHART_LEADS[company][id]:capFirstNote(_sc.note); const _noteHtml=_lead?`<ul class="ic-chart-note"><li>${_lead}</li></ul>`:'';
      return `<div class="ic-chart-cell">${_noteHtml}<div class="ic-chart-wrap"><div class="ic-chart-title">${_sc.title}</div><div id="${elId}" style="width:100%"></div>${srcHtml}</div></div>`;
    });
    text = text.replace(/\{\{CAGR:([a-zA-Z0-9_.]+):([^}]+)\}\}/g, (_,path,label) => {
      const arr = getByPath(d, path);
      if(!Array.isArray(arr)) return '';
      return renderICCAGRMini(label.trim(), arr);
    });
    text = text.replace(/\{\{TIMELINE\}\}/g, () => renderICTimeline(d.timeline||[]));
    text = text.replace(/\{\{FLYWHEEL\}\}/g, () => renderICFlywheel(d.flywheel||[]));
    text = text.replace(/\{\{SEGTABLE\}\}/g, () => renderICSegTable(d.segments_meta||[], d.segments_ebit_note));
    text = text.replace(/\{\{SEGCAGR\}\}/g, () => renderICSegCAGR(d));
    text = text.replace(/\{\{ADFORMATTABLE\}\}/g, () => renderICAdFormatTable(d.digital_ad_format_2025||[]));
    text = text.replace(/\{\{ADTYPETABLE\}\}/g, () => renderICAdTypeTable(d.ad_type_characteristics||[]));
    text = text.replace(/\{\{STOCKCHART\}\}/g, () => {
      return '<div class="ic-chart-wrap">' +
        '<div class="ic-chart-title">Stock price</div>' +
        '<div class="ic-period-btns" id="ic-stock-period">' +
          stockPeriodButtons((d.stock_price && d.stock_price.labels) || []).html +
        '</div>' +
        '<div id="ic-stock-price-plot" style="width:100%;height:340px"></div>' +
        '<div class="ic-source" id="ic-stock-source"><b>Source:</b> Yahoo Finance + Macrotrends (split-adjusted)</div>' +
      '</div>';
    });
    text = text.replace(/\{\{STOCKERAS\}\}/g, () => renderICStockEras(d.stock_eras||[], company));
    text = text.replace(/\{\{SHAREHOLDERS\}\}/g, () => renderICShareholders(d.shareholders_top5||[], d.shareholders_other_pct, (d.title||'').replace(/\s*\|.*$/,'')));
    text = text.replace(/\{\{PEERTABLE\}\}/g, () => renderICPeerComp(d.peer_comp||{}));
    text = text.replace(/\{\{PLBREAKDOWN\}\}/g, () => renderICPnLBreakdown(d.pl_breakdown||{}));
    text = text.replace(/\{\{CAPITALBREAKDOWN\}\}/g, () => renderICCapitalBreakdown(d.capital_invested||{}));
    text = text.replace(/\{\{CASHSOURCESUSES\}\}/g, () => renderICCashSourcesUses(d.cash_sources_uses||{}));
    text = text.replace(/\{\{ICPCT\}\}/g, () => renderICInvestedCapitalPct(d));
    text = text.replace(/\{\{PRODUCTAPPS\}\}/g, () => renderICProductApps(d.product_apps||[]));
    text = text.replace(/\{\{STRATEGYTABLE:([a-z_]+)\}\}/g, (_,key) => {
      const strat = d['strategy_'+key];
      return strat ? renderICStrategyTable(strat) : '';
    });
    return text;
  }

  // Each company can have its own list of sections (ic.sections); otherwise uses IC_SECTIONS default
  const secs = (ic.sections && ic.sections.length) ? ic.sections : IC_SECTIONS;

  let sideHtml = '<div class="ic-side-title">Navigation</div>';
  secs.forEach((s,i)=>{
    sideHtml += `<a href="#ic-sec-${s.id}" class="ic-side-link${i===0?' active':''}" data-target="ic-sec-${s.id}">${s.label}</a>`;
  });

  let mainHtml = `<div class="ic-header"><h2>${ic.title}</h2><div class="sub">${ic.subtitle}</div></div>`;
  // The cross-coverage box (Themes + cohort peers) is appended to the Competition
  // section if one exists; otherwise to the Executive Summary as a fallback.
  const _xcov = renderICCrossCoverage(company);
  let _xcovTargetId = null;
  if(_xcov){
    const compSec = secs.find(s=>/competit/i.test(s.label||''));
    _xcovTargetId = compSec ? compSec.id : (secs.find(s=>s.id==='conclusao') ? 'conclusao' : (secs[0]&&secs[0].id));
  }
  secs.forEach(s=>{
    mainHtml += `<div class="ic-section" id="ic-sec-${s.id}"><h3>${s.label}</h3><div class="ic-section-body">`;
    // The Management & Governance section auto-leads with a management-team table (Name/Position/
    // Joined/Background) for any company that defines d.management_team — no per-company placeholder.
    if(s.id === 'management') mainHtml += renderICMgmtTeam(d.management_team || []);
    var _secText = ic[s.id] || '<p style="color:#9CA3AF">Content pending.</p>';
    if((s.id==='financeiro'||s.id==='financials') && !IC_OPEX_LUMP_DENY[company] && _secText.indexOf('{{CHART:ic-opex}}')===-1){
      if(!charts['ic-opex'] || (charts['ic-opex'].traces||[]).length<2){
        var _pl=(d&&d.pl)||{}, _yy=(d&&d.years)||[], _omt=[], _nzf=function(a){return Array.isArray(a)&&a.some(function(v){return v!=null&&v!==0;});};
        if(_nzf(_pl.rd_pct)) _omt.push({x:_yy,y:_pl.rd_pct,type:'scatter',mode:'lines+markers',name:'R&D',line:{color:'#1E3A5F',width:2}});
        if(_nzf(_pl.sm_pct)) _omt.push({x:_yy,y:_pl.sm_pct,type:'scatter',mode:'lines+markers',name:'S&M',line:{color:'#E74C3C',width:2}});
        if(_nzf(_pl.ga_pct)){ var _gn=(!_nzf(_pl.sm_pct))?'SG&A':'G&A'; _omt.push({x:_yy,y:_pl.ga_pct,type:'scatter',mode:'lines+markers',name:_gn,line:{color:'#27AE60',width:2}}); }
        if(_omt.length>=2) charts['ic-opex']={caption:'Operating expenses as % of revenue \u2014 the lines between gross and operating margin',source:'SEC / FMP 10-K income statement \u2014 opex lines \u00f7 revenue',traces:_omt,layout:mkLayout({height:260,yaxis:{title:'% of revenue',ticksuffix:'%',gridcolor:'#E5E7EB',rangemode:'tozero'}})};
      }
      if(charts['ic-opex'] && (charts['ic-opex'].traces||[]).length>=2){
        if(_secText.indexOf('{{CHART:ic-opm}}')!==-1) _secText = _secText.replace('{{CHART:ic-opm}}','{{CHART:ic-opex}}\n{{CHART:ic-opm}}');
        else if(_secText.indexOf('{{CHART:ic-margins}}')!==-1) _secText = _secText.replace('{{CHART:ic-margins}}','{{CHART:ic-opex}}\n{{CHART:ic-margins}}');
        else if(_secText.indexOf('{{CHART:ic-gm}}')!==-1) _secText = _secText.replace('{{CHART:ic-gm}}','{{CHART:ic-gm}}\n{{CHART:ic-opex}}');
        else { var _fm=_secText.match(/\{\{CHART:[a-z0-9_-]+\}\}/); if(_fm) _secText = _secText.replace(_fm[0], _fm[0]+'\n{{CHART:ic-opex}}'); }
      }
    }
    mainHtml += replacePlaceholders(_secText);
    // Data-driven cross-coverage box at the END of the Competition section (most relevant).
    if(_xcov && s.id === _xcovTargetId) mainHtml += _xcov;
    mainHtml += '</div></div>';
  });
  mainHtml += `<div class="footer-note"><b>Sources:</b> ${ic.sources||''}</div>`;

  container.innerHTML = `<div class="ic2-wrap"><div class="ic-side">${sideHtml}</div><div class="ic-main">${mainHtml}</div></div>`;

  // Bulletproof plot+resize (ported from the earnings-review tab). Charts inside CSS-grid cells
  // (e.g. the §4 peer 2-col grid) can be plotted while the IC tab is mid-fade-in / 0-width, which
  // leaves them blank; a single rAF didn't always catch them. Fix: (1) wait until #ic-container has
  // width before plotting; (2) double-rAF resize pass; (3) a one-shot ResizeObserver that re-fits
  // every chart the first time the container actually gains width.
  const _icC = document.getElementById('ic-container');
  // Plot one chart (or resize it if already plotted). Only ever plots a div that actually exists.
  const _plotOne = (c) => {
    if(typeof Plotly === 'undefined') return;
    const el = document.getElementById(c.elId); if(!el) return;
    // NEVER touch a chart while its container is 0-width. If Plotly.newPlot runs at 0-width it computes
    // trace paths for an empty data area; a later Plotly.Plots.resize() recomputes the axes/frame/ticks
    // (so titles + axis numbers + legend names show) but does NOT recompute the collapsed trace paths —
    // the data marks stay invisible. The IntersectionObserver (rootMargin 400px) can fire before the IC
    // tab is laid out, hitting exactly this. Skipping here means the chart instead plots FRESH from the
    // ResizeObserver / width-gated timers once it truly has width. (Universal fix — all companies.)
    if(el.offsetWidth === 0) return;
    if(el._fullLayout){ try{ Plotly.Plots.resize(el); }catch(e){} return; }
    // clipNullEdges (utils.js, 2026-06-11): drop leading/trailing all-null year/quarter slots
    // so a 5-year series doesn't render on a 10-year axis with blank edges (interior gaps kept).
    try{ const _tr = (typeof clipNullEdges === 'function') ? clipNullEdges(c.traces) : c.traces; const _ly = applyChartLabels(_tr, applyAutoYRange(_tr, c.layout||{})); if(typeof applyV2Style === 'function') applyV2Style(_tr, _ly); Plotly.newPlot(c.elId, _tr, _ly, {displayModeBar:false,responsive:true}); }catch(e){}
  };
  const _plotAllIfWidth = () => { if(_icC && _icC.offsetWidth > 0) chartsToRender.forEach(_plotOne); };
  // PRIMARY mechanism — lazy-plot each chart the moment it scrolls into view. This guarantees the div
  // has real width/height when Plotly.newPlot runs, which is the only reliable cure for charts that
  // otherwise plot at 0-width (IC tab hidden on refresh / chart below the fold) and never recover —
  // the repeating "TAM / competition chart didn't render" bug.
  if(typeof IntersectionObserver !== 'undefined'){
    const _io = new IntersectionObserver((ents, obs)=>{
      ents.forEach(en=>{ if(en.isIntersecting){ const c = chartsToRender.find(x=>x.elId===en.target.id); if(c) _plotOne(c); if(en.target._fullLayout) obs.unobserve(en.target); } });
    }, {root:null, rootMargin:'400px 0px'});
    let _obsTries=0;
    const _startObs = () => {
      let any=false;
      chartsToRender.forEach(c=>{ const el=document.getElementById(c.elId); if(el){ any=true; _io.observe(el); } });
      if(!any && _obsTries++ < 60) requestAnimationFrame(_startObs);   // wait for the section HTML to land in the DOM
    };
    requestAnimationFrame(_startObs);
  }
  // SAFETY NET — covers no-IntersectionObserver browsers, inner scroll containers IO can't track, and
  // any chart IO missed: once the container truly has width, force-plot/resize everything, staggered.
  [0,300,900,2000].forEach(ms=>setTimeout(_plotAllIfWidth, ms));
  if(typeof ResizeObserver !== 'undefined' && _icC){
    const _ro = new ResizeObserver(()=>{ _plotAllIfWidth(); });   // re-fit when the tab gains width (hidden→visible)
    _ro.observe(_icC);
    setTimeout(()=>{ try{ _ro.disconnect(); }catch(e){} }, 5000);
  }

  // ─ Stock price chart + period filter ─
  setTimeout(() => {
    const stockEl = document.getElementById('ic-stock-price-plot');
    if(!stockEl) { console.warn('[IC] stock plot div not found'); return; }
    const stockData = buildICStockPrice(company);
    if(!stockData) { console.warn('[IC] stock data missing'); return; }
    const eras = stockData.eras || [];

    const renderStock = (period) => {
      const filtered = filterStockByPeriod(stockData, period, eras);
      if(!filtered){
        document.getElementById('ic-stock-price-plot').innerHTML = '<div style="padding:30px;color:#9CA3AF;text-align:center">Weekly data not available.</div>';
        return;
      }
      const shapes = [];
      const annotations = [];
      filtered.eraBounds.forEach(eb => {
        if(eb.s_idx === -1 || eb.e_idx === -1) return;
        if(eb.e_idx < eb.s_idx) return;
        const e = eb.era;
        shapes.push({
          type:'rect', xref:'x', yref:'paper',
          x0: eb.s_idx - 0.5, x1: eb.e_idx + 0.5, y0:0, y1:1,
          // Band shading encodes performance → RELATIVE to the S&P (full-era spread);
          // the stored per-era color is a fallback only when the S&P series is missing.
          fillcolor: e._relColor || e.color || '#999', opacity: 0.12,
          line:{width:0}, layer:'below'
        });
        const startClose = filtered.close[eb.s_idx];
        const endClose   = filtered.close[eb.e_idx];
        if(startClose && endClose){
          const pct = ((endClose - startClose) / startClose) * 100;
          const pctText = (pct >= 0 ? '+' : '') + pct.toFixed(0) + '%';
          // Color by the RELATIVE spread vs the S&P over the visible window (house rule:
          // a rise that lagged the S&P is not "good"). Absolute sign only when no S&P.
          let winSpread = null;
          const spArr = filtered.sp500;
          if(Array.isArray(spArr) && spArr[eb.s_idx] && spArr[eb.e_idx]){
            winSpread = ((endClose/startClose) / (spArr[eb.e_idx]/spArr[eb.s_idx])) * 100 - 100;
          }
          const st = eraRelStyle(winSpread) || (pct >= 0
            ? { font:'#1B7A3F', bg:'rgba(220,247,228,0.85)', border:'#27AE60' }
            : { font:'#B0252C', bg:'rgba(252,225,227,0.85)', border:'#E74C3C' });
          annotations.push({
            x: (eb.s_idx + eb.e_idx) / 2,
            xref:'x',
            y: 0.98,
            yref:'paper',
            text: '<b>' + pctText + '</b>',
            showarrow: false,
            font: { size: 10, color: st.font, family: '-apple-system,BlinkMacSystemFont,Segoe UI,sans-serif' },
            bgcolor: st.bg,
            bordercolor: st.border,
            borderwidth: 1,
            borderpad: 2,
            xanchor: 'center',
            yanchor: 'top'
          });
        }
      });
      const _scC = (typeof ccy === 'function') ? ccy() : null;   // ₩ for SKHYNIX (no decimals); $ default
      const traces = [{
        x: filtered.labels.map((_,i)=>i),
        y: filtered.close,
        type:'scatter', mode:'lines',
        line:{color:'#1E3A5F', width:2.5},
        fill:'tozeroy', fillcolor:'rgba(30,58,95,.06)',
        hovertemplate:'%{text}<br>'+((_scC && _scC.capDiv===false) ? (_scC.s+'%{y:,d}') : '$%{y:.2f}')+'<extra></extra>',
        text: filtered.labels
      }];
      const tickEvery = Math.max(1, Math.floor(filtered.labels.length / 12));
      const tickvals = filtered.labels.map((_,i)=>i).filter((_,i)=>i % tickEvery === 0);
      const ticktext = filtered.labels.filter((_,i)=>i % tickEvery === 0);
      const layout = {
        paper_bgcolor:'rgba(0,0,0,0)', plot_bgcolor:'#F9FAFB',
        margin:{t:32,b:60,l:60,r:20}, height:340,
        font:{family:'-apple-system,BlinkMacSystemFont,Segoe UI,sans-serif',size:10,color:'#374151'},
        showlegend:false,
        shapes: shapes,
        annotations: annotations,
        hovermode: 'x',
        hoverdistance: -1,
        xaxis:{
          tickmode:'array',
          tickvals: tickvals,
          ticktext: ticktext,
          tickangle:-45, tickfont:{size:9}, showgrid:false
        },
        yaxis:{title:((_scC && _scC.capDiv===false) ? (_scC.s+' (split-adjusted)') : '$ (split-adjusted)'), gridcolor:'#E5E7EB', zeroline:false, tickprefix:((_scC && _scC.capDiv===false) ? _scC.s : '$'), tickfont:{size:9}},
        hoverlabel:{bgcolor:'#1E3A5F',bordercolor:'#1E3A5F',font:{color:'#fff',size:11}}
      };
      const icSrcEl = document.getElementById('ic-stock-source');
      if(icSrcEl){
        icSrcEl.innerHTML = '<b>Source:</b> Yahoo Finance + Macrotrends (split-adjusted ' + filtered.granularity + ' close)';
      }
      Plotly.newPlot('ic-stock-price-plot', traces, layout, {displayModeBar:false, responsive:true})
        .then(() => {
          let tooltipEl = document.getElementById('ic-era-tooltip');
          if(!tooltipEl){
            tooltipEl = document.createElement('div');
            tooltipEl.id = 'ic-era-tooltip';
            tooltipEl.className = 'ic-era-tooltip';
            document.body.appendChild(tooltipEl);
          }
          const plotNode = document.getElementById('ic-stock-price-plot');
          if(plotNode && plotNode.on){
            plotNode.removeAllListeners && plotNode.removeAllListeners('plotly_hover');
            plotNode.removeAllListeners && plotNode.removeAllListeners('plotly_unhover');
            plotNode.on('plotly_hover', function(data){
              if(!data.points || !data.points.length) return;
              const xIdx = data.points[0].pointIndex;
              let foundEra = null;
              for(const eb of filtered.eraBounds){
                if(eb.s_idx === -1 || eb.e_idx === -1) continue;
                if(xIdx >= eb.s_idx && xIdx <= eb.e_idx){ foundEra = eb.era; break; }
              }
              if(foundEra){
                tooltipEl.innerHTML =
                  '<div class="et-title">' + foundEra.label + '</div>' +
                  '<div class="et-range">' + foundEra.start + ' → ' + foundEra.end + '</div>' +
                  '<div class="et-desc">' + foundEra.desc + '</div>';
                tooltipEl.style.borderLeftColor = foundEra._relColor || foundEra.color || '#ccc';
                tooltipEl.style.display = 'block';
                const ev = data.event || (data.points[0] && data.points[0].event);
                const px = (ev && ev.pageX) ? ev.pageX : (window.event ? window.event.pageX : 0);
                const py = (ev && ev.pageY) ? ev.pageY : (window.event ? window.event.pageY : 0);
                const tw = tooltipEl.offsetWidth;
                const th = tooltipEl.offsetHeight;
                const vw = window.innerWidth, vh = window.innerHeight;
                let left = px + 15, top = py + 15;
                if(left + tw > vw - 10) left = px - tw - 15;
                if(top + th > vh + window.scrollY - 10) top = py - th - 15;
                tooltipEl.style.left = left + 'px';
                tooltipEl.style.top = top + 'px';
              }
            });
            plotNode.on('plotly_unhover', function(){
              tooltipEl.style.display = 'none';
            });
          }
        })
        .catch(err => console.error('[IC] Plotly error:', err));
    };

    try { var _ia=document.querySelector('#ic-stock-period .ic-period-btn.active'); renderStock(_ia && _ia.dataset.period ? _ia.dataset.period : '10Y'); }
    catch(err){ console.error('[IC] renderStock error:', err); }

    const btns = document.querySelectorAll('#ic-stock-period .ic-period-btn');
    btns.forEach(b => {
      b.addEventListener('click', function(){
        btns.forEach(x => x.classList.remove('active'));
        this.classList.add('active');
        try { renderStock(this.dataset.period); }
        catch(err){ console.error('[IC] renderStock error:', err); }
      });
    });
  }, 50);

  // Section-nav highlight. NOTE: there are THREE `.main-content` elements (Home/Company/Industries
  // app-bodies); the scroll-spy must bind to the one that ACTUALLY contains the IC — `container`'s
  // closest `.main-content` — not document.querySelector('.main-content') (which returned the Home
  // view's, so the spy never fired and the highlight stayed stuck on the first section).
  const links = container.querySelectorAll('.ic-side-link');
  // Clicking a nav link highlights it immediately (independent of the scroll-spy).
  links.forEach(a => a.addEventListener('click', function(){
    links.forEach(l => l.classList.remove('active'));
    this.classList.add('active');
  }));
  const mainScroll = container.closest('.main-content');
  if(mainScroll){
    const handler = () => {
      let cur = secs[0].id;
      secs.forEach(s=>{
        const el = document.getElementById('ic-sec-'+s.id);
        if(el){ const rect = el.getBoundingClientRect(); if(rect.top < 120) cur = s.id; }
      });
      links.forEach(l=>{ l.classList.toggle('active', l.dataset.target === 'ic-sec-'+cur); });
    };
    if(mainScroll._icScrollHandler) mainScroll.removeEventListener('scroll', mainScroll._icScrollHandler);
    mainScroll._icScrollHandler = handler;
    mainScroll.addEventListener('scroll', handler);
    window.addEventListener('scroll', handler);   // our site scrolls the window, not .main-content
    handler();   // set the initial highlight correctly (don't assume section 0)
  }
}

