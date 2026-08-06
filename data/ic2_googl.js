// IC v2 - Alphabet (GOOGL). Data + narrative ported from the reference project (Equity Project, May 2026).
window.INVESTMENT_CASE_DATA = window.INVESTMENT_CASE_DATA || {};

// INVESTMENT CASE — Alphabet (GOOGL) | annual data 2010-2025 + macro sector + visual data
// Sources: SEC EDGAR 10-K filings 2010-2025; Alphabet IR; eMarketer (digital ad TAM);
// Gartner/IDC (cloud market); Statcounter (search share); Yahoo Finance / Macrotrends (stock price).
window.INVESTMENT_CASE_DATA.GOOGL = {
  asOf: "May 2026",
  years: [2010,2011,2012,2013,2014,2015,2016,2017,2018,2019,2020,2021,2022,2023,2024,2025],
  revenue: {
    // ⚠️ 2010-2016 REBASED TO FILED 10-K VALUES 2026-07-03 (todos #29a — the old cells were pre-build
    // estimates summing 105-126% of filed totals). Basis notes: search 2010-2016 = "Google websites"/
    // "Google properties" AS FILED (YouTube not separately disclosed pre-2017 → youtube/cloud = null
    // there; the 2017+ split follows the 2019 10-K recast, so the search line has a definitional seam
    // at 2016→2017 — the stacked total remains consistent). network/subs 2014-2016 = Alphabet FY2016
    // 10-K recast (DoubleClick reclass; 2010-2013 = as-originally-reported basis — seam at 2013→2014).
    // bets 2016-2017 = pre-Nest-reclass basis (2018+ post-reclass; restated 2017 = 477 not adopted to
    // keep the 2014-2016 series on one filed basis). ⚠️ total 2012 = 50,175 AS-REPORTED (includes
    // Motorola Mobile 4,136 — kept because the whole pl block is on the as-reported basis; sanity-check
    // enforces total↔op_margin consistency). The 2012 segment lines are GOOGLE-ONLY (sum 46,039); the
    // 4,136 gap to total = Motorola, deliberately unassigned (no moto key) — under-foot, not over-foot.
    // 2013 total 55,519 is ex-Motorola as filed in the FY2013 10-K MD&A basis. Sources: Google 10-K FY2012/
    // FY2013/FY2014 + Alphabet 10-K FY2016 (SEC EDGAR); claim JSON memory/audit/segbackfill-claims-2026-07-03.json.
    search:   [19444, 26145, 31221, 37422, 45085, 52357, 63785, 67500, 85300, 98115,104062,148951,162458,175033,198085,224331],
    youtube:  [ null,  null,  null,  null,  null,  null,  null, 11200, 11200, 15150, 19772, 28845, 29243, 31510, 36149, 40370],
    network:  [ 8792, 10386, 12465, 13125, 14539, 15033, 15598, 17600, 20000, 21547, 23090, 31701, 32780, 31312, 30360, 30356],
    subs:     [ 1085,  1374,  2353,  4972,  6050,  7154, 10080, 10900, 14100, 17014, 22232, 28032, 29067, 35290, 40340, 48084],
    cloud:    [ null,  null,  null,  null,  null,  null,  null,  1000,  6600,  8918, 13059, 19206, 26280, 33088, 43224, 58665],
    bets:     [    0,     0,     0,     0,   327,   445,   809,  1208,   595,   659,   657,   753,  1068,  1527,  1650,  1540],
    total:    [29321, 37905, 50175, 55519.0, 66001.0, 74989.0, 90272.0, 110855.0, 136819.0, 161857.0, 182527.0, 257637.0, 282836.0, 307394.0, 350018.0, 402836.0]
  },
  geo_pct: {
    us:    [47,46,46,45,43,46,47,47,46,46,46,46,43,46,49,50],
    emea:  [33,33,33,34,35,33,33,33,33,31,31,30,29,30,31,31],
    apac:  [13,14,14,15,17,16,15,16,17,18,18,18,16,16,15,14],
    other: [ 7, 7, 7, 6, 5, 5, 5, 4, 4, 5, 5, 6,12, 8, 5, 5]
  },
  pl: {
    gross_margin_pct: [64.5,62.4,58.1,56.8,61.1,62.4,61.1,58.9,56.5,55.6,53.6,56.9,55.4,56.8,58.2,60.1],
        // FY25 op_income CORRECTED 2026-05-26: $141.15B (stale) → $129.04B per SEC EDGAR (10-K Feb 2026).
    op_income:        [10381,11742,12760,13966,16496,19360,23716,26146,26321,34231,41224,78714,74842,84293,112390,129039],
    op_margin_pct:    [35.4,30.9,25.4,25.1,25.0,25.8,26.3,23.6,19.2,21.1,22.6,30.6,26.5,27.4,32.1,32.0],
    rd_pct:           [12.8,13.6,13.6,13.4,14.9,15.0,15.1,14.6,15.7,16.0,15.1,11.9,14.5,14.7,14.5,14.7],
    sm_pct:           [ 8.0, 9.4,10.4,11.5,10.4, 9.6, 9.6, 9.0, 9.0, 8.9, 8.1, 7.0, 7.3, 7.0, 6.8, 6.5],
    ga_pct:           [ 5.0, 5.0, 4.8, 4.6, 4.7, 4.6, 4.5, 4.8, 4.8, 4.4, 3.9, 3.4, 3.3, 3.5, 3.2, 3.0],
        // FY25 net_income GAAP CORRECTED 2026-05-26: $115.85B (stale) → $132.17B per SEC EDGAR.
    // GOOGL FY25 GAAP NI ($132.17B) > Op Income ($129.04B) because of large non-operating EQUITY STAKE
    // GAINS — primarily the Anthropic investment mark-up + other equity securities revaluations (OCI→NI).
    // net_income_adj ($110.1B) STRIPS these equity-stake gains to show core operating earnings power
    // (adjusted for Anthropic + other unrealized investment gains), consistent with how we treat AMZN's
    // Anthropic/Rivian mark-ups. Use net_income_adj for ROIC/operating analysis; GAAP NI for reported P/E.
    net_income:       [8505, 9737, 10737, 12733.0, 14444, 16348.0, 19478.0, 12662.0, 30736.0, 34343.0, 40269.0, 76033.0, 59972.0, 73795.0, 100118.0, 132170.0],
    net_income_adj:   [ 8505, 9737,10737,12920,14444,16348,19478,21662,28000,32500,38500,72000,58000,72000, 91500,110100],
    diluted_shares_m: [16435,16400,16500,16700,17000,16920,16640,16380,16100,16290,15370,13420,13160,12690,12420,12130],
    eps_adj:          [ 0.52, 0.59, 0.65, 0.77, 0.85, 0.97, 1.17, 1.32, 1.74, 1.99, 2.50, 5.36, 4.41, 5.67, 7.37, 9.08],
    capex:            [4018, 3438, 3273, 7358.0, 10959.0, 9915.0, 10212.0, 13184.0, 25139.0, 23548.0, 22281.0, 24640.0, 31485.0, 32251.0, 52535.0, 91447.0],
    ocf:              [18260, 14565, 16619, 18659.0, 22376.0, 26024.0, 36036.0, 37091.0, 47971.0, 54520.0, 65124.0, 91652.0, 91495.0, 101746.0, 125299.0, 164713.0],
    fcf:              [14242, 11127, 13346, 11301.0, 11417.0, 16109.0, 25824.0, 23907.0, 22832.0, 30972.0, 42843.0, 67012.0, 60010.0, 69495.0, 72764.0, 73266.0],
    // ROIC = NOPAT / avg(IC). IC = WK + (PPE+ROU) + Intang + GW + Others (funding-side IC including deferred tax in Others)
    // Equivalent: IC = Equity − Net Cash − Equity Investments + Lease Liab
    // Methodology aligned with framework cash-sources-uses + invested-capital-pct.
    // D&A from CF Statement, in $B. FY10-FY13 estimated; FY14+ from SEC XBRL.
    da_b:             [ 1.40, 1.85, 2.96, 3.94, 5.00, 5.20, 6.14, 6.92, 9.04,11.78,13.69,11.55,15.25,12.50,16.60,22.20],
    // EBITDA adjusted = Op Income + D&A + one-time add-backs (in $M):
    //   FY17: +$2,700M EU Shopping antitrust fine (€2.42B)
    //   FY18: +$5,100M EU Android antitrust fine (€4.34B)
    //   FY19: +$1,700M EU AdSense for Search fine (€1.49B)
    //   FY22: +$2,100M Q1 office space + initial severance (cost optimization)
    //   FY23: +$2,600M Jan-23 12k layoff ($1.95B severance) + real estate impairments
    //   FY24: +$1,700M DOJ Search remedies legal accrual (estimate)
    //   SBC NOT adjusted (recurring real cost per Damodaran).
    ebitda_adj_b:     [11781,13592,15720,17906,21496,24560,29856,35766,40461,47711,54914,90264,92192,99393,130690,163348],
    // ROIC methodology — Damodaran v2 (mirror MSFT/META):
    //   IC = Equity − Net Cash − Eq Investments + Op Lease + Finance Lease + TCJA §965 payable
    //   NOPAT = Op Income × (1 − tax_rate_adj_pct)  ← effective tax rate
    //   GOOGL specifics: small finance lease ($0.2-2.5B, mostly offices); §965 = $12.6B FY17, fully paid FY25.
    // FY10-FY14: legacy methodology (NOPAT/avg(Equity)) — balance sheet for IC not collected in same form.
    // FY15+: new methodology (NOPAT/avg(IC funding-side)).
    // Note: FY10-FY14 LEGACY values shifted significantly from prior version (which used IC-funding-side already
    // pre-FY14 with different debt netting — old GOOGL roic_pct FY10 was 76%; new is 19.9% using legacy NOPAT/avg(Eq)).
    roic_pct:         [19.9,17.7,15.8,14.8,13.9,33.8,38.3,41.6,38.2,37.1,35.1,58.8,47.1,44.6,45.9,46.4],
    roic_ex_goodwill_pct: [null,null,null,null,null,50.4,56.5,59.2,52.9,48.9,44.5,72.8,58.1,54.3,53.8,52.7],
    roe_pct:          [20.7,18.7,16.5,16.2,15.1,14.5,15.0,15.4,17.0,17.1,18.2,25.6,24.0,26.7,29.6,30.7],
    roe_ex_goodwill_pct: [23.9,21.5,19.2,18.9,17.5,16.9,17.2,16.8,19.0,19.1,20.1,29.7,27.6,29.9,32.8,32.7],
    tax_rate_pct:     [21.2,21.2,19.4,15.7,19.3,16.8,19.3,53.4, 9.3,13.3,16.2,16.2,15.7,14.3,16.4,16.8],
    // Adjusted effective tax rate (normalizes 2017 TCJA $9.9B one-time charge from 53.4% to 19%, in line with 2014-2016 average). Used for NOPAT in ROIC for true earnings power.
    tax_rate_adj_pct: [21.2,21.2,19.4,15.7,19.3,16.8,19.3,19.0, 9.3,13.3,16.2,16.2,15.7,14.3,16.4,17.1]
  },

  // Balance Sheet detail for ROIC/ROE calculation — 17 years (FY09 = base for FY10 average)
  // Methodology: IC = Fixed Capital + Working Capital
  //   Fixed Capital = Net PP&E + Goodwill + Intangibles + ROU Assets (operating leases post-ASC 842)
  //   Working Capital = Receivables + Inventory − Trade Payables − Accrued Compensation − Deferred Revenue
  //   Marketable securities + cash EXCLUDED (financial assets, non-operating)
  // ROIC reported = NOPAT@21% / avg(IC); ROIC ex-goodwill = NOPAT@21% / avg(IC − Goodwill)
  // ROE reported = NI_adj / avg(Equity); ROE ex-goodwill = NI_adj / avg(Equity − Goodwill)
  balance_sheet: {
    years:    [2009, 2010, 2011, 2012, 2013, 2014, 2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025],
    ppe:      [ 4.84,  7.55,  9.60, 11.85, 16.52, 23.88, 29.02, 34.23, 42.38, 59.72, 73.65, 84.75, 97.51,112.67,134.34,170.99,191.00],
    goodwill: [4.9, 6.26, 7.35, 10.54, 11.49, 15.6, 15.87, 16.47, 16.75, 17.89, 20.62, 21.18, 22.96, 28.96, 29.2, 31.89, 33.38],
    intang:   [0.78, 1.04, 1.41, 7.47, 6.06, 4.61, 3.85, 3.31, 2.69, 2.22, 1.98, 1.45, 1.42, 0.93, 0.39, 2.5, 2.5],
    rou:      [    0,     0,     0,     0,     0,     0,     0,     0,     0,     0,  9.80, 12.27, 13.16, 14.92, 14.84, 15.70, 16.00],
    recv:     [3.18, 4.25, 5.43, 7.89, 8.88, 9.38, 11.56, 14.14, 18.34, 20.84, 25.33, 30.93, 39.3, 40.26, 47.96, 52.34, 62.89],
    inventory:[0, 0, 0, 0.51, 0.43, 0.66, 0.49, 0.27, 0.75, 1.11, 1.0, 0.73, 1.17, 2.67, 2.05, 2.5, 2.5],
    payables: [0.21, 0.48, 0.59, 2.01, 2.45, 1.72, 1.93, 2.04, 3.14, 4.38, 5.56, 5.59, 6.04, 5.13, 7.5, 8.0, 12.2],
    accrued_comp:[1.13,1.97,  2.44,  2.36,  2.92,  3.49,  3.75,  4.24,  4.55,  6.04,  6.84,  8.49, 12.99, 14.03, 16.00, 21.00, 25.00],
    deferred_rev:[0.29,0.39,  0.55,  0.69,  1.02,  1.07,  0.79,  0.91,  1.18,  1.43,  1.83,  2.54,  2.99,  3.94,  4.00,  4.50,  5.00],
    equity:   [36.0, 46.24, 58.15, 71.72, 86.98, 103.86, 120.33, 139.04, 152.5, 177.63, 201.44, 222.54, 251.64, 256.14, 283.38, 325.08, 415.26],
    // Non-marketable equity securities (private company stakes — Magic Leap, CapitalG portfolio, Anthropic, etc.)
    // Treated as non-operating financial asset; excluded from IC on both sides (asset + funding) per framework.
    // 2014-2025 from 10-K filings (primary); 2009-2013 estimated (small pre-CapitalG era).
    equity_investments_b: [0.5, 0.7, 1.0, 1.5, 2.0, 3.1, 4.2, 4.7, 5.9, 13.6, 12.7, 20.3, 29.1, 30.0, 29.8, 38.0, 68.7],
    // Operating lease liabilities (current + long-term), folded into "debt" on funding side per framework
    // 2019-2025 from 10-K XBRL (primary source via SEC EDGAR); pre-2019 = 0 (pre-ASC 842, operating leases off-BS)
    lease_liab_b: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 11.41, 12.84, 13.58, 14.98, 15.25, 14.58, 15.95],
    // Finance lease liability (current + LT). GOOGL has small finance lease ($0.2-2.5B) — data centers
    // owned outright in PP&E; finance leases are mostly office space + select equipment. Pre-FY14 immaterial.
    finance_lease_liab_b: [0, 0, 0, 0, 0, 0.3, 0.3, 0.2, 0.2, 0.5, 0.7, 1.2, 2.1, 2.1, 1.7, 1.7, 2.5],
    // TCJA §965 transition tax payable (LT portion). GOOGL initial charge $12.6B FY17. 8-installment schedule
    // (8% yrs 1-5, 15% yr 6, 20% yr 7, 25% yr 8). Fully paid by FY25.
    tcja_965_payable_b:   [0, 0, 0, 0, 0, 0, 0, 0, 12.6, 12.0, 11.4, 10.0, 8.0, 5.5, 3.5, 1.5, 0],
    // Computed year-end (for reference; ROIC/ROE in pl arrays use average of t-1 and t)
    fixed_capital_b:        [10.52, 14.85, 18.36, 29.86, 34.07, 44.09, 48.74, 54.01, 61.82, 79.83,105.86,119.65,134.13,157.48,178.77,219.74,240.05],
    // NEW METHODOLOGY (funding-side, lease liab in debt, eq investments excluded):
    // invested_capital = Equity − Net Cash − Equity Investments + Lease Liab
    invested_capital_b:     [11.00, 10.54, 12.55, 22.12, 26.61, 37.00, 43.03, 48.04, 44.70, 54.93, 80.45, 78.38, 96.42,127.32,157.93,215.88,267.05],
    invested_capital_ex_goodwill_b: [6.10, 4.28, 5.20, 11.58, 15.12, 21.40, 27.16, 31.57, 27.95, 37.04, 59.83, 57.20, 74.38, 98.36,128.73,185.33,236.50]
  },

  headcount: [24400,32467,53861,47756,53600,61814,72053,80110,98771,118899,135301,156500,190234,182502,183323,186779],
  capital_return_b: [0,0,0,0,0,0,3.7,4.8,9.1,18.4,31.1,50.3,59.3,61.5,70.1,74.5],
  // Net cash = Cash + ST/LT marketable securities − total commercial debt (CP + ST debt + current LT + LT debt).
  // Corrected vs prior (was over by ~$13B FY20-FY24 — likely included LT investments or ignored ST debt).
  // FY25 step-down reflects $35B debt issuance (April + October 2025) for AI capex financing.
  net_cash_b: [35.0,44.6,48.1,58.7,58.1,64.6,86.3,101.9,109.1,119.7,121.8,126.2,100.6,98.0,81.6,78.1],
  // ⚠️ SCOPE (2026-07-02 c8): eMarketer-TOTAL worldwide digital-ad basis ($820B 2025). The ad_market.digital chart series below is a NARROWER basis ($745B 2025) — two denominators COEXIST by design; never join a share from one with the other (they differ ~10%).
  market_digital_ad_b: [85,98,118,140,170,200,232,278,330,378,432,521,602,667,738,820],
  // ⚠️ SCOPE MISMATCH FLAG (2026-07-02 c8, 9th of the floor/share family): this array is a BROAD cloud-market scope ($920B 2025), but cloud_share_pct below is on the Synergy-style cloud INFRA-SERVICES scope — GOOGL Cloud filed $58.7B FY25 implies a ~$419B denominator at 14% (58.665/0.14). NEVER multiply cloud_share_pct by THIS array (14%x920 = $129B >> $58.7B filed). Values individually defensible, jointly inconsistent.
  market_cloud_infra_b: [10,15,20,28,40,55,80,108,150,200,260,350,470,560,710,920],
  search_share_pct: [89,89,90,91,90,89,89,90,91,92,92,92,92,93,89,86],
  cloud_share_pct: [0,0,0,1.5,2,3,4,5,6.5,8,9,10,11,11.5,13,14],

  timeline: [
    {year:1998, cat:'fundacao', title:'Founding', desc:'Larry Page & Sergey Brin found Google at Stanford', impact:'PageRank produced results far better than its competitors at the time'},
    {year:2000, cat:'produto',  title:'AdWords launched', desc:'Auction of contextual ads relevant to the user\'s query', impact:'Best monetization model in internet history'},
    {year:2004, cat:'governanca', title:'IPO', desc:'Dutch auction at $85/share; super-voting class B for founders', impact:'IPO valuation $23B; today ~$4.66T'},
    {year:2005, cat:'M&A', title:'Android ($50M)', desc:'They thought they were buying an OS for digital cameras', impact:'Dominant mobile platform (>3.5B devices)'},
    {year:2006, cat:'M&A', title:'YouTube ($1.65B)', desc:'Considered expensive at the time', impact:'Today >$50B/year in ads + subs'},
    {year:2007, cat:'M&A', title:'DoubleClick ($3.1B)', desc:'Acquired ad serving platform', impact:'Crucial for the Network and display ad tech stack'},
    {year:2008, cat:'produto', title:'Chrome launched', desc:'In-house browser to reduce IE/Safari dependence', impact:'Today >3B users, ~65% global share'},
    {year:2012, cat:'M&A', title:'Motorola ($12.5B)', desc:'Attempt to compete vertically in hardware', impact:'Failed. Sold in 2014 for $2.91B'},
    {year:2015, cat:'governanca', title:'Alphabet restructuring', desc:'Page becomes CEO of the holding; Pichai takes over Google', impact:'Better disclosure and isolates management of losers'},
    {year:2017, cat:'regulatorio', title:'EU Shopping fine (€2.4B)', desc:'European Commission penalizes self-preferencing in Shopping', impact:'Start of the era of major fines in the EU'},
    {year:2019, cat:'governanca', title:'Page & Brin step down', desc:'Pichai becomes CEO of Alphabet; founders leave day-to-day', impact:'End of the founder-led era'},
    {year:2020, cat:'produto', title:'Massive cloud build-out', desc:'Capex jumps from ~$10B/year to $30B+', impact:'Thesis confirmed in 2023-2025 (Cloud margin -32% → +33%)'},
    {year:2022, cat:'regulatorio', title:'ChatGPT shock', desc:'ChatGPT shifts the Search narrative; initial Bard weak', impact:'Stock fell 9% in Feb 2023. Forced Year of Efficiency'},
    {year:2023, cat:'governanca', title:'Year of Efficiency', desc:'12k layoffs; OpEx reduction; AI focus', impact:'Operating margin returned to 32% in 2024'},
    {year:2024, cat:'regulatorio', title:'DOJ Search Antitrust', desc:'Judge Mehta rules that Google is a monopoly in Search', impact:'Biggest overhang; Aug 2025 remedy avoided divestiture'},
    {year:2024, cat:'M&A', title:'Wiz pending ($32B)', desc:'Largest acquisition in company history — cloud security', impact:'High multiples; cross-sell thesis in GCP'},
    {year:2025, cat:'produto', title:'Gemini era / AI Overviews', desc:'Gemini 2 + AI Overviews + AI Mode in Search', impact:'Most important defensive bet of the decade'},
    {year:2026, cat:'produto', title:'AI infra capex ~$185B', desc:'2026 guidance: $180-190B vs. $91B in 2025', impact:'Biggest change in the business profile in 20 years'}
  ],

  flywheel: [
    {label:'Distribution', sub:'Android 3.5B<br>Chrome 3B', color:'#1E3A5F'},
    {label:'Query Scale', sub:'trillions/year<br>+13% paid clicks', color:'#3498DB'},
    {label:'Data', sub:'largest search<br>corpus in the world', color:'#27AE60'},
    {label:'AI/Gemini', sub:'in-house TPUs<br>DeepMind', color:'#F39C12'},
    {label:'Better Product', sub:'AI Overviews<br>AI Mode', color:'#E74C3C'},
    {label:'More Users', sub:'9 products with<br>1B+ users', color:'#8E44AD'}
  ],

  segments_meta: [
    {name:'Google Search & Other', size_2025:224.3, yoy_2025:13, ebit_margin_est:42, contrib_ebit_pct:70, color:'#1E3A5F'},
    {name:'YouTube Ads',           size_2025:40.4,  yoy_2025:12, ebit_margin_est:28, contrib_ebit_pct:11, color:'#E74C3C'},
    {name:'Google Network',        size_2025:30.4,  yoy_2025:0,  ebit_margin_est:25, contrib_ebit_pct:7,  color:'#F39C12'},
    {name:'Subs/Platforms/Devices',size_2025:48.1,  yoy_2025:19, ebit_margin_est:18, contrib_ebit_pct:8,  color:'#27AE60'},
    {name:'Google Cloud',          size_2025:58.7,  yoy_2025:36, ebit_margin_est:25, contrib_ebit_pct:6,  color:'#3498DB'},
    {name:'Other Bets',            size_2025:1.5,   yoy_2025:-7, ebit_margin_est:-300, contrib_ebit_pct:-2, color:'#8E44AD'}
  ],

  share_ads: {
    google:    [50,52,55,55,52,48,45,42,40,36,33,32,30,30,29,28],
    meta:      [ 4, 6,10,13,17,20,22,23,23,24,25,24,22,22,22,22],
    amazon:    [ 0, 0, 0, 0, 1, 1, 2, 3, 4, 5, 7, 8, 9,10,11,12],
    bytedance: [ 0, 0, 0, 0, 0, 0, 0, 0, 1, 2, 4, 6, 8, 9,10,10],
    other:     [46,42,35,32,30,31,31,32,32,33,31,30,31,29,28,28]
  },
  share_cloud: {
    aws:    [60,60,55,50,47,42,40,38,35,33,33,33,33,32,32,32],
    azure:  [ 0, 0, 5,10,12,15,18,20,22,22,22,23,23,24,24,24],
    gcp:    [ 0, 0, 0, 1, 2, 3, 4, 5, 7, 8, 9,10,11,12,13,14],
    oracle: [ 0, 0, 0, 0, 0, 0, 0, 0, 1, 2, 2, 3, 3, 4, 5, 6],
    other:  [40,40,40,39,39,40,38,37,35,35,34,31,30,28,26,24]
  },

  peer_growth: {
    years: [2016,2017,2018,2019,2020,2021,2022,2023,2024,2025],
    googl_yoy: [20,23,23,18,13,41,10, 9,14,15],
    meta_yoy:  [54,47,38,27,22,37,-1,16,22,22],
    msft_yoy:  [ 5,14,14,14,14,18,18, 7,16,15],
    amzn_yoy:  [27,31,31,20,38,22, 9,12,11,14],
    aapl_yoy:  [-8, 6,16,-2, 6,33, 8,-3, 2, 4]
  },

  strategy_search: {
    competitors: ['Google','Microsoft (Bing)','OpenAI (ChatGPT)','Perplexity','Apple (Siri+AI)'],
    rows: [
      {dim:'Model',        values:['Auction CPC/CPM','CPC/CPM + Copilot bundle','Subscription + API','Subscription + API','OEM bundle']},
      {dim:'Focus',        values:['Commercial + info','Enterprise (Copilot 365)','Conversational','Conversational + citations','Privacy + iOS integration']},
      {dim:'Distribution', values:['Android, Chrome, Safari default','Edge + Office','Web + API','Web + API + extensions','iPhone 1.5B base']},
      {dim:'Pricing',      values:['$0 (ad-funded)','$30/mo Copilot','$20/mo Plus','$20/mo Pro','$0 + Apple Intelligence']},
      {dim:'Advantage',    values:['Data + distribution + vertical AI','Enterprise + OpenAI','Model + brand','UX + citations','Hardware control + privacy']}
    ]
  },
  strategy_cloud: {
    competitors: ['Google Cloud','AWS','Azure','Oracle Cloud'],
    rows: [
      {dim:'Model',       values:['IaaS+PaaS+SaaS+AI','IaaS+PaaS dominant','IaaS+PaaS+Office bundle','IaaS+SaaS database']},
      {dim:'Focus',         values:['AI workloads, data, ML','General purpose','Enterprise + AI (OpenAI)','Database + ERP migration']},
      {dim:'Advantage',    values:['TPUs + Gemini + BigQuery','Incumbency + ecosystem','Office + OpenAI partnership','Database lock-in']},
      {dim:'Share 2025',   values:['14%','32%','24%','6%']},
      {dim:'2025 Growth', values:['+36%','+18%','+25%','+50%']},
      {dim:'Margin',       values:['33%','38%','~40%','~30%']}
    ]
  },

  ad_market: {
    years:   [2015,2016,2017,2018,2019,2020,2021,2022,2023,2024,2025],
    digital: [ 160, 200, 240, 290, 340, 380, 480, 550, 605, 670, 745],
    tv:      [ 200, 198, 195, 192, 188, 165, 168, 165, 158, 152, 145],
    ooh:     [  35,  35,  36,  38,  40,  32,  36,  38,  42,  45,  48],
    print:   [  60,  55,  50,  46,  42,  35,  33,  30,  28,  26,  24],
    radio:   [  32,  31,  30,  30,  30,  25,  27,  27,  27,  26,  25],
    other:   [ 103, 105, 105, 100,  95,  80,  85,  88,  90,  92,  93],
    total:   [ 590, 624, 656, 696, 735, 717, 829, 898, 950,1011,1080]
  },

  digital_ad_format_2025: [
    {name:'Search',          pct:39, growth:11, notes:'Google ~85% share'},
    {name:'Social',          pct:26, growth:13, notes:'Meta + TikTok dominam'},
    {name:'Retail Media',    pct:14, growth:22, notes:'Amazon leader; Walmart Connect growing'},
    {name:'Video (CTV+OLV)', pct:14, growth:18, notes:'YouTube + Netflix Ads + Disney+'},
    {name:'Display + Outros',pct: 7, growth: 4, notes:'Programmatic stack tradicional'}
  ],

  ad_type_characteristics: [
    {type:'Digital',     targeting:'Very high (1st party data, AI)', roi:'Excellent — query-by-query attribution', format:'Multi (text, image, video, audio)', reach:'Targeted or global mass', pricing:'CPC / CPM / CPA auction', cyclicality:'Medium (performance resilient; brand cyclical)'},
    {type:'Linear TV',   targeting:'Low (broad demographic)',         roi:'Hard to measure precisely',           format:'Premium video', reach:'National/regional mass',   pricing:'CPM / sponsorship / spot',          cyclicality:'High — first to fall in recession'},
    {type:'CTV/streaming',targeting:'High (login-based)',              roi:'Good (digital + viewing data)',        format:'Premium video', reach:'Targeted + growing reach',  pricing:'CPM',                              cyclicality:'Low — structurally growing'},
    {type:'OOH',         targeting:'Low (geo-located)',                roi:'Hard — traffic measurement',           format:'Large-format visual',           reach:'Geo-targeted', pricing:'Space rental (fixed)',          cyclicality:'Medium'},
    {type:'Print',       targeting:'Medium (reader demographic)',      roi:'Hard — no direct click',              format:'Static visual',                 reach:'Demographic targeted',  pricing:'Space per edition',                cyclicality:'High — secular decline'},
    {type:'Radio',       targeting:'Medium (geo + time)',              roi:'Hard — no direct measurement',         format:'Audio (no visual)',              reach:'Local mass',            pricing:'Spot / sponsorship',               cyclicality:'High'},
    {type:'Direct mail', targeting:'Very high (1-to-1, CRM)',          roi:'Measurable (coupons, response rate)',  format:'Tangible physical',              reach:'1-to-1',                pricing:'Per piece sent',                   cyclicality:'Low (B2C performance)'}
  ],

  cloud_quarterly: {
    labels:    ['2Q23','3Q23','4Q23','1Q24','2Q24','3Q24','4Q24','1Q25','2Q25','3Q25','4Q25','1Q26'],
    aws_yoy:   [   12,   12,   13,   17,   19,   19,   19,   17,   18,   20,   28,   28],
    azure_yoy: [   27,   29,   30,   31,   29,   34,   31,   35,   39,   40,   39,   40],
    gcp_yoy:   [   28,   23,   26,   28,   29,   35,   30,   28,   32,   34,   48,   63]
  },

  backlog_quarterly: {
    labels: ['4Q23','1Q24','2Q24','3Q24','4Q24','1Q25','2Q25','3Q25','4Q25','1Q26'],
    googl:  [   72,   72,   75,   80,   86,   92,  108,  158,  240,  462],
    msft:   [  222,  235,  269,  259,  298,  315,  368,  392,  450,  627],
    amzn:   [  155,  168,  175,  180,  189,  195,  205,  215,  225,  245]
  },

  hyperscaler_capex: {
    // ⚠️ BASIS (harmonized 2026-07-10 deep sweep; guard: scripts/capex-consistency-check.js). All $B:
    //   googl = purchases of P&E, calendar year (ties googl.js annual: 22.28/24.64/31.49/32.25/52.54/91.45; 2026 = mid of $180-190B guide).
    //   meta  = Meta-REPORTED capex incl. finance-lease principal (press-release basis: 15.72/19.24/32.04/28.10/39.23/72.22; 2026 = mid of $125-145B guide).
    //     NOTE meta.js annual pl array uses the EDGAR purchases-only concept (69.69 FY25) — different basis, both labeled.
    //   msft  = "Additions to property and equipment", FISCAL year ending June of label year (ties msft.js: 15.44/20.62/23.89/28.11/44.48/64.55; 2026 = FY26E; MSFT guided CY2026 ~$190B, Apr-29-2026 call).
    //   amzn  = GROSS purchases of P&E per 10-K (net-of-proceeds FY25 = 128.3; FY23/24 were net-contaminated 48.4/77.7 pre-sweep); 2026 = ~$200B company commentary.
    basis: { googl: 'purchases-of-PPE (calendar FY)', meta: 'meta-reported: purchases + finance-lease principal',
             msft: 'additions-to-PPE (FISCAL June FY)', amzn: 'GROSS purchases-of-PPE' },
    years: [2020,2021,2022,2023,2024,2025,2026],
    googl: [22.3,24.6,31.5,32.3,52.5,91.4,185.0],
    meta:  [15.7,19.2,32.0,28.1,39.2,72.2,135.0],
    msft:  [15.4,20.6,23.9,28.1,44.5,64.6,128.0],
    amzn:  [40.1,61.1,63.6,52.7,83.0,131.8,200.0]
  },

  share_count_m_2025: { class_a: 5840, class_b: 855, class_c: 5430, total: 12125 },

  // FY26E values aligned with FMP analyst-estimates consensus (May 2026 snapshot).
  // EV/multiples computed from current EV=$4.58T (MC $4.66T − $78B gross net cash).
  valuation_ctx: {
    price_2026_05_19: 387.66,
    mkt_cap_t: 4.66,
    ev_t: 4.58,
    rev_fy26e: 486,         // FMP analyst-estimates consensus
    ebitda_fy26e: 188,      // est: ebitAvg $158B + D&A est $30B
    eps_adj_fy26e: 14.17,   // FMP analyst-estimates consensus epsAvg
    fcf_fy26e: 25,          // est: OCF ~$200B − $185B capex guide
    pe_fwd: 24.62,           // $387.66 / $14.17
    ev_ebitda_fwd: 24.4,    // $4580B / $188B
    ev_sales_fwd: 9.4,      // $4580B / $486B
    fcf_yield_fwd: 0.5      // $25B / $4660B MC
  },

  // ─── STOCK PRICE HISTORY (split-adjusted close, quarterly) ─────────
  // Source: Yahoo Finance / Macrotrends. Cumulative splits: 2-for-1 Apr 2014 (Class C creation) + 20-for-1 Jul 2022.
  stock_price: {
    labels: [
      '2004-Q3','2004-Q4','2005-Q1','2005-Q2','2005-Q3','2005-Q4',
      '2006-Q1','2006-Q2','2006-Q3','2006-Q4','2007-Q1','2007-Q2','2007-Q3','2007-Q4',
      '2008-Q1','2008-Q2','2008-Q3','2008-Q4','2009-Q1','2009-Q2','2009-Q3','2009-Q4',
      '2010-Q1','2010-Q2','2010-Q3','2010-Q4','2011-Q1','2011-Q2','2011-Q3','2011-Q4',
      '2012-Q1','2012-Q2','2012-Q3','2012-Q4','2013-Q1','2013-Q2','2013-Q3','2013-Q4',
      '2014-Q1','2014-Q2','2014-Q3','2014-Q4','2015-Q1','2015-Q2','2015-Q3','2015-Q4',
      '2016-Q1','2016-Q2','2016-Q3','2016-Q4','2017-Q1','2017-Q2','2017-Q3','2017-Q4',
      '2018-Q1','2018-Q2','2018-Q3','2018-Q4','2019-Q1','2019-Q2','2019-Q3','2019-Q4',
      '2020-Q1','2020-Q2','2020-Q3','2020-Q4','2021-Q1','2021-Q2','2021-Q3','2021-Q4',
      '2022-Q1','2022-Q2','2022-Q3','2022-Q4','2023-Q1','2023-Q2','2023-Q3','2023-Q4',
      '2024-Q1','2024-Q2','2024-Q3','2024-Q4','2025-Q1','2025-Q2','2025-Q3','2025-Q4',
      '2026-Q1','2026-05'
    ],
    "close": [null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, 14.19, 11.13, 13.16, 14.86, 14.68, 12.67, 12.89, 16.16, 16.05, 14.52, 18.88, 17.7, 19.87, 22.03, 21.92, 28.05, 27.89, 29.23, 29.42, 26.53, 27.74, 27.0, 31.92, 38.9, 38.15, 35.18, 40.2, 39.62, 42.39, 46.48, 48.69, 52.67, 51.86, 56.46, 60.35, 52.25, 58.84, 54.14, 61.06, 66.97, 58.1, 70.9, 73.28, 87.63, 103.13, 122.09, 133.68, 144.85, 139.07, 108.96, 95.65, 88.23, 103.73, 119.7, 130.86, 139.69, 150.93, 182.15, 165.85, 189.3, 154.64, 176.23, 243.1, 313.0, 287.56, 380.34],
    "sp500": [null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, 1169.43, 1030.71, 1141.2, 1257.64, 1325.83, 1320.64, 1131.42, 1257.6, 1408.47, 1362.16, 1440.67, 1426.19, 1569.19, 1606.28, 1681.55, 1848.36, 1872.34, 1960.23, 1972.29, 2058.9, 2067.89, 2063.11, 1920.03, 2043.94, 2059.74, 2098.86, 2168.27, 2238.83, 2362.72, 2423.41, 2519.36, 2673.61, 2640.87, 2718.37, 2913.98, 2506.85, 2834.4, 2941.76, 2976.74, 3230.78, 2584.59, 3100.29, 3363.0, 3756.07, 3972.89, 4297.5, 4307.54, 4766.18, 4530.41, 3785.38, 3585.62, 3839.5, 4109.31, 4450.38, 4288.05, 4769.83, 5254.35, 5460.48, 5762.48, 5881.63, 5611.85, 6204.95, 6688.46, 6845.5, 6528.52, 7580.06]
  },
  stock_price_weekly: {
    labels: ["2015-05-25", "2015-06-01", "2015-06-08", "2015-06-15", "2015-06-22", "2015-06-29", "2015-07-06", "2015-07-13", "2015-07-20", "2015-07-27", "2015-08-03", "2015-08-10", "2015-08-17", "2015-08-24", "2015-08-31", "2015-09-07", "2015-09-14", "2015-09-21", "2015-09-28", "2015-10-05", "2015-10-12", "2015-10-19", "2015-10-26", "2015-11-02", "2015-11-09", "2015-11-16", "2015-11-23", "2015-11-30", "2015-12-07", "2015-12-14", "2015-12-21", "2015-12-28", "2016-01-04", "2016-01-11", "2016-01-18", "2016-01-25", "2016-02-01", "2016-02-08", "2016-02-15", "2016-02-22", "2016-02-29", "2016-03-07", "2016-03-14", "2016-03-21", "2016-03-28", "2016-04-04", "2016-04-11", "2016-04-18", "2016-04-25", "2016-05-02", "2016-05-09", "2016-05-16", "2016-05-23", "2016-05-30", "2016-06-06", "2016-06-13", "2016-06-20", "2016-06-27", "2016-07-04", "2016-07-11", "2016-07-18", "2016-07-25", "2016-08-01", "2016-08-08", "2016-08-15", "2016-08-22", "2016-08-29", "2016-09-05", "2016-09-12", "2016-09-19", "2016-09-26", "2016-10-03", "2016-10-10", "2016-10-17", "2016-10-24", "2016-10-31", "2016-11-07", "2016-11-14", "2016-11-21", "2016-11-28", "2016-12-05", "2016-12-12", "2016-12-19", "2016-12-26", "2017-01-02", "2017-01-09", "2017-01-16", "2017-01-23", "2017-01-30", "2017-02-06", "2017-02-13", "2017-02-20", "2017-02-27", "2017-03-06", "2017-03-13", "2017-03-20", "2017-03-27", "2017-04-03", "2017-04-10", "2017-04-17", "2017-04-24", "2017-05-01", "2017-05-08", "2017-05-15", "2017-05-22", "2017-05-29", "2017-06-05", "2017-06-12", "2017-06-19", "2017-06-26", "2017-07-03", "2017-07-10", "2017-07-17", "2017-07-24", "2017-07-31", "2017-08-07", "2017-08-14", "2017-08-21", "2017-08-28", "2017-09-04", "2017-09-11", "2017-09-18", "2017-09-25", "2017-10-02", "2017-10-09", "2017-10-16", "2017-10-23", "2017-10-30", "2017-11-06", "2017-11-13", "2017-11-20", "2017-11-27", "2017-12-04", "2017-12-11", "2017-12-18", "2017-12-25", "2018-01-01", "2018-01-08", "2018-01-15", "2018-01-22", "2018-01-29", "2018-02-05", "2018-02-12", "2018-02-19", "2018-02-26", "2018-03-05", "2018-03-12", "2018-03-19", "2018-03-26", "2018-04-02", "2018-04-09", "2018-04-16", "2018-04-23", "2018-04-30", "2018-05-07", "2018-05-14", "2018-05-21", "2018-05-28", "2018-06-04", "2018-06-11", "2018-06-18", "2018-06-25", "2018-07-02", "2018-07-09", "2018-07-16", "2018-07-23", "2018-07-30", "2018-08-06", "2018-08-13", "2018-08-20", "2018-08-27", "2018-09-03", "2018-09-10", "2018-09-17", "2018-09-24", "2018-10-01", "2018-10-08", "2018-10-15", "2018-10-22", "2018-10-29", "2018-11-05", "2018-11-12", "2018-11-19", "2018-11-26", "2018-12-03", "2018-12-10", "2018-12-17", "2018-12-24", "2018-12-31", "2019-01-07", "2019-01-14", "2019-01-21", "2019-01-28", "2019-02-04", "2019-02-11", "2019-02-18", "2019-02-25", "2019-03-04", "2019-03-11", "2019-03-18", "2019-03-25", "2019-04-01", "2019-04-08", "2019-04-15", "2019-04-22", "2019-04-29", "2019-05-06", "2019-05-13", "2019-05-20", "2019-05-27", "2019-06-03", "2019-06-10", "2019-06-17", "2019-06-24", "2019-07-01", "2019-07-08", "2019-07-15", "2019-07-22", "2019-07-29", "2019-08-05", "2019-08-12", "2019-08-19", "2019-08-26", "2019-09-02", "2019-09-09", "2019-09-16", "2019-09-23", "2019-09-30", "2019-10-07", "2019-10-14", "2019-10-21", "2019-10-28", "2019-11-04", "2019-11-11", "2019-11-18", "2019-11-25", "2019-12-02", "2019-12-09", "2019-12-16", "2019-12-23", "2019-12-30", "2020-01-06", "2020-01-13", "2020-01-20", "2020-01-27", "2020-02-03", "2020-02-10", "2020-02-17", "2020-02-24", "2020-03-02", "2020-03-09", "2020-03-16", "2020-03-23", "2020-03-30", "2020-04-06", "2020-04-13", "2020-04-20", "2020-04-27", "2020-05-04", "2020-05-11", "2020-05-18", "2020-05-25", "2020-06-01", "2020-06-08", "2020-06-15", "2020-06-22", "2020-06-29", "2020-07-06", "2020-07-13", "2020-07-20", "2020-07-27", "2020-08-03", "2020-08-10", "2020-08-17", "2020-08-24", "2020-08-31", "2020-09-07", "2020-09-14", "2020-09-21", "2020-09-28", "2020-10-05", "2020-10-12", "2020-10-19", "2020-10-26", "2020-11-02", "2020-11-09", "2020-11-16", "2020-11-23", "2020-11-30", "2020-12-07", "2020-12-14", "2020-12-21", "2020-12-28", "2021-01-04", "2021-01-11", "2021-01-18", "2021-01-25", "2021-02-01", "2021-02-08", "2021-02-15", "2021-02-22", "2021-03-01", "2021-03-08", "2021-03-15", "2021-03-22", "2021-03-29", "2021-04-05", "2021-04-12", "2021-04-19", "2021-04-26", "2021-05-03", "2021-05-10", "2021-05-17", "2021-05-24", "2021-05-31", "2021-06-07", "2021-06-14", "2021-06-21", "2021-06-28", "2021-07-05", "2021-07-12", "2021-07-19", "2021-07-26", "2021-08-02", "2021-08-09", "2021-08-16", "2021-08-23", "2021-08-30", "2021-09-06", "2021-09-13", "2021-09-20", "2021-09-27", "2021-10-04", "2021-10-11", "2021-10-18", "2021-10-25", "2021-11-01", "2021-11-08", "2021-11-15", "2021-11-22", "2021-11-29", "2021-12-06", "2021-12-13", "2021-12-20", "2021-12-27", "2022-01-03", "2022-01-10", "2022-01-17", "2022-01-24", "2022-01-31", "2022-02-07", "2022-02-14", "2022-02-21", "2022-02-28", "2022-03-07", "2022-03-14", "2022-03-21", "2022-03-28", "2022-04-04", "2022-04-11", "2022-04-18", "2022-04-25", "2022-05-02", "2022-05-09", "2022-05-16", "2022-05-23", "2022-05-30", "2022-06-06", "2022-06-13", "2022-06-20", "2022-06-27", "2022-07-04", "2022-07-11", "2022-07-18", "2022-07-25", "2022-08-01", "2022-08-08", "2022-08-15", "2022-08-22", "2022-08-29", "2022-09-05", "2022-09-12", "2022-09-19", "2022-09-26", "2022-10-03", "2022-10-10", "2022-10-17", "2022-10-24", "2022-10-31", "2022-11-07", "2022-11-14", "2022-11-21", "2022-11-28", "2022-12-05", "2022-12-12", "2022-12-19", "2022-12-26", "2023-01-02", "2023-01-09", "2023-01-16", "2023-01-23", "2023-01-30", "2023-02-06", "2023-02-13", "2023-02-20", "2023-02-27", "2023-03-06", "2023-03-13", "2023-03-20", "2023-03-27", "2023-04-03", "2023-04-10", "2023-04-17", "2023-04-24", "2023-05-01", "2023-05-08", "2023-05-15", "2023-05-22", "2023-05-29", "2023-06-05", "2023-06-12", "2023-06-19", "2023-06-26", "2023-07-03", "2023-07-10", "2023-07-17", "2023-07-24", "2023-07-31", "2023-08-07", "2023-08-14", "2023-08-21", "2023-08-28", "2023-09-04", "2023-09-11", "2023-09-18", "2023-09-25", "2023-10-02", "2023-10-09", "2023-10-16", "2023-10-23", "2023-10-30", "2023-11-06", "2023-11-13", "2023-11-20", "2023-11-27", "2023-12-04", "2023-12-11", "2023-12-18", "2023-12-25", "2024-01-01", "2024-01-08", "2024-01-15", "2024-01-22", "2024-01-29", "2024-02-05", "2024-02-12", "2024-02-19", "2024-02-26", "2024-03-04", "2024-03-11", "2024-03-18", "2024-03-25", "2024-04-01", "2024-04-08", "2024-04-15", "2024-04-22", "2024-04-29", "2024-05-06", "2024-05-13", "2024-05-20", "2024-05-27", "2024-06-03", "2024-06-10", "2024-06-17", "2024-06-24", "2024-07-01", "2024-07-08", "2024-07-15", "2024-07-22", "2024-07-29", "2024-08-05", "2024-08-12", "2024-08-19", "2024-08-26", "2024-09-02", "2024-09-09", "2024-09-16", "2024-09-23", "2024-09-30", "2024-10-07", "2024-10-14", "2024-10-21", "2024-10-28", "2024-11-04", "2024-11-11", "2024-11-18", "2024-11-25", "2024-12-02", "2024-12-09", "2024-12-16", "2024-12-23", "2024-12-30", "2025-01-06", "2025-01-13", "2025-01-20", "2025-01-27", "2025-02-03", "2025-02-10", "2025-02-17", "2025-02-24", "2025-03-03", "2025-03-10", "2025-03-17", "2025-03-24", "2025-03-31", "2025-04-07", "2025-04-14", "2025-04-21", "2025-04-28", "2025-05-05", "2025-05-12", "2025-05-19", "2025-05-26", "2025-06-02", "2025-06-09", "2025-06-16", "2025-06-23", "2025-06-30", "2025-07-07", "2025-07-14", "2025-07-21", "2025-07-28", "2025-08-04", "2025-08-11", "2025-08-18", "2025-08-25", "2025-09-01", "2025-09-08", "2025-09-15", "2025-09-22", "2025-09-29", "2025-10-06", "2025-10-13", "2025-10-20", "2025-10-27", "2025-11-03", "2025-11-10", "2025-11-17", "2025-11-24", "2025-12-01", "2025-12-08", "2025-12-15", "2025-12-22", "2025-12-29", "2026-01-05", "2026-01-12", "2026-01-19", "2026-01-26", "2026-02-02", "2026-02-09", "2026-02-16", "2026-02-23", "2026-03-02", "2026-03-09", "2026-03-16", "2026-03-23", "2026-03-30", "2026-04-06", "2026-04-13", "2026-04-20", "2026-04-27", "2026-05-04", "2026-05-11", "2026-05-18", "2026-05-21", "2026-05-24", "2026-05-27", "2026-05-30", "2026-06-02", "2026-06-05", "2026-06-08", "2026-06-11", "2026-06-14", "2026-06-17", "2026-06-20", "2026-06-23", "2026-06-26", "2026-06-29", "2026-07-02", "2026-07-05", "2026-07-08"],
    "close": [27.73, 27.46, 27.17, 27.15, 27.98, 27.06, 27.28, 28.59, 34.64, 32.91, 33.24, 33.16, 34.71, 30.91, 32.39, 31.45, 32.62, 33.35, 31.21, 33.58, 33.82, 35.0, 36.56, 37.39, 37.74, 37.52, 38.83, 38.14, 38.65, 38.13, 38.04, 39.11, 37.97, 36.65, 35.52, 36.68, 38.54, 35.21, 35.34, 36.45, 35.86, 35.64, 37.51, 38.11, 37.66, 38.26, 37.88, 39.38, 37.11, 35.72, 36.46, 36.51, 35.86, 37.38, 36.5, 36.59, 35.31, 34.06, 35.51, 36.36, 37.66, 37.88, 40.05, 40.26, 40.3, 39.85, 39.79, 39.84, 39.94, 39.77, 40.13, 40.02, 40.71, 40.34, 41.79, 40.49, 40.1, 37.66, 39.24, 39.29, 38.91, 40.4, 40.62, 40.39, 39.62, 41.36, 41.55, 42.22, 41.19, 41.08, 41.95, 42.33, 42.48, 42.36, 43.23, 43.4, 41.93, 42.84, 42.08, 42.76, 43.95, 46.64, 47.93, 47.96, 48.2, 49.66, 50.19, 48.09, 48.76, 48.6, 45.97, 47.55, 48.8, 49.92, 47.28, 47.29, 46.95, 46.04, 46.41, 47.6, 47.16, 46.49, 46.71, 48.37, 49.62, 50.47, 49.28, 51.66, 52.13, 52.06, 51.73, 53.6, 50.59, 52.6, 54.25, 53.44, 52.67, 55.71, 56.53, 58.21, 59.32, 53.12, 52.73, 54.78, 57.19, 54.74, 58.3, 55.0, 52.7, 50.63, 51.0, 52.31, 53.69, 50.93, 52.97, 55.33, 54.2, 54.2, 57.65, 57.04, 59.18, 56.96, 57.11, 58.36, 59.83, 60.55, 61.5, 61.88, 62.43, 61.1, 62.81, 61.59, 58.75, 57.99, 58.98, 60.43, 57.8, 55.12, 55.57, 51.74, 52.79, 52.47, 51.37, 52.8, 55.82, 52.66, 51.28, 49.23, 52.25, 53.8, 52.58, 55.37, 53.99, 57.07, 55.11, 55.98, 55.87, 57.67, 58.96, 59.43, 59.87, 59.95, 60.41, 61.33, 62.69, 64.81, 59.67, 56.83, 57.23, 56.93, 51.94, 54.14, 54.69, 55.83, 55.0, 55.84, 57.53, 56.96, 62.09, 57.74, 58.72, 60.02, 58.56, 59.53, 60.26, 61.58, 61.73, 61.06, 60.41, 60.89, 62.21, 64.45, 64.48, 64.91, 65.99, 65.28, 64.44, 67.15, 68.04, 67.53, 66.99, 69.89, 72.0, 73.98, 71.59, 74.13, 75.43, 75.94, 70.99, 69.32, 60.79, 53.65, 52.71, 57.32, 59.16, 60.52, 63.06, 63.54, 66.14, 70.18, 69.26, 70.66, 71.74, 72.4, 71.04, 72.53, 69.86, 74.98, 75.61, 78.19, 76.47, 74.14, 74.84, 75.81, 79.26, 81.48, 79.06, 75.44, 71.51, 72.93, 74.14, 78.23, 76.5, 79.21, 81.22, 88.07, 88.7, 86.38, 87.72, 90.85, 87.61, 86.73, 88.7, 86.31, 87.81, 86.38, 94.71, 94.65, 104.23, 104.75, 102.71, 103.48, 100.38, 102.72, 101.53, 102.29, 110.95, 112.23, 114.49, 115.5, 117.15, 114.59, 114.45, 118.05, 117.84, 120.11, 122.45, 121.81, 122.54, 125.26, 126.98, 124.58, 134.04, 134.85, 136.91, 138.31, 140.04, 144.59, 143.74, 142.33, 138.72, 141.07, 133.66, 138.91, 142.78, 137.45, 143.5, 149.03, 148.45, 146.3, 145.53, 143.15, 145.83, 141.61, 147.91, 144.99, 138.67, 139.48, 130.8, 135.3, 139.2, 135.53, 130.4, 135.06, 126.38, 125.95, 136.1, 141.46, 142.97, 128.82, 127.68, 123.07, 116.58, 112.51, 114.44, 111.49, 112.32, 116.82, 106.39, 107.14, 115.83, 108.74, 115.68, 109.03, 107.51, 114.86, 117.3, 122.08, 114.24, 109.42, 107.85, 110.86, 103.07, 98.17, 98.64, 97.86, 99.97, 102.52, 94.51, 88.49, 95.7, 95.6, 96.05, 99.48, 93.31, 88.44, 89.23, 88.23, 88.02, 92.12, 99.79, 96.94, 102.9, 94.61, 94.35, 89.87, 95.13, 91.11, 101.22, 102.46, 104.36, 106.44, 105.97, 105.97, 107.2, 107.77, 116.51, 125.05, 124.61, 126.01, 123.64, 123.53, 118.34, 119.9, 116.45, 124.65, 121.53, 132.72, 131.53, 131.33, 128.37, 131.01, 135.66, 136.92, 138.21, 131.11, 134.17, 138.42, 139.1, 136.5, 124.46, 130.25, 132.09, 136.25, 136.41, 129.27, 133.29, 135.8, 141.49, 139.69, 138.84, 142.65, 145.99, 153.51, 143.68, 147.53, 140.52, 137.57, 133.35, 137.67, 147.68, 150.07, 155.49, 154.85, 154.86, 156.28, 166.15, 168.1, 169.14, 176.92, 174.99, 173.17, 175.01, 177.24, 179.22, 182.99, 189.03, 186.53, 181.67, 169.53, 159.25, 162.29, 166.67, 166.16, 163.38, 148.71, 158.06, 161.85, 165.85, 162.98, 164.96, 164.07, 166.72, 169.24, 180.35, 175.3, 167.65, 171.49, 175.37, 196.66, 194.63, 191.24, 196.87, 191.01, 196.0, 191.81, 201.23, 186.47, 185.23, 179.25, 167.01, 165.87, 164.29, 167.68, 154.64, 146.75, 159.07, 147.67, 160.61, 164.21, 158.46, 166.54, 168.47, 169.03, 176.09, 176.77, 165.19, 176.23, 176.79, 181.56, 190.1, 192.58, 195.04, 201.0, 203.5, 208.49, 212.91, 234.04, 251.61, 252.53, 244.05, 250.43, 244.15, 256.55, 269.27, 283.72, 290.1, 285.02, 318.58, 314.89, 313.72, 308.22, 309.78, 313.56, 316.54, 331.86, 330.0, 333.26, 343.69, 324.32, 305.72, 311.49, 306.52, 306.36, 305.56, 302.06, 273.5, 299.99, 321.31, 337.42, 350.34, 383.25, 388.64, 396.94, 387.66, 382.97, 388.83, 380.34, 361.85, 368.53, 363.31, 357.77, 359.68, 363.79, 368.03, 346.13, 337.39, 353.65, 359.91, 359.91, 361.92],
    "sp500": [2126.06, 2111.73, 2079.28, 2084.43, 2122.85, 2057.64, 2068.76, 2099.6, 2128.28, 2067.64, 2098.04, 2104.18, 2102.44, 1893.21, 1972.18, 1921.22, 1953.03, 1966.97, 1881.77, 1987.05, 2017.46, 2033.66, 2071.18, 2104.05, 2078.58, 2053.19, 2086.59, 2080.41, 2077.07, 2021.94, 2021.15, 2056.5, 2012.66, 1923.67, 1880.33, 1877.08, 1939.38, 1853.44, 1864.78, 1945.5, 1932.23, 2001.76, 2019.64, 2051.6, 2037.05, 2066.13, 2041.99, 2094.34, 2087.79, 2081.43, 2058.69, 2066.66, 2048.04, 2099.06, 2109.41, 2079.06, 2083.25, 2000.54, 2102.95, 2137.16, 2166.89, 2168.48, 2170.84, 2180.89, 2190.15, 2182.64, 2180.38, 2179.98, 2159.04, 2139.12, 2146.1, 2161.2, 2163.66, 2126.5, 2151.33, 2126.15, 2131.52, 2164.2, 2198.18, 2201.72, 2204.71, 2256.96, 2262.53, 2263.79, 2238.83, 2268.9, 2274.64, 2265.2, 2280.9, 2292.56, 2328.25, 2351.16, 2369.75, 2375.31, 2373.47, 2373.47, 2341.59, 2358.84, 2357.16, 2349.01, 2374.15, 2388.33, 2399.38, 2402.32, 2394.02, 2415.82, 2436.1, 2429.39, 2453.46, 2439.07, 2429.01, 2427.43, 2459.14, 2469.91, 2470.3, 2480.91, 2465.84, 2428.37, 2444.24, 2476.55, 2488.11, 2503.87, 2496.66, 2529.12, 2544.73, 2557.64, 2564.98, 2572.83, 2591.13, 2584.84, 2582.14, 2601.42, 2639.44, 2659.99, 2690.16, 2683.34, 2673.61, 2747.71, 2786.24, 2832.97, 2853.53, 2648.94, 2656.0, 2732.22, 2779.6, 2720.94, 2783.02, 2712.92, 2658.55, 2581.88, 2613.16, 2677.84, 2670.29, 2648.05, 2672.63, 2730.13, 2733.01, 2721.33, 2746.87, 2782.0, 2773.75, 2717.07, 2726.71, 2784.17, 2798.43, 2806.98, 2802.6, 2850.4, 2821.93, 2857.05, 2896.74, 2901.52, 2877.13, 2888.8, 2919.37, 2924.59, 2884.43, 2750.79, 2755.88, 2641.25, 2738.31, 2726.22, 2690.73, 2673.45, 2790.37, 2637.72, 2545.94, 2351.1, 2506.85, 2549.69, 2582.61, 2670.71, 2643.85, 2724.87, 2709.8, 2775.6, 2796.11, 2792.81, 2783.3, 2832.94, 2798.36, 2867.19, 2895.77, 2905.58, 2907.97, 2943.03, 2932.47, 2811.87, 2840.23, 2826.06, 2744.45, 2886.73, 2889.67, 2945.35, 2964.33, 2975.95, 3014.3, 2985.03, 3020.97, 2844.74, 2882.7, 2923.65, 2878.38, 2926.46, 2978.43, 2997.96, 2991.78, 2976.74, 2938.79, 2966.15, 3006.72, 3039.42, 3078.27, 3087.01, 3122.03, 3133.64, 3113.87, 3135.96, 3191.45, 3224.01, 3221.29, 3246.28, 3288.13, 3329.62, 3243.63, 3248.92, 3352.09, 3380.16, 3225.89, 3090.23, 2746.56, 2386.13, 2237.4, 2626.65, 2663.68, 2761.63, 2823.16, 2878.48, 2842.74, 2930.19, 2953.91, 2955.45, 3055.73, 3232.39, 3066.59, 3117.86, 3053.24, 3179.72, 3155.22, 3251.84, 3239.41, 3294.61, 3360.47, 3381.99, 3431.28, 3500.31, 3426.96, 3383.54, 3281.06, 3351.6, 3408.6, 3534.22, 3426.92, 3400.97, 3310.24, 3550.5, 3626.91, 3577.59, 3621.63, 3691.96, 3647.49, 3694.92, 3735.36, 3700.65, 3799.61, 3768.25, 3855.36, 3773.86, 3915.59, 3934.83, 3876.5, 3901.82, 3821.35, 3968.94, 3940.59, 3971.09, 4077.91, 4127.99, 4163.26, 4187.62, 4192.66, 4188.43, 4163.29, 4197.05, 4204.11, 4226.52, 4255.15, 4224.79, 4290.61, 4352.34, 4384.63, 4258.49, 4422.3, 4387.16, 4432.35, 4479.71, 4479.53, 4528.79, 4535.43, 4468.73, 4357.73, 4443.11, 4300.46, 4361.19, 4486.46, 4566.48, 4613.67, 4701.7, 4682.8, 4682.94, 4655.27, 4591.67, 4668.97, 4568.02, 4791.19, 4796.56, 4670.29, 4662.85, 4410.13, 4515.55, 4483.87, 4401.67, 4348.87, 4373.94, 4201.09, 4173.11, 4461.18, 4575.52, 4582.64, 4412.53, 4391.69, 4296.12, 4155.38, 3991.24, 4008.01, 3973.75, 4158.24, 4121.43, 3749.63, 3674.84, 3900.11, 3825.33, 3854.43, 3830.85, 3966.84, 4118.63, 4140.06, 4297.14, 4137.99, 4030.61, 3924.26, 4110.41, 3899.89, 3655.04, 3678.43, 3612.39, 3677.95, 3797.34, 3871.98, 3806.8, 3957.25, 3949.94, 3963.94, 3998.84, 3990.56, 3817.66, 3844.82, 3839.5, 3892.09, 3999.09, 4019.81, 4017.77, 4111.08, 4137.29, 4079.09, 3982.24, 4048.42, 3855.76, 3951.57, 3977.53, 4124.51, 4109.11, 4151.32, 4137.04, 4167.87, 4138.12, 4136.28, 4192.63, 4205.45, 4273.79, 4338.93, 4409.59, 4328.82, 4455.59, 4409.53, 4522.79, 4554.64, 4588.96, 4518.44, 4489.72, 4399.77, 4433.31, 4515.77, 4487.46, 4453.53, 4337.44, 4288.39, 4335.66, 4373.63, 4217.04, 4166.82, 4365.98, 4411.55, 4547.38, 4550.43, 4569.78, 4622.44, 4740.56, 4754.63, 4769.83, 4763.54, 4783.83, 4850.43, 4927.93, 4942.81, 5021.84, 5005.57, 5069.53, 5130.95, 5117.94, 5149.42, 5218.19, 5243.77, 5202.39, 5061.82, 5010.6, 5116.17, 5180.74, 5221.42, 5308.13, 5304.72, 5283.4, 5360.79, 5473.23, 5447.87, 5475.09, 5572.85, 5631.22, 5564.41, 5463.54, 5186.33, 5344.39, 5608.25, 5616.84, 5648.4, 5471.05, 5633.09, 5718.57, 5762.48, 5695.94, 5859.85, 5853.98, 5823.52, 5712.69, 6001.35, 5893.62, 5987.37, 6047.15, 6052.85, 6074.08, 5974.07, 5906.94, 5975.38, 5836.22, 5996.66, 6012.28, 5994.57, 6066.44, 6114.63, 5983.25, 5849.72, 5614.56, 5675.12, 5767.57, 5611.85, 5062.25, 5405.97, 5158.2, 5528.75, 5650.38, 5844.19, 5963.6, 5802.82, 5935.94, 6005.88, 6033.11, 6025.17, 6204.95, 6229.98, 6268.56, 6305.6, 6389.77, 6329.94, 6373.45, 6449.15, 6439.32, 6460.26, 6495.15, 6615.28, 6693.75, 6661.21, 6740.28, 6654.72, 6735.13, 6875.16, 6851.97, 6832.43, 6672.41, 6705.12, 6812.63, 6846.51, 6816.51, 6878.49, 6905.74, 6902.05, 6977.27, 6940.01, 6950.23, 6976.44, 6964.82, 6836.17, 6837.75, 6881.62, 6795.99, 6699.38, 6581.0, 6343.72, 6611.83, 6886.24, 7109.14, 7173.91, 7200.75, 7412.84, 7403.05, 7445.72, 7473.47, 7520.36, 7580.06, 7609.78, 7383.74, 7405.73, 7394.3, 7431.46, 7420.1, 7500.58, 7365.46, 7354.02, 7440.43, 7483.24, 7483.24, 7482.71]
  },

  // ─── STOCK ERAS (linking major moves × company events) ───
  stock_eras: [
    {start:'2004-Q3', end:'2007-Q4', label:'IPO + AdWords explosion', color:'#27AE60',
     desc:'AdWords becomes the best advertising model in history; revenue 4x in 3 years. Stock up ~4.4x from IPO ($2.50→$11.50). Market still underestimating the moat.'},
    {start:'2008-Q1', end:'2009-Q1', label:'GFC drawdown', color:'#E74C3C',
     desc:'Global financial crisis; worldwide ad spend falls ~10%. Stock down 56% in 2008 ($11.49→$5.10). Technical recovery in early 2009.'},
    {start:'2009-Q2', end:'2013-Q2', label:'Mobile transition + lateral', color:'#F39C12',
     desc:'Android scaling (1B users in 2013), but market worried about the mobile transition and lower CPCs. Stock moves sideways for 4 years in the $6-10 range.'},
    {start:'2013-Q3', end:'2015-Q3', label:'Mobile wins + AI emerges', color:'#3498DB',
     desc:'Market understands that mobile did not eat CPCs and that monetization scaled. DeepMind acquisition ($500M, 2014). Stock 2x ($10→$15).'},
    {start:'2015-Q4', end:'2017-Q4', label:'Alphabet + Pichai era', color:'#27AE60',
     desc:'Alphabet restructuring (Oct 2015) + Pichai as CEO bring discipline. Cloud build-out begins. Other Bets segregated with separate disclosure. Stock +36% in 2017.'},
    {start:'2018-Q1', end:'2019-Q2', label:'Regulatory weighs', color:'#E74C3C',
     desc:'EU Android fine (€4.3B, 2018) + GDPR + early antitrust scrutiny. 2018 closed flat. 2019 started lighter with Cloud accelerating.'},
    {start:'2019-Q3', end:'2021-Q4', label:'COVID + Cloud boom', color:'#27AE60',
     desc:'COVID accelerates digital ads (after initial 2Q20 drop) + Cloud demand explodes. Stock triples from $33 (2019) → $72 (2021). Cyclical peak before correction.'},
    {start:'2022-Q1', end:'2023-Q1', label:'Macro crash + ChatGPT shock', color:'#E74C3C',
     desc:'2022 tech recession + macro correction (-39% on the year: $72→$44). Dec 2022 ChatGPT launched; initial Bard in Feb 2023 fails in public demo. Stock falls another 9%.'},
    {start:'2023-Q2', end:'2024-Q2', label:'Year of Efficiency + recovery', color:'#F39C12',
     desc:'12k layoffs announced Jan 2023. OpEx contracted. Gemini 1.5 (Feb 2024) brings competitive parity with GPT-4. Cloud re-accelerates. Stock +60% in 18 months ($44→$92).'},
    {start:'2024-Q3', end:'2026-Q2', label:'Massive AI re-rating', color:'#1E3A5F',
     desc:'Cloud +63% YoY in 1Q26, AI Overviews validated (Search resilient, paid clicks +13%), backlog $462B (~2x QoQ). Stock quadruples in 18 months: $92 → $388 (+320% in 18 months).'}
  ]
,

  // ─── TOP 5 SHAREHOLDERS (% economic; Class B founders carry disproportionate voting power) ─
  shareholders_top5: [
    {name:'Vanguard Group',  pct:9.2, voting_pct:4.5, type:'institutional', notes:'Index funds (VOO, VTI, VEA)'},
    {name:'BlackRock',       pct:6.8, voting_pct:3.4, type:'institutional', notes:'iShares ETFs + discretionary'},
    {name:'Larry Page',      pct:6.0, voting_pct:26.0,type:'founder',       notes:'Co-founder; Class B super-voting (10x)'},
    {name:'Sergey Brin',     pct:5.5, voting_pct:24.5,type:'founder',       notes:'Co-founder; Class B super-voting (10x)'},
    {name:'State Street',    pct:4.1, voting_pct:2.0, type:'institutional', notes:'SPDR ETFs (SPY); custodian also'}
  ],
  shareholders_other_pct: 68.4,  // rest (smaller institutionals + retail + other insiders)

  // ─── P&L MULTI-YEAR ($B and % of revenue) — slide-style breakdown ─────
  // Selected years: 2015 / 2020 / 2025 / 2026E to show evolution
  pl_breakdown: {"years":["2015","2020","2025","2026E"],"items":[{"label":"Net Revenue","values":[75,182.5,403.3,470],"isHeader":true,"desc":"Total Alphabet revenue - mostly Google advertising (Search, YouTube, Network), plus Google Cloud and subscriptions/devices."},{"label":"  Cost of Revenue","values":[-28.2,-84.7,-160.9,-188],"desc":"Content acquisition, data-center and traffic-serving costs, hardware COGS and other delivery costs."},{"label":"  TAC","values":[-14.3,-27,-56.1,-65],"desc":"Traffic Acquisition Costs - payments to partners (e.g. Apple) and Network members for sending search traffic and ads."},{"label":"Gross Profit","values":[32.5,70.8,186.3,217],"isHeader":true,"desc":"Revenue after cost of revenue; the economics of the ad + cloud engine before operating expenses."},{"label":"  R&D","values":[-11.3,-27.6,-59.3,-69],"desc":"Engineering across Search, AI/DeepMind, Android, Cloud and Other Bets - the innovation budget."},{"label":"  S&M","values":[-7.2,-14.8,-26.2,-30.5],"desc":"Advertising, promotion and the sales force (notably for Cloud)."},{"label":"  G&A","values":[-3.5,-7.1,-12.1,-14],"desc":"Corporate overhead - finance, legal, HR, facilities."},{"label":"  Other (fines, etc)","values":[0,-2.6,-1,-1],"desc":"One-off items such as EU antitrust fines and legal settlements."},{"label":"EBIT (Op. Income)","values":[19.4,41.2,141.1,170],"isHeader":true,"desc":"Operating profit after all opex; dominated by the high-margin advertising business."},{"label":"  Other income","values":[0.4,6.9,12,10],"desc":"Net interest and gains/losses on the large securities and equity-investment portfolio."},{"label":"  Taxes","values":[-3.3,-7.8,-24.1,-31.5],"desc":"Corporate income-tax provision."},{"label":"Adj. Net Income","values":[16.3,38.5,110.1,148.5],"isHeader":true,"desc":"Bottom-line profit, adjusted for unrealized equity-investment swings."},{"label":"Adj. EPS ($)","values":[0.97,2.5,9.08,12.25],"format":"pure","desc":"Adjusted diluted earnings per share."}],"detail_year":"2025","source":"SEC EDGAR - Alphabet 10-K (FY2025, year ended Dec 31)"},

  // ─── INVESTED CAPITAL MULTI-YEAR ($B) — where the capital sits ─────────
  capital_invested: {
    years: ['2015','2020','2025'],
    items: [
      {label:'PP&E (net)',           values:[29.0, 84.7, 195.0], color:'#1E3A5F', notes:'Data centers, server equipment, real estate'},
      {label:'Goodwill',             values:[15.9, 21.2,  31.0], color:'#3498DB', notes:'Accumulated M&A (DoubleClick, YouTube, Nest, Looker, Mandiant)'},
      {label:'Intangibles (net)',    values:[ 3.8,  1.4,   3.5], color:'#27AE60', notes:'Patents, trademarks, customer relationships'},
      {label:'Working Capital',      values:[ 6.5,  3.9,  18.0], color:'#F39C12', notes:'Receivables + inventory - payables - deferred rev'},
      {label:'Cash + Investments',   values:[73.1,136.7,115.0], color:'#8E44AD', notes:'Cash, marketable securities, equity investments'},
      {label:'Other',                values:[ 2.5,  8.0,  20.0], color:'#9CA3AF', notes:'Deferred tax, other assets'}
    ],
    // Total invested capital (sum)
    totals: [130.8, 255.9, 382.5],
    // Total assets (proxy for entire balance sheet)
    total_assets: [147.5, 319.6, 470.0]
  },

  // ─── CASH SOURCES AND USES — 10 years (2016–2025) ─────────────────────
  // Methodology:
  //   Maintenance FCF      = Adjusted Net Income (one-time items normalized)
  //   Organic growth capex = -(Capex − D&A)   [negative = cash deployed]
  //   Organic growth WC    = -ΔWorking Capital [negative = cash deployed when WC grew]
  //   SBC expense          = Non-cash expense added back to NI (positive)
  //   Others               = Residual to reconcile sources with uses (FX, equity gains, deferred tax, leases)
  //                          Computed as: (FCF + |Acquisitions|) − Sources_known
  //   FCF before acq       = Sum of all sources above
  //   Acquisitions         = Cash paid for acquisitions (signed negative)
  //   FCF                  = FCF_before_acq + Acquisitions = Sum of uses (cash conservation)
  //   Uses: SBC net payments + Buybacks + Dividends + Decline in net debt
  //   Decline in net debt  = ΔNet cash (positive = cash pile grew; negative = debt grew)
  // Sources: Alphabet 10-K filings 2016-2025 (SEC EDGAR) + balance sheet derivation (WC).
  cash_sources_uses: {
    years: [2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025],
    // SOURCES side
    maintenance_fcf:      [19478, 21662, 28000, 32500, 38500, 72000, 58000, 72000, 91500, 110100],
    organic_growth_capex: [-4068, -6269,-16104,-11767, -8584,-12199,-15557,-20305,-37256,-70311],
    organic_growth_wc:    [-1640, -3000,   120, -2000, -2940, -3410, -1020, -3040,  3510,  2000],
    sbc_expense:          [ 6703,  7679,  9353, 10794, 12991, 15376, 19362, 22460, 22785, 24953],
    others:               [  710,  4827,  1390,  6749, 14640, -5713,-11120, -2179,-11033,-10725],
    fcf_before_acq:       [21183, 24899, 22759, 36276, 54607, 66054, 49665, 68936, 69506, 56017],
    acquisitions:         [ -986,  -287, -1491, -2515,  -738, -2618, -6969,  -495, -2931, -1592],
    fcf:                  [20197, 24612, 21268, 33761, 53869, 63436, 42696, 68441, 66575, 54425],
    // USES side (shareholders + debtholders) — positive = cash deployed
    sbc_net_payments:     [ 3304,  4166,  4993,  4765,  5720, 10162,  9300,  9837, 12190, 14167],
    buybacks:             [ 3693,  4846,  9075, 18396, 31149, 50274, 59296, 61504, 62222, 45709],
    capital_increase:     [    0,     0,     0,     0,     0,     0,     0,     0,     0,     0],  // No follow-ons or non-cash M&A in 2016-2025
    dividends:            [    0,     0,     0,     0,     0,     0,     0,     0,  7363, 10049],
    decline_in_net_debt:  [13200, 15600,  7200, 10600, 17000,  3000,-25900, -2900,-15200,-15500],
    // Notes on outliers (flagged for verification)
    notes: {
      "2017": "Others +$4.8B reflects TCJA 2017 one-time tax repat ($9.6B in GAAP NI excluded from Adj NI). Reconciliation residual mostly explained by this.",
      "2020": "Others +$14.6B is large — likely equity investment gains (Magic Leap, Snap holdings, others marked up during COVID year) flowing through cash flow but not fully removed from Adj NI. Worth verifying.",
      "2022": "Others -$11.1B reflects equity investment LOSSES that year (2022 was a big tech mark-down). Adj NI excludes these but cash flow shows positive non-cash addback that we don't capture.",
      "2024-2025": "Others persistently negative -$11B/year. Likely reflects accumulated deferred tax adjustments + Wiz acquisition deposit / cash escrow not yet reflected in M&A line. Worth deeper review when Wiz closes."
    }
  }
};
window.INVESTMENT_CASE_DATA.GOOGL.management_team = [
  {name:'Sundar Pichai', role:'CEO, Alphabet and Google', joined:2004, bg:'Joined Google in 2004; led Chrome and Android before becoming Google CEO in 2015 and Alphabet CEO in 2019. Drives the company-wide AI (Gemini) strategy.'},
  {name:'Anat Ashkenazi', role:'CFO and SVP', joined:2024, bg:'Joined as CFO in July 2024 after 23+ years at Eli Lilly, where she was EVP and CFO. Oversees Alphabet finance and capital allocation discipline.'},
  {name:'Ruth Porat', role:'President and Chief Investment Officer', joined:2015, bg:'Joined as CFO in 2015 from Morgan Stanley (where she was CFO); moved to President and CIO in 2023, overseeing Other Bets and strategic investments.'},
  {name:'Thomas Kurian', role:'CEO, Google Cloud', joined:2018, bg:'Joined in November 2018 from Oracle (22-year veteran, President of Product Development) to run Google Cloud, which he scaled to GAAP profitability.'},
  {name:'Philipp Schindler', role:'SVP and Chief Business Officer', joined:2005, bg:'Joined in 2005 in Hamburg; leads global sales, partnerships and operations across Google\'s advertising and consumer businesses.'},
  {name:'Prabhakar Raghavan', role:'Chief Technologist', joined:2012, bg:'Joined in 2012; previously ran Search, Ads and Assistant as SVP. Now serves as Chief Technologist after leading Google\'s core Knowledge and Information products.'}
];
// === Price Action review (2026-07-03) — eras re-derived to the PA standard (pa-content-check.js); boundaries from relative-to-S&P zigzag pivots (_scratch/pa-segment-helper.js) ===
window.INVESTMENT_CASE_DATA.GOOGL.stock_eras = [
  {start:'2004-Q3', end:'2007-Q4', label:'IPO + AdWords explosion', color:'#27AE60',
   desc:'AdWords becomes the best advertising model in history; revenue 4x in 3 years and the stock ~4.4x from the IPO ($2.50→$11.50 split-adj). The market is still underestimating the durability of the search moat.'},
  {start:'2008-Q1', end:'2009-Q1', label:'GFC drawdown', color:'#E74C3C',
   desc:'Global financial crisis: worldwide ad spend falls ~10% and the stock drops 56% in 2008 ($11.49→$5.10 split-adj) — the first proof that even the best ad model is macro-cyclical. Technical recovery begins in early 2009.'},
  {start:'2009-Q2', end:'2013-Q2', label:'Mobile transition + lateral', color:'#7F8C8D',
   desc:'Android scales to 1B users (2013) but the market worries the mobile transition means structurally lower CPCs — the stock goes sideways for 4 years in the $6-10 split-adj range while earnings keep compounding underneath.'},
  {start:'2013-Q3', end:'2015-Q2', label:'Mobile wins + AI seeds', color:'#3498DB',
   desc:'The market concedes that mobile did not eat CPCs and that monetization scaled with volume; DeepMind is acquired ($500M, 2014) — the earliest seed of the AI story. Stock roughly doubles ($10→$15 split-adj).'},
  {start:'2015-Q3', end:'2018-07-23', label:'Alphabet + Pichai discipline', color:'#16A085',
   desc:'Porat CFO + Alphabet restructuring (Oct-2015) + Pichai as CEO bring cost discipline and Other Bets disclosure; the Cloud build-out begins. Two clean advancing legs: +40% (+58% vs S&P) into early 2016, then +83% (+36% vs S&P) into Jul-2018.'},
  {start:'2018-07-23', end:'2019-06-24', label:'Regulatory weighs', color:'#9B59B6',
   desc:'EU Android fine (€4.3B), GDPR and the first US antitrust drumbeat cap the multiple: -16.5% into Dec-2018, and the recovery half of the era still lags the index by ~17% — the market starts charging a regulatory discount.'},
  {start:'2019-06-24', end:'2021-09-20', label:'COVID + Cloud boom', color:'#2980B9',
   desc:'After the initial 2Q20 ad-spend air pocket, COVID accelerates digital ads and Cloud demand: the post-crash leg runs +160% (+57% vs S&P) into the Sep-2021 peak. Even through the COVID drawdown the name outran the index (+35% relative Jun-2019→Mar-2020).'},
  {start:'2021-09-20', end:'2023-02-20', label:'Macro crash + ChatGPT shock', color:'#C0392B',
   desc:'The 2022 rate shock hits ads and the multiple (-20%, -19% vs S&P, into mid-2022), then ChatGPT (Nov-2022) and the botched Bard demo (Feb-2023) add an existential layer: -24% (-32% vs S&P) on the final leg — the market prices Search disruption as a live scenario.'},
  {start:'2023-02-20', end:'2025-03-31', label:'Efficiency recovery, AI-doubt chop', color:'#F39C12',
   desc:'12k layoffs and Gemini catch-up drive a +54% (+47% vs S&P) recovery, but conviction is absent: four alternating legs follow (-18% rel, +32% rel, -23% rel, +27% rel) and the era closes with a -29% (-24% vs S&P) DeepSeek/antitrust-remedy flush into Mar-2025 — two years of two-steps-forward-one-back on the is-Search-dead debate.'},
  {start:'2025-03-31', end:'2026-05-21', label:'Massive AI re-rating', color:'#1E3A5F',
   desc:'The melt-up: +166% (+101% vs S&P) in 14 months as the AI-loser narrative inverts — Cloud +63% YoY in 1Q26 at 33% margin, backlog $462B (~2x QoQ), AI Overviews validated with paid clicks +13%, TPUs being sold as merchant silicon, and the Dec-2025 search remedy lands light (Chrome divestiture rejected). The only vertically-integrated chip→model→distribution player, finally priced as one.'}
];
window.INVESTMENT_CASE_DATA.GOOGL.price_drivers = [
  {label:'Earnings did the work; the premium came only at the end', text:'Full-period TSR: price ~14.2x = NTM EPS ~9.6x × multiple ~1.5x (18x→27x, only ~15% of the move); over 10Y the multiple share is ~9%. GOOGL compounded EPS for a decade at an average multiple — the 2025-26 AI re-rating (2Y multiple 22x→27x, ~24% of the 2Y move) is the first time the market paid a premium for it. From 27x forward, the next leg has to be earnings again.'},
  {label:'Search integrity is the single sensitivity', text:'Every major drawdown since 2022 was an is-Search-dead event (ChatGPT, Bard demo, DeepSeek). The datapoints the market actually trades: paid-click growth (+13% with AI Overviews live), Search revenue growth (+12% area) and any credible query-share loss. One bad print on those dominates everything else in the model.'},
  {label:'Cloud + TPU turned from cost center to second engine', text:'Cloud +63% YoY (1Q26) at 33% margin with $462B backlog (~2x QoQ) is what re-rated the stock; TPU merchant sales (Anthropic deal, neocloud JV) add a semis-like layer. Investors now watch backlog conversion and capex ($180-190B FY26 guide) the way they watch hyperscaler peers.'},
  {label:'Two antitrust cases, permanently in the price', text:'Search final judgment (Dec-2025) came in light and is on appeal (oral args late-2026/early-2027, SCOTUS possibly 2028); the ad-tech remedies ruling (AdX divestiture vs conduct) is still pending. A structural-remedy surprise in either is the main exogenous de-rating risk — the Apple default-payment economics sit inside it too.'}
];
window.INVESTMENT_CASE_DATA.GOOGL.key_trend = {name:'AI (Gemini / Cloud / TPU)', position:'core beneficiary',
  note:'The only player vertically integrated from custom silicon (TPU) through frontier model (Gemini) to distribution (Search/Android/Cloud), now monetizing every layer separately — Cloud +63%, $462B backlog, TPU merchant sales. The honest caveat: AI is also the one technology that could disintermediate Search, which is why the market traded it as an AI loser for two years before the 2025-26 re-rating.'};
window.INVESTMENT_CASE_DATA.GOOGL.pa_reviewed = '2026-07-03';


window.EQ_IC2 = window.EQ_IC2 || {};
window.EQ_IC2.GOOGL = {
    // Sections override added 2026-07-02 (c8a): conforms GOOGL to the 2026-06-26 standing rule
    // ("every full-coverage IC includes §5 Product Overview + §6 Operational Overview" — GOOGL was
    // built on the default list WITHOUT them; PG precedent). bigtech relabeled to count as the
    // competition role in the DEPTH-4 guard. Default IC_SECTIONS untouched.
    sections: [
      {id:'conclusao',      label:'Executive Summary'},
      {id:'historia',       label:'1. History'},
      {id:'modelo',         label:'2. Business Overview'},
      {id:'mercado_ads',    label:'3. Market & Comp. — Ads'},
      {id:'mercado_cloud',  label:'4. Market & Comp. — Cloud'},
      {id:'bigtech',        label:'5. Competition — Big Tech & Strategy'},
      {id:'product',        label:'6. Product Overview'},
      {id:'operational',    label:'7. Operational Overview'},
      {id:'management',     label:'8. Management & Shareholders'},
      {id:'business_model', label:'9. Business Model'},
      {id:'financeiro',     label:'10. Financials'},
      {id:'riscos',         label:'11. Risks'},
      {id:'valuation',      label:'12. Valuation'},
    ],
    title: 'Alphabet (GOOGL) | May 2026',
    subtitle: 'Thesis: Search + YouTube as cash engines; Cloud at a margin inflection point; AI infra as a capex reset',

    historia: `
<p>Alphabet (originally Google) was founded in <b>September 1998</b> by <b>Larry Page</b> and <b>Sergey Brin</b>, then PhD students at Stanford. The PageRank algorithm — ranking pages by weighted backlinks — produced search results far superior to competitors at the time (AltaVista, Yahoo!, Lycos). In 1999, they raised $25M from Kleiner Perkins and Sequoia. The business turning point came in <b>2000 with AdWords</b>: auction-based contextual ads relevant to user queries. It was probably the best monetization model in internet history — high relevance, high ROI for advertisers, globally scalable with no incremental capital.</p>

<p>The <b>IPO in August 2004</b> ($85/share) was unconventional: Dutch auction, founders kept <b>super-voting Class B stock</b> (10x voting). Raised $1.67B; IPO valuation $23B. Looking at today (May 2026), with market cap ~$4.7T, it is one of the most spectacular compounders in public markets — ~200x since IPO, ~25% CAGR over 22 years.</p>

<p>The timeline below organizes the milestones I consider most important — note how different categories (M&A, product, regulatory, governance) interact over time:</p>

{{TIMELINE}}

<p><b>Returns track record:</b> ROIC (Damodaran v2 — funding-side IC with leases + §965) ran 14-33% in the 2010-2020 era. Inflected post-2020 to <b>35-59% range</b>, peaking at 59% in FY21 (post-COVID demand surge). FY25 ROIC at <b>46%</b> reflects new AI-era capital intensity but remains best-in-class. See §10.6 for full ROIC history + ex-Goodwill breakdown.</p>

<p><i>Editorial: Alphabet is one of the most durable value-creation stories in modern markets — built on a search advertising auction that has compounded at scale for over two decades, and extended into cloud, YouTube, and AI. The track record is unequivocal. What is up for debate in 2026 is whether long-term ROIC (next 10 years) will be defensible or whether AI-search disruption cannibalizes the core.</i></p>`,

    modelo: `
<p>Alphabet reports today across <b>six revenue segments</b>. The current breakdown gives an immediate visual sense of where the money is — donut on the left, evolution of each segment on the right:</p>

<div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;align-items:start">
<div>{{CHART:ic-rev-pie}}</div>
<div>{{SEGCAGR}}</div>
</div>

<p>The table below compares the six segments across the three dimensions that matter — size, growth, and where the margin (and therefore the profit) lives:</p>

{{SEGTABLE}}

<p>Detailing each segment:</p>
<ul style="margin:6px 0 10px 22px;line-height:1.75">
<li><b>Google Search & Other:</b> ads in Search, Maps, Gmail, Discover, Lens, YouTube Search. CPC/CPM auction model (Vickrey). This is the company's cash cow and the engine of the whole thesis.</li>
<li><b>YouTube Ads:</b> pre-roll, mid-roll, bumper, Shorts ads. Lower margin than Search because of creator revenue share (~55% partner cut). In 2025 reached combined run rate >$55B including YouTube TV/Premium.</li>
<li><b>Google Network:</b> AdSense (third-party site network) + AdMob (apps). <b>In structural decline</b> — advertiser budgets migrating to first-party surfaces (Search, YouTube). Revenue already fell from ~$32B in 2022 to $30B in 2025.</li>
<li><b>Subscriptions, Platforms, Devices:</b> YouTube Premium + YouTube TV (>10M subs), YouTube Music, Google One, Pixel hardware, Play Store fees.</li>
<li><b>Google Cloud:</b> GCP (IaaS+PaaS), Workspace, Vertex AI, Gemini API. <b>Margin inflection that defines the 2025-26 thesis</b>: -32% in 2020, +33% in 1Q26. Backlog $462B in 1Q26 (~2x QoQ).</li>
<li><b>Other Bets:</b> Waymo (autonomous driving — 500K rides/week in 1Q26), Verily, Wing, X moonshots. Combined -$4-5B operating loss per year; I view Waymo as the only real optional value.</li>
</ul>

<p><b>Unit economics and where the profit lives:</b> Search is the heart — probably >70% of consolidated operating income. YouTube contributes ~10-15%. Cloud went from zero to ~6% of EBIT in 2025 and is ramping. Subs/Devices contributes modestly. Other Bets <b>consistently destroys</b> profit.</p>

<p><b>The flywheel that sustains returns:</b> the six elements below feed each other in a loop. Distribution drives queries; queries train data; data improves AI; AI improves the product; product attracts more users; more users drive more distribution. <b>This is the company's most important moat</b> — a nearly insurmountable barrier to entry for any new Search.</p>

{{FLYWHEEL}}

<p><b>Cash conversion:</b> Capital-light business historically — capex 5-8% of revenue through 2017. <b>Structural reset in 2018-2025</b>: capex 16% in 2022 → <b>23% in 2025</b> → <b>guidance ~47% in 2026</b> ($180-190B vs. ~$405B estimated revenue). It is the biggest change in the business profile in 20 years. FCF dropped from 22% of revenue in 2020 to ~18% in 2025 and probably <15% in 2026.</p>

<p><b>What the market may be underestimating:</b> operating leverage in Cloud (each incremental dollar of revenue above break-even falls with >50% margin — we saw this in AWS and Azure). If Cloud hits 40% operating margin in 2027 with $80B+ revenue, that's +$15B of incremental EBIT vs. 2024.</p>

<p><b>What the market may be overestimating:</b> the speed of capex return on AI. Cap recovery took ~5 years for Cloud build-out (2018→2023). AI infra may take a similar timeframe.`,

    mercado_ads: `
<p>Alphabet operates in <b>three large markets</b> — <b>advertising</b>, <b>cloud computing</b>, and <b>consumer subscriptions/devices</b>. Since ads and cloud have completely different dynamics, competitors, and drivers, I will analyze them in separate sections. This section focuses on advertising.</p>

<h4 style="color:#1E3A5F;font-size:14px;margin:18px 0 8px;font-weight:700">3.1 The Global Advertising Market (TAM ~$1.08T in 2025)</h4>

<p>Global advertising is a roughly <b>$1.08 trillion</b> market in 2025 — a massive media pool split across <b>six major formats</b>: linear TV, digital (search/social/video/display/retail), out-of-home (OOH), print (newspapers/magazines), radio, and direct mail. See the evolution of each over 11 years:</p>

{{CHART:ic-ad-market-evol}}

<p>The composition has changed radically. In 2015, digital was ~27% of the pie; in 2025, <b>69%</b>. Legacy formats are in absolute decline:</p>

{{CHART:ic-ad-market-mix}}

<p><b>Fundamental characteristic of the ad market: it is discretionary</b>. Advertising is one of the first lines companies cut when macro conditions worsen — 100% variable OpEx, no long-term contracts (unlike enterprise software, for example). Looking at the YoY% chart above, you can see the cycles: <b>-3% in 2020</b> (COVID, although digital held up better than TV), <b>-10% globally in 2008-09</b> (Great Recession), <b>slowdown in 2022</b> (post-COVID macro correction + Apple ATT). In deep recessionary cycles, ad spend falls 5-10% more than GDP. <b>Implication for Google:</b> Search is less cyclical (intent-driven, measurable ROI) than YouTube or Network display, but none is immune to a material downturn.</p>

<p>Comparison of the characteristics of each media type — the table below helps understand why digital gained share so fast (targeting + measurable ROI) and why TV/Print/Radio lose ground structurally:</p>

{{ADTYPETABLE}}

<p><b>Drivers per ad type and 10Y CAGR:</b></p>
<ul style="margin:6px 0 10px 22px;line-height:1.7">
<li><b>Digital (+15% CAGR 10Y):</b> screen time keeps growing (smartphone, streaming); ROI measurement is incomparably superior; commerce migrating online pushes ad spend from brand to performance. <b>This is the only format in strong growth.</b></li>
<li><b>Linear TV (-2% CAGR 10Y):</b> structural cord-cutting — audience fragmenting to streaming (Netflix, Disney+, YouTube). CTV (Connected TV) ads is the growing sub-segment absorbing the lost budget — reaches segmented audiences with premium video quality and digital measurement.</li>
<li><b>OOH (+3% CAGR 10Y):</b> resilient. Digital OOH (programmatic outdoor screens) is giving the format a second life. Basic geo-targeting, no cookie/AT problems.</li>
<li><b>Print (-7% CAGR 10Y):</b> accelerated secular decline. Newspapers and magazines in existential crisis.</li>
<li><b>Radio (-2% CAGR 10Y):</b> AM/FM in decline; podcast ads growing within digital.</li>
<li><b>Direct mail (-1% CAGR 10Y):</b> resilient in B2C local performance — high targeting, ROI measurable via response rate.</li>
</ul>

<p>The result is a <b>massive budget migration</b> from TV/Print/Radio to Digital. This digital share gain is the primary engine of growth for Google and Meta over the past two decades. <b>And there is still runway</b>: digital is ~69% globally but in emerging markets it sits at 50-60% — room for 10-15 percentage points of additional share over the next 5-7 years.</p>

<h4 style="color:#1E3A5F;font-size:14px;margin:18px 0 8px;font-weight:700">3.2 Digital Advertising (TAM ~$745B in 2025, ~46% CAGR 15Y)</h4>

<p>Within digital, there are five large formats competing for budget. Each has specific dynamics and leaders:</p>

{{ADFORMATTABLE}}

<p>Key points on the format mix:</p>
<ul style="margin:6px 0 10px 22px;line-height:1.7">
<li><b>Search ($290B) is the largest slice and the most profitable</b> for advertisers (ROI measurable query by query). Google dominates with ~85% share.</li>
<li><b>Social ($195B) is dominated by Meta (60% share) and TikTok (~25%).</b> Google competes partially through YouTube.</li>
<li><b>Retail Media ($105B) is the fastest growing format (+22% YoY)</b> — Amazon Ads ($60B+) is the leader; Walmart Connect, Target Roundel, Mercado Ads (LATAM) follow. <b>This is the most relevant emerging threat to Google</b> because it captures purchase intent before Google does.</li>
<li><b>Video/CTV ($105B, +18% YoY):</b> YouTube + Netflix Ads + Disney+ + Hulu + Roku. YouTube Ads is the outright leader.</li>
<li><b>Display + Others ($50B, +4% YoY):</b> mature programmatic; commoditized.</li>
</ul>

<h4 style="color:#1E3A5F;font-size:14px;margin:18px 0 8px;font-weight:700">3.3 Digital Ad Share by Player</h4>

<p>Google's share of the digital ad market has trended down structurally — from a peak of 55% (2012) to 28% (2025). It's not because Google's revenue is shrinking; it's because the pie is growing faster than Google. Amazon, TikTok, and retail media took share:</p>

{{CHART:ic-share-ads}}

<p><b>Competitive map:</b></p>

{{STRATEGYTABLE:search}}

<p><b>What I think the market may be missing:</b> Google's competitive position is healthier than the share-loss chart suggests. (1) Search remains a near-monopoly in commercial intent globally; (2) YouTube is the dominant video destination with strongest creator economy; (3) the AI-search debate (Perplexity, ChatGPT Search) generates noise but in benchmarks Google's AI Overviews + Gemini remain at the productivity frontier.</p>

<p><b>The most relevant share-gain threat:</b> Retail Media. Amazon already runs $60B+/year. Walmart $4B. Target Roundel $2B. The retail media segment specifically <b>captures purchase intent before Search</b> — a structural disadvantage to Google's core. Watch this trend over the next 5 years.</p>`,

    mercado_cloud: `
<p>Alphabet's second large market is <b>cloud infrastructure</b>. Google Cloud (GCP) is the #3 player globally, but the segment that <b>defines the 2025-26 thesis</b> — went from a structural loss (-32% op margin in 2020) to operational inflection (+63% growth in 1Q26 with a 33% op margin).</p>

<h4 style="color:#1E3A5F;font-size:14px;margin:18px 0 8px;font-weight:700">4.1 Cloud Infrastructure TAM (~$500B in 2025)</h4>

<p>The global cloud infra (IaaS + PaaS) market reached approximately <b>$500B in 2025</b>, growing +26% YoY per Synergy Research. <b>The primary driver in 2024-25 was AI workloads</b> — generative AI catalyzed demand that was naturally decelerating post-COVID. The evolution is dramatic:</p>

{{CHART:ic-mkt-cloud}}

<p>For investors, three critical points about this market:</p>
<ol style="margin:6px 0 10px 22px;line-height:1.7">
<li><b>It's an oligopoly</b> — AWS + Azure + GCP = ~64% of the market in 2025. The Big 3 are scaling together, maintaining stable share against each other, while taking share from "others" (legacy IBM, Oracle, HP, etc.).</li>
<li><b>It's capital-intensive</b> — requires $50-150B/year of sustained capex from each of the top 3 to maintain position. Barriers to entry brutally high (only China has had relevant new entrants: Alibaba, Tencent).</li>
<li><b>It's pro-cyclical with tech growth but relatively defensive in macro</b> — enterprise workloads are sticky (data + compute are there), and the secular trend of on-prem to cloud migration continues even in recession.</li>
</ol>

<h4 style="color:#1E3A5F;font-size:14px;margin:18px 0 8px;font-weight:700">4.2 Cloud Share — AWS vs. Azure vs. GCP</h4>

<p>The 10-year share trajectory of the top 3 is one of the most relevant stories in tech. Azure rose from 7% (2015) to 24% (2025); AWS slowly fell from 33% to 28%; GCP rose from 2% to 12%. In absolute terms, all are growing faster than the market:</p>

{{CHART:ic-share-cloud}}

<p><b>Why has GCP gained share?</b></p>
<ul style="margin:6px 0 10px 22px;line-height:1.7">
<li><b>AI/ML technical edge:</b> Google has TPU (custom silicon, more energy-efficient than GPU for some workloads), Gemini foundational models, and DeepMind heritage. AI-native customers (research labs, startups) often prefer GCP.</li>
<li><b>Vertex AI + BigQuery:</b> data + ML platform stack that competes head-to-head with AWS Sagemaker and Azure ML.</li>
<li><b>Multi-cloud strategy:</b> customers want to avoid vendor lock-in — GCP positioned as the "neutral" multi-cloud platform.</li>
</ul>

<p><b>Strategic comparison Cloud:</b></p>

{{STRATEGYTABLE:cloud}}

<h4 style="color:#1E3A5F;font-size:14px;margin:18px 0 8px;font-weight:700">4.3 Cloud Growth Quarterly (12 quarters)</h4>

<p>Quarterly YoY growth of the Big 3 over the last 12 quarters — note that all three accelerated in 1Q26 driven by AI:</p>

{{CHART:ic-cloud-q-yoy}}

<p><b>GCP is the fastest growing in % terms (+32% in 1Q26) but on a smaller base.</b> In absolute terms, Azure adds more revenue per quarter than GCP. AWS slowed naturally because of base size.</p>

<h4 style="color:#1E3A5F;font-size:14px;margin:18px 0 8px;font-weight:700">4.4 Backlog / RPO (Remaining Performance Obligations)</h4>

<p>Backlog is the metric of contracted future revenue. GCP exploded from ~$100B (1Q24) to <b>$462B (1Q26)</b> — outsized given GCP's current scale. Indicates multi-year, multi-billion deals.</p>

{{CHART:ic-backlog-q}}

<p><b>What the $462B backlog says:</b> enterprises and hyperscale customers (Nvidia, Anthropic, OpenAI clients) are making multi-billion 5+ year commitments. Revenue will convert at ~25-35%/year. Implies $115B+/year in cloud revenue potential within 3-4 years.</p>`,

    bigtech: `
<p>Alphabet is one of the five US "Big Tech" players (Microsoft, Apple, Alphabet, Amazon, Meta — collectively ~$15T market cap, ~25% of the S&P 500). It is useful to compare the company along the competitive dimension that matters most in 2025-26: <b>AI capex and Cloud capacity</b>.</p>

<h4 style="color:#1E3A5F;font-size:14px;margin:18px 0 8px;font-weight:700">5.1 Hyperscaler Capex — The AI Arms Race</h4>

<p>Consolidated capex of the top 4 hyperscalers (GOOGL + META + MSFT + AMZN) went from ~$96B in 2020 to estimated <b>~$650B+ in 2026E</b> (GOOGL ~$185B + AMZN ~$200B + MSFT ~$120-150B + META ~$125B). Google specifically is #2 in absolute capex (after AWS):</p>

{{CHART:ic-hyperscaler-capex}}

<p>Critical points for investors:</p>
<ul style="margin:6px 0 10px 22px;line-height:1.7">
<li><b>~$650B+ is an astronomical number</b> — equivalent to +3x all US tech capex in 2020. For context, the Marshall Plan adjusted to today would be ~$200B in 2024 dollars.</li>
<li><b>Google sits in the middle of the pack</b> — FY25 capex $91B vs. AMZN $131.8B, MSFT $82B, META $72B. But Google is the most focused on AI workloads (vs. AMZN which has fulfillment + logistics in capex).</li>
<li><b>FCF margin pressure:</b> Google's FCF dropped from ~22% (2020) to ~18% (2025). 2026 guidance implies FCF margin <15% under capex peak.</li>
</ul>

<h4 style="color:#1E3A5F;font-size:14px;margin:18px 0 8px;font-weight:700">5.2 Growth Comparison — Big 5</h4>

<p>YoY revenue growth for the Big 5 over the last 10 years:</p>

{{CHART:ic-peer-growth}}

<p>Google has been steady ~14-15% YoY in 2024-25 — middle of the pack vs. Meta (+22%), MSFT (+15%), AMZN (+12%), AAPL (+5%).</p>

<h4 style="color:#1E3A5F;font-size:14px;margin:18px 0 8px;font-weight:700">5.3 Strategic Positioning vs. Peers</h4>

<ul style="margin:6px 0 10px 22px;line-height:1.7">
<li><b>vs. Microsoft:</b> Google has technical AI edge (Gemini foundational + TPU); MSFT has distribution advantage (M365 Copilot installed base). Both have strong cloud, but Azure is currently #2 with stronger enterprise positioning.</li>
<li><b>vs. Amazon:</b> AWS is bigger and more mature in cloud; Google has YouTube vs. Amazon Ads as direct competition in performance ads. Mostly complementary footprints.</li>
<li><b>vs. Meta:</b> directly competitive in ads (each ~25% of digital ad budget). Distinct moats — Meta in social/intent-free, Google in search/intent.</li>
<li><b>vs. Apple:</b> Apple pays Google $20B+/year for default search on Safari. ✅ Antitrust status (re-checked Jul-2-2026): the Dec-5-2025 final judgment REJECTED Chrome divestiture and allowed continued (non-exclusive) default payments — the Apple deal SURVIVES pending appeal (Google appealed May-22-2026; DOJ + 38 states cross-appealed Feb-3-2026; oral args expected late-2026/early-2027).</li>
</ul>

<h4 style="color:#1E3A5F;font-size:14px;margin:18px 0 8px;font-weight:700">5.4 The field, in numbers (Q1-2026 prints) — and how GOOGL loses</h4>
<table style="width:100%;border-collapse:collapse;font-size:12px;margin:6px 0 10px"><tr style="background:#1E3A5F;color:#fff"><th style="padding:5px 8px;text-align:left">Player</th><th style="padding:5px 8px">Ad scale (latest)</th><th style="padding:5px 8px">Growth</th><th style="padding:5px 8px;text-align:left">The read</th></tr>
<tr><td style="padding:4px 8px"><b>Alphabet (this case)</b></td><td style="padding:4px 8px;text-align:center">gross ads $295.1B FY25; Search $60.4B/q +19%</td><td style="padding:4px 8px;text-align:center">+22% consolidated Q1-26</td><td style="padding:4px 8px">—</td></tr>
<tr style="background:#f5f7fa"><td style="padding:4px 8px">Meta (covered)</td><td style="padding:4px 8px;text-align:center">ads $196.1B FY25; $55.0B Q1-26</td><td style="padding:4px 8px;text-align:center"><b>+33%</b> (impressions +19% / price +12%)</td><td style="padding:4px 8px">eMarketer: Meta PASSES Google in worldwide NET digital-ad revenue in 2026 ($243.5B vs $239.5B — net basis, ≠ gross filed)</td></tr>
<tr><td style="padding:4px 8px">Amazon Ads</td><td style="padding:4px 8px;text-align:center">$68.6B 2025 → $82.1B 2026E; $17.2B Q1-26</td><td style="padding:4px 8px;text-align:center"><b>+24%</b></td><td style="padding:4px 8px">the share-taker: retail-media search pushes Google BELOW 50% of US search ad spend in 2026 for the first time in 20+ years (eMarketer)</td></tr>
<tr style="background:#f5f7fa"><td style="padding:4px 8px">TikTok (US JV)</td><td style="padding:4px 8px;text-align:center">$ n/d (no reliable named estimate)</td><td style="padding:4px 8px;text-align:center">—</td><td style="padding:4px 8px">JV closed Jan-22-2026 (ByteDance 19.9%; ads still run by the ByteDance global entity) — a permanent, regularized competitor</td></tr>
<tr><td style="padding:4px 8px">OpenAI / Perplexity (generative search)</td><td style="padding:4px 8px;text-align:center">pre-revenue-at-scale in ads</td><td style="padding:4px 8px;text-align:center">—</td><td style="padding:4px 8px">WPP Media frames generative search as possibly "the fastest channel ever to $100B" — a NEW pool Google must win AGAIN</td></tr></table>
<p style="font-size:11px;color:#666;margin:2px 0 10px">Sources: company Q1-2026 filings/PRs + eMarketer 2026 forecasts (NET basis — never mix with gross filed revenue in one comparison) + Fortune/CNN on the TikTok JV. How GOOGL loses, concretely: (1) the retail-media denominator shift keeps compounding — Amazon takes the commercial-intent queries that price highest, and "search share" becomes a shrinking-perimeter statistic; (2) generative search forms a real ad pool and Google's share of it lands closer to its ~20% cloud-era share than its ~90% blue-links share; (3) the AdX remedies ruling (STILL PENDING as of Jul-2026, mid-2026 window per court observers) lands structural — a forced AdX/DFP divestiture repriced the Network line and the open-web stack; (4) the ~$185B-capex-a-year era meets an AI-inference margin structurally below the blue-links margin, and mix does the compressing quietly.</p>`,

    product: `
<p>Alphabet's portfolio is the widest monetization surface in the industry — but the P&amp;L is still, at core, five products (added 2026-07-02 per the house §5 standard; GOOGL was the last full-coverage name without a Product Overview):</p>

<h4 style="color:#1E3A5F;font-size:14px;margin:14px 0 8px;font-weight:700">6.1 The portfolio as a ledger (FY2025 / Q1-2026)</h4>
<table style="width:100%;border-collapse:collapse;font-size:12px;margin:6px 0 10px"><tr style="background:#1E3A5F;color:#fff"><th style="padding:5px 8px;text-align:left">Line</th><th style="padding:5px 8px">FY2025 revenue</th><th style="padding:5px 8px">Q1-2026</th><th style="padding:5px 8px;text-align:left">Pricing / monetization</th></tr>
<tr><td style="padding:4px 8px"><b>Search &amp; other</b></td><td style="padding:4px 8px;text-align:center"><b>$224.3B</b></td><td style="padding:4px 8px;text-align:center">$60.4B (+19%)</td><td style="padding:4px 8px">CPC auction on commercial intent — the profit pool; AI Overviews now sit ON the SERP (management claims monetization parity — company claim, unverified)</td></tr>
<tr style="background:#f5f7fa"><td style="padding:4px 8px"><b>YouTube ads</b></td><td style="padding:4px 8px;text-align:center">$40.4B</td><td style="padding:4px 8px;text-align:center">$9.9B (+11%)</td><td style="padding:4px 8px">CPM/CPV brand + performance + Shorts; #1 in US streaming watch time</td></tr>
<tr><td style="padding:4px 8px">Network</td><td style="padding:4px 8px;text-align:center">$30.4B</td><td style="padding:4px 8px;text-align:center">$7.0B (declining)</td><td style="padding:4px 8px">AdX/DFP/AdSense rev-share — ⚠️ the line the PENDING Brinkema remedies ruling touches directly</td></tr>
<tr style="background:#f5f7fa"><td style="padding:4px 8px"><b>Subscriptions, platforms &amp; devices</b></td><td style="padding:4px 8px;text-align:center">$48.1B</td><td style="padding:4px 8px;text-align:center">$12.4B (+19%)</td><td style="padding:4px 8px">YouTube Premium/TV + Google One + Play (30/15% take) + Pixel — ~350M paid subscriptions</td></tr>
<tr><td style="padding:4px 8px"><b>Google Cloud</b></td><td style="padding:4px 8px;text-align:center"><b>$58.7B</b></td><td style="padding:4px 8px;text-align:center"><b>$20.0B (+63%, margin 33%)</b></td><td style="padding:4px 8px">Consumption (GCP) + per-seat (Workspace); backlog $462B ~2x QoQ</td></tr>
<tr style="background:#f5f7fa"><td style="padding:4px 8px">Other Bets</td><td style="padding:4px 8px;text-align:center">$1.5B</td><td style="padding:4px 8px;text-align:center">$0.4B</td><td style="padding:4px 8px">Waymo (the real asset; robotaxi scale-up), Verily et al — optionality, loss-making</td></tr></table>
<p style="font-size:11px;color:#666;margin:2px 0 10px">Source: 10-K FY2025 segment disaggregation + Q1-2026 8-K. Sums to $403.3B FY25 ✓.</p>

<h4 style="color:#1E3A5F;font-size:14px;margin:18px 0 8px;font-weight:700">6.2 The AI product stack — the only vertically integrated one</h4>
<p>Alphabet is the only player owning every layer: <b>TPU silicon</b> (v7 Ironwood; now SOLD externally — the Anthropic deal + neocloud JVs turned an internal cost advantage into a product line) → <b>frontier model</b> (Gemini 2.5/3 family) → <b>distribution</b> (Search's billions of users, Workspace, Android, Cloud). The monetization mechanics differ per layer: Gemini-in-Search defends the ad franchise (defensive, no new $); Gemini-in-Workspace is a per-seat uplift (Copilot-style); Vertex/Gemini API is consumption; TPU sales are hardware-margin. The strategic point the market keeps re-learning: when AI demand spikes, Alphabet gets paid at WHICHEVER layer captures it — the ~800%-growth AI-solutions line inside Cloud (earnings-slides figure, verify vs transcript) and the $462B backlog are the receipts.</p>

<h4 style="color:#1E3A5F;font-size:14px;margin:18px 0 8px;font-weight:700">6.3 Roadmap that matters for the P&amp;L</h4>
<p>(1) <b>AI Overviews / AI Mode monetization</b> — the claim of parity with traditional search is management's; the field evidence (Agarwal &amp; Sen) shows organic clicks −38-40% with NO effect on sponsored clicks — so far the ad line is intact while publishers absorb the damage; (2) <b>Cloud margin walk</b> — 17.8% → 33% in four quarters; the question is whether TPU-heavy AI revenue holds software-class margins at scale; (3) <b>Waymo commercialization</b> — the only Other Bet with a visible path to mattering; (4) <b>capex $180-190B FY26 (raised)</b> — the depreciation wave that follows is the margin story of FY2027-28; (5) the <b>EC investigation (Dec-2025)</b> into AI use of publisher content — the regulatory tail on the input side. The dependency map is unusually clean for a company this size: no critical supplier chokepoint (TPUs hedge NVIDIA), no platform tax it pays (it IS the platform on Android; on iOS it pays Apple ~$20B/yr to remain the default — a payment the courts just preserved), and the input it cannot substitute is user trust in the answer box — which is why the AI-quality bar on Overviews is a P&amp;L variable, not a product nicety.</p>`,

    operational: `
<p>The operating dashboard (added 2026-07-02 per the house §6 standard) — the KPIs that govern the two engines:</p>

<h4 style="color:#1E3A5F;font-size:14px;margin:14px 0 8px;font-weight:700">7.1 The KPI dashboard — 5 calendar years + Q1-2026</h4>
<table style="width:100%;border-collapse:collapse;font-size:12px;margin:6px 0 10px"><tr style="background:#1E3A5F;color:#fff"><th style="padding:5px 8px;text-align:left">KPI</th><th style="padding:5px 8px">2021</th><th style="padding:5px 8px">2022</th><th style="padding:5px 8px">2023</th><th style="padding:5px 8px">2024</th><th style="padding:5px 8px">2025</th><th style="padding:5px 8px">Q1-2026</th></tr>
<tr><td style="padding:4px 8px">Revenue $B</td><td style="padding:4px 8px;text-align:center">257.6</td><td style="padding:4px 8px;text-align:center">282.8</td><td style="padding:4px 8px;text-align:center">307.4</td><td style="padding:4px 8px;text-align:center">349.8</td><td style="padding:4px 8px;text-align:center">403.3</td><td style="padding:4px 8px;text-align:center"><b>109.9 (+22%)</b></td></tr>
<tr style="background:#f5f7fa"><td style="padding:4px 8px">Search $B</td><td style="padding:4px 8px;text-align:center">149.0</td><td style="padding:4px 8px;text-align:center">162.5</td><td style="padding:4px 8px;text-align:center">175.0</td><td style="padding:4px 8px;text-align:center">198.1</td><td style="padding:4px 8px;text-align:center">224.3</td><td style="padding:4px 8px;text-align:center"><b>60.4 (+19%)</b></td></tr>
<tr><td style="padding:4px 8px">Cloud $B / margin</td><td style="padding:4px 8px;text-align:center">19.2</td><td style="padding:4px 8px;text-align:center">26.3</td><td style="padding:4px 8px;text-align:center">33.1</td><td style="padding:4px 8px;text-align:center">43.2</td><td style="padding:4px 8px;text-align:center">58.7</td><td style="padding:4px 8px;text-align:center"><b>20.0 (+63%) · 33%</b></td></tr>
<tr style="background:#f5f7fa"><td style="padding:4px 8px">Op margin %</td><td style="padding:4px 8px;text-align:center">30.6</td><td style="padding:4px 8px;text-align:center">26.5</td><td style="padding:4px 8px;text-align:center">27.4</td><td style="padding:4px 8px;text-align:center">32.1</td><td style="padding:4px 8px;text-align:center">32.0</td><td style="padding:4px 8px;text-align:center">36.1</td></tr>
<tr><td style="padding:4px 8px">EPS adj $ (marks stripped)</td><td style="padding:4px 8px;text-align:center">5.36</td><td style="padding:4px 8px;text-align:center">4.41</td><td style="padding:4px 8px;text-align:center">5.67</td><td style="padding:4px 8px;text-align:center">7.37</td><td style="padding:4px 8px;text-align:center">9.08</td><td style="padding:4px 8px;text-align:center">core ~$2.76 (GAAP $5.11 incl. +$2.35 Anthropic mark)</td></tr>
<tr style="background:#f5f7fa"><td style="padding:4px 8px">Capex $B</td><td style="padding:4px 8px;text-align:center">24.6</td><td style="padding:4px 8px;text-align:center">31.5</td><td style="padding:4px 8px;text-align:center">32.3</td><td style="padding:4px 8px;text-align:center">52.6</td><td style="padding:4px 8px;text-align:center">91.4</td><td style="padding:4px 8px;text-align:center"><b>35.7 (+107%); FY26 guide $180-190B RAISED</b></td></tr>
<tr><td style="padding:4px 8px">FCF $B</td><td style="padding:4px 8px;text-align:center">67.0</td><td style="padding:4px 8px;text-align:center">60.0</td><td style="padding:4px 8px;text-align:center">69.5</td><td style="padding:4px 8px;text-align:center">72.7</td><td style="padding:4px 8px;text-align:center">73.4</td><td style="padding:4px 8px;text-align:center">—</td></tr>
<tr style="background:#f5f7fa"><td style="padding:4px 8px">Search query share % (Statcounter)</td><td style="padding:4px 8px;text-align:center">92</td><td style="padding:4px 8px;text-align:center">92</td><td style="padding:4px 8px;text-align:center">93</td><td style="padding:4px 8px;text-align:center">89</td><td style="padding:4px 8px;text-align:center">86</td><td style="padding:4px 8px;text-align:center">—</td></tr></table>
<p style="font-size:11px;color:#666;margin:2px 0 10px">Sources: 10-K 2021-25 + Q1-2026 8-K; query share = Statcounter (directional third-party). Adjusted basis strips equity-stake marks (Q1-26: $36.9B unrealized gain, primarily the ~14% Anthropic stake = +$28.7B NI / +$2.35 EPS — GAAP NI +81% is NOT an operating number).</p>

<h4 style="color:#1E3A5F;font-size:14px;margin:18px 0 8px;font-weight:700">7.2 Unit economics + benchmarks</h4>
<p>The two engines run opposite unit economics. <b>Ads:</b> a marginal search query is near-zero marginal cost against an auction that reprices in real time — the ~32% consolidated opm UNDERSTATES the ads margin because Cloud (now 33% margin, was dilutive for a decade) and Other Bets sit inside it; the AI question is whether an AI-answered query keeps that structure (generation costs real compute) — the tokens-per-dollar curve does the work the auction used to do alone. <b>Cloud:</b> capex-funded capacity sold as consumption — the 17.8%→33% margin walk in four quarters is what operating leverage looks like when a $462B backlog lands on infrastructure already built. Benchmarks: capex/revenue Q1-26 ~32% (GOOGL) vs META ~35% vs MSFT ~23-40% run-rate — the whole cohort is running the same experiment; GOOGL is the only one whose AI capex feeds BOTH an ads engine and a cloud P&amp;L. The watch-list: paid-clicks growth (+13% per the repo note — verify vs 10-Q before citing), Cloud backlog conversion, and the Search-share-vs-search-REVENUE divergence (share 92→86 while revenue accelerates — the perimeter is changing, not the franchise, so far).</p>

<h4 style="color:#1E3A5F;font-size:14px;margin:18px 0 8px;font-weight:700">7.3 The engagement ledger — what is actually disclosed</h4>
<p>Alphabet is the LEAST KPI-transparent of the ad platforms: no MAU/DAU, no ARPU, no query counts — the disclosed engagement set is <b>paid clicks / cost-per-click indices</b> (10-Q), <b>~350M paid subscriptions</b> (the Subscriptions line's only volume metric), YouTube's #1 position in US streaming watch time (Nielsen-based claim), and the third-party Statcounter query-share series (92→86 over four years — directional, and increasingly a perimeter artifact as commercial queries migrate to Amazon and conversational queries to assistants). The honest operational read: for the ads engine you track the REVENUE decomposition (clicks × CPC by property, from the 10-Q) because Google gives you nothing upstream of it; for Cloud you track backlog ($462B, ~2x QoQ) and the margin walk; for the AI transition you track the ONE number Google now publishes willingly — AI-solutions growth inside Cloud (~800% per the Q1 slides, transcript-verify) — and treat everything else (Gemini MAU claims, Overviews engagement) as [MGMT] narrative until it lands in a filed line. This disclosure asymmetry is itself information: the company discloses where it is winning (Cloud) and aggregates where it is defending (Search engagement).</p>`,

    management: `
<p>Alphabet's leadership has been highly stable. <b>Sundar Pichai has been CEO since 2015</b> (11 years) — one of the longer big-cap tech CEO tenures. Founders Page and Brin stepped back from operations in 2019 but retain ~6% economic stake combined and ~51% voting power via Class B.</p>

<h4 style="color:#1E3A5F;font-size:14px;margin:18px 0 8px;font-weight:700">8.1 Top Management</h4>

<table style="width:100%;font-size:12px;border-collapse:collapse;margin:10px 0">
<thead style="background:#F4F8FC;border-bottom:2px solid #1E3A5F">
<tr><th style="text-align:left;padding:7px 9px">Name</th><th style="text-align:left;padding:7px 9px">Role</th><th style="text-align:left;padding:7px 9px">Since</th><th style="text-align:left;padding:7px 9px">Background</th></tr>
</thead>
<tbody>
<tr><td style="padding:7px 9px;font-weight:600">Sundar Pichai</td><td style="padding:7px 9px">CEO (Alphabet + Google)</td><td style="padding:7px 9px">2015 (Google), 2019 (Alphabet)</td><td style="padding:7px 9px">IIT Kharagpur + Stanford + Wharton. Joined Google 2004. Led Chrome, Android. Compensation FY25 ~$226M (RSU-heavy)</td></tr>
<tr><td style="padding:7px 9px;font-weight:600">Ruth Porat</td><td style="padding:7px 9px">President & CIO (former CFO)</td><td style="padding:7px 9px">CFO 2015-2023, President 2023→</td><td style="padding:7px 9px">Wharton + LSE. Ex-Morgan Stanley CFO. Architect of capital discipline + buyback program</td></tr>
<tr><td style="padding:7px 9px;font-weight:600">Anat Ashkenazi</td><td style="padding:7px 9px">CFO</td><td style="padding:7px 9px">Jul/2024</td><td style="padding:7px 9px">Hebrew U + Brandeis MBA. Ex-Eli Lilly CFO. Replaced Porat. Disciplined operator</td></tr>
<tr><td style="padding:7px 9px;font-weight:600">Demis Hassabis</td><td style="padding:7px 9px">CEO of Google DeepMind</td><td style="padding:7px 9px">2023 (consolidation)</td><td style="padding:7px 9px">Cambridge + UCL. DeepMind founder (2010, acquired by Google 2014). Nobel Chemistry 2024 (AlphaFold). Leads AI strategy</td></tr>
<tr><td style="padding:7px 9px;font-weight:600">Larry Page + Sergey Brin</td><td style="padding:7px 9px">Co-Founders + Board members</td><td style="padding:7px 9px">1998</td><td style="padding:7px 9px">Stepped back from operating roles in 2019. Still hold ~51% voting via Class B</td></tr>
</tbody>
</table>

<p style="font-size:11px;color:#6B7280;margin-top:6px;font-style:italic">Source: Alphabet Proxy Statement DEF 14A 2025.</p>

<h4 style="color:#1E3A5F;font-size:14px;margin:18px 0 8px;font-weight:700">8.2 Pichai Era Track Record (2015 → present)</h4>

<ul style="margin:6px 0 10px 22px;line-height:1.7">
<li><b>Revenue:</b> $75B → $403B = +438%</li>
<li><b>Operating income:</b> $19B → $129B = +566%</li>
<li><b>Net income (adj):</b> $16B → $110B = +574%</li>
<li><b>Stock price:</b> $33 (split-adj 2015) → $388 (May 2026) = +1075% (~25% CAGR)</li>
<li><b>Market cap:</b> $450B → $4.66T = +935%</li>
<li><b>ROIC:</b> 34% (2015) → 46% (FY25) — Damodaran v2 methodology</li>
</ul>

<h4 style="color:#1E3A5F;font-size:14px;margin:18px 0 8px;font-weight:700">8.3 Ownership Structure + Top 5 Shareholders</h4>

<p>Alphabet has <b>three share classes</b> (A: 1 vote, B: 10 votes super-voting held by founders, C: 0 votes). Total ~12.13B shares diluted.</p>

{{SHAREHOLDERS}}

<p><b>Comments:</b></p>
<ul style="margin:6px 0 10px 22px;line-height:1.7">
<li><b>Page + Brin together control ~51% of voting power</b> via Class B shares despite holding only ~6% of economic stake. Effectively makes Alphabet a founder-controlled company.</li>
<li>Top 3 institutional (Vanguard, BlackRock, State Street) = ~17% of economic equity — index concentration typical for mega caps.</li>
<li>Pichai has small stake (~0.03%); compensation is mostly RSUs vesting over multiple years.</li>
</ul>

<h4 style="color:#1E3A5F;font-size:14px;margin:18px 0 8px;font-weight:700">8.4 Management alignment &mdash; compensation &amp; ownership</h4>
<p><b>Compensation structure:</b> Pichai is a <b>professional (non-founder) CEO</b> paid the way most US mega-cap leaders are &mdash; a token base salary (~$2M) with the overwhelming majority (&gt;95%) of pay delivered in equity. His large biennial Google Stock Unit (GSU) grants are <b>split between time-based GSUs and performance-based GSUs (PSUs)</b>, the latter conditioned on Alphabet's relative total shareholder return (TSR) vs. the S&amp;P 100 over a three-year period &mdash; so the headline ~$226M figure is largely contingent and only realized if the stock performs. <b>Skin in the game:</b> Pichai's personal economic stake is small (~0.03%), but the real alignment lever is the <b>founders</b> &mdash; Page and Brin hold ~6% of the economics yet ~51% of the vote via Class B super-voting, so the people who built the company still control it. <b>My read:</b> the comp plan is sound (mostly equity, with a genuine performance/TSR gate), and founder voting control aligns the controlling minds with long-term value &mdash; <b>well-aligned</b>, with the usual caveat that minority holders have little governance leverage given the dual-class structure.</p>`,

    business_model: `
<p>Alphabet has a relatively concentrated business model compared to other Big Tech — ~75% advertising, ~12% cloud, ~10% subscriptions/devices, ~3% other bets. Different revenue types have different economics:</p>

<h4 style="color:#1E3A5F;font-size:14px;margin:18px 0 8px;font-weight:700">9.1 Revenue Type Mix FY25</h4>

<table style="width:100%;font-size:12px;border-collapse:collapse;margin:10px 0">
<thead style="background:#F4F8FC;border-bottom:2px solid #1E3A5F">
<tr><th style="text-align:left;padding:7px 9px">Type</th><th style="text-align:right;padding:7px 9px">~$B</th><th style="text-align:right;padding:7px 9px">% Revenue</th><th style="text-align:left;padding:7px 9px">Characteristic</th></tr>
</thead>
<tbody>
<tr><td style="padding:7px 9px">Advertising (Search + YouTube + Network)</td><td style="text-align:right;padding:7px 9px">~295</td><td style="text-align:right;padding:7px 9px">75%</td><td style="padding:7px 9px">CPC/CPM auction; high margin (Search ~42% op margin); cyclical</td></tr>
<tr><td style="padding:7px 9px">Cloud (GCP + Workspace)</td><td style="text-align:right;padding:7px 9px">~59</td><td style="text-align:right;padding:7px 9px">15%</td><td style="padding:7px 9px">Consumption + subscription; op margin inflected through FY25 (17.8% 1Q &rarr; 30.1% 4Q; 33% 1Q26)</td></tr>
<tr><td style="padding:7px 9px">Subscriptions, Platforms, Devices</td><td style="text-align:right;padding:7px 9px">~48</td><td style="text-align:right;padding:7px 9px">12%</td><td style="padding:7px 9px">YouTube Premium, YouTube TV, Pixel, Play Store</td></tr>
<tr><td style="padding:7px 9px">Other Bets (Waymo, Verily, etc.)</td><td style="text-align:right;padding:7px 9px">~1.5</td><td style="text-align:right;padding:7px 9px">0.4%</td><td style="padding:7px 9px">Loss-making; option value only</td></tr>
</tbody>
</table>

<p style="font-size:11px;color:#6B7280;margin-top:6px;font-style:italic">Source: Alphabet 10-K FY25 + analyst estimates for breakdown.</p>

<h4 style="color:#1E3A5F;font-size:14px;margin:18px 0 8px;font-weight:700">9.2 Capital Allocation FY25</h4>

{{CAPITALBREAKDOWN}}

<p><b>Capital allocation framework:</b></p>
<ul style="margin:6px 0 10px 22px;line-height:1.7">
<li><b>Step 1 — Capex in AI infra + Cloud:</b> $91B in FY25 (~50% of OCF). FY26E ~$180-190B (110%+ of OCF). Largest capital pool.</li>
<li><b>Step 2 — M&A opportunistic:</b> ~$30B FY26 — driven by Wiz acquisition ($29.5B closed 1Q26, cybersecurity vertical). Other deals: small bolt-ons. See §10.7 CSU for cumulative M&A history.</li>
<li><b>Step 3 — Buybacks + Dividends:</b> $74B in FY25 (101% of $73B FCF — partially debt-funded). Diluted share count from 13.16B (FY22) to 12.13B (FY25) = <b>-7.8%</b>. Dividend program started Apr/2024.</li>
<li><b>Step 4 — Dividends (started 2024):</b> $0.20/quarterly, yield ~0.5%.</li>
</ul>

<p><b>FCF returned to shareholders FY25:</b> ~$70B / $75B FCF = <b>93%</b>. Generous but well-funded by OCF growth.</p>`,

    financeiro: `
<p>Condensed financial summary, 16 years of data (2010-2025).</p>

<h4 style="color:#1E3A5F;font-size:14px;margin:18px 0 8px;font-weight:700">10.1 Revenue Trajectory by Segment</h4>

{{SEGCAGR}}

{{CHART:ic-rev-seg}}
{{CHART:ic-rev-mix}}

<h4 style="color:#1E3A5F;font-size:14px;margin:18px 0 8px;font-weight:700">10.2 Geographic Mix</h4>

{{CHART:ic-geo}}

<h4 style="color:#1E3A5F;font-size:14px;margin:18px 0 8px;font-weight:700">10.3 Margins</h4>

{{CHART:ic-gm}}
{{CHART:ic-opex}}
{{CHART:ic-opm}}
{{CHART:ic-capex}}

<p><b>Pattern:</b></p>
<ul style="margin:6px 0 10px 22px;line-height:1.7">
<li><b>Gross margin</b> stable in 55-58% range — auction model with limited TAC scaling.</li>
<li><b>OpEx/revenue</b> fell as scale leveraged out S&M and G&A; R&D remained 11-13% of revenue.</li>
<li><b>Operating margin</b> rose from 25% (2017 floor) to 32% (FY25) under Pichai discipline + Year of Efficiency.</li>
<li><b>Capex/Revenue:</b> ~10% sustained for years; <b>jumped to 23% in 2025</b> and FY26E ~47%. Largest profile shift in 20 years.</li>
</ul>

<h4 style="color:#1E3A5F;font-size:14px;margin:18px 0 8px;font-weight:700">10.4 Leverage Evolution</h4>

<p><b>Net Debt</b> (consistent with IC framework v2): −Net Cash + Operating Lease + Finance Lease + TCJA §965 payable. GOOGL has <b>small finance leases</b> ($0.2-2.5B, mostly offices) and §965 fully paid by FY25. <b>EBITDA adjusted</b> for EU antitrust fines FY17-FY19 (Shopping €2.42B + Android €4.34B + AdSense €1.49B = ~$9.5B cumulative), FY22 office space + severance ($2.1B), FY23 12k layoff ($2.6B), FY24 DOJ legal accrual ($1.7B est). Reality Labs / SBC NOT adjusted. Negative Net Debt = net cash position.</p>

{{CHART:ic-leverage}}

<p><b>Leverage trajectory:</b></p>
<ul style="margin:6px 0 10px 22px;line-height:1.7">
<li><b>Permanently net cash for 12+ years (FY14-FY25)</b> — peak −2.9x EBITDA in FY16 ($86B net cash on $30B EBITDA). Conservative balance sheet sustained throughout despite massive M&A capacity (declined most opportunities).</li>
<li><b>Steady de-leveraging FY16 → FY25</b> — ratio moved from −2.9x to −0.4x as EBITDA grew 5.5x while cash buildup slowed. Mix of buyback acceleration ($346B over 10 years) + 2024-2025 AI capex consumed cash faster than generation.</li>
<li><b>FY25 first major debt issuance</b> — $35B in two tranches (April + October 2025) to fund AI capex. LT debt jumped from $11B → $47B. Despite this, GOOGL remains deeply net cash (−$60B Net Debt vs +$163B EBITDA → −0.37x).</li>
<li><b>Capacity remains huge</b> — net debt $60B negative vs investment-grade threshold (~3x EBITDA): GOOGL could take on ~$500B incremental debt without crossing 3x ratio. AI infra wallet is enormous.</li>
<li><b>Mostly operating leases</b> — finance lease just $2.5B FY25 (vs MSFT $46B) — GOOGL owns its data centers via PP&E direct capex. Operating lease at $16B is office space (NYC, MTV, Sunnyvale, London) + colos.</li>
</ul>

<h4 style="color:#1E3A5F;font-size:14px;margin:18px 0 8px;font-weight:700">10.5 Invested Capital as % of Revenue — 10-year history</h4>

<p>This table decomposes invested capital (IC) into asset-side components as % of current-year revenue, using the <b>average</b> of prior and current year-end balances. <b>ROU assets are folded into PP&E</b> and <b>lease liabilities folded into debt on the funding side</b>. <b>Non-marketable equity investments are excluded</b> (non-operating financial). <b>Others</b> captures deferred tax + other long-term operating items as the residual that closes the identity <b>IC = WK + (PP&E+ROU) + Intang + GW + Others = Equity − Net Cash − Eq Inv + Lease Liab</b>. Others IS part of IC and IS the denominator used in ROIC.</p>

{{ICPCT}}

<p><b>Key takeaways from the 10-year trajectory (2015 → 2025):</b></p>
<ul style="margin:6px 0 10px 22px;line-height:1.7">
<li><b>IC rose from 53% → 60% of revenue</b> (+7pp) — modest overall increase. But <b>IC ex-Goodwill jumped from 32% → 52%</b> (+20pp), telling a much sharper story: <b>the organic operating capital base nearly doubled</b> as % of revenue.</li>
<li><b>Goodwill collapsed from 21% → 8%</b> (−13pp) — revenue scaled ~5x in 10 years while M&A goodwill grew only ~2x. <b>Organic compounder confirmed</b>. Wiz closed in 1Q26 for $29.5B (cybersecurity acquisition) — first material M&A in years; will add ~6-8pp to goodwill/IC ratio.</li>
<li><b>PP&E (with ROU) jumped from 35% → 49%</b> (+14pp) — the AI infrastructure build-out (2024-2025) dominated capital deployment. ~45% of this is the bare PP&E line; ~4% is ROU (offices + data center leases on-BS post-2019).</li>
<li><b>Intangibles tiny (0-1%)</b> after Motorola intangibles fully amortized by 2020. Pure intangibles are immaterial for GOOGL — almost all "intangible" value is in goodwill.</li>
<li><b>Working capital tight at 4-8%</b> — auction ad model has light WC needs; large accrued compensation (RSU vesting) partially offsets receivables growth.</li>
<li><b>Others ranges −26% to −2%</b> — negative because GOOGL has material deferred tax liabilities net of assets, plus other long-term operating liabilities. <b>Magnitude shrinks dramatically</b> from −26% in 2020 to −2% in 2025 as the operating asset base (mainly PP&E) caught up. <b>The 2025 Others at −2% indicates clean reconciliation</b> — virtually all IC is explained by the 4 main lines.</li>
</ul>

<h4 style="color:#1E3A5F;font-size:14px;margin:18px 0 8px;font-weight:700">10.6 ROIC and ROE — Reported vs. Ex-Goodwill</h4>

<p><b>Methodology:</b></p>
<ul style="margin:6px 0 10px 22px;line-height:1.7">
<li><b>Invested Capital</b> (Damodaran v2 funding-side) = Equity − Net Cash − Eq Investments + Op Lease + Finance Lease + TCJA §965 payable. All debt-equivalents included; DTA/DTL and UTPs ignored per framework.</li>
<li><b>NOPAT</b> = Op Income × (1 − adjusted effective tax rate). FY17 normalized from reported 53.4% (TCJA $9.9B one-time) to 19.0%; other years use reported effective.</li>
<li><b>Denominator</b>: average of prior year-end and current year-end IC.</li>
<li><b>Both reported and ex-goodwill</b> shown. Goodwill captures M&A premium (mostly Motorola FY12 + small bolt-ons).</li>
</ul>

{{CHART:ic-roic}}
{{CHART:ic-roe}}

<p><b>FY25 readings (Damodaran v2):</b></p>
<ul style="margin:6px 0 10px 22px;line-height:1.7">
<li><b>NOPAT FY25:</b> $129.0B × (1 − 16.8%) = $107.4B (effective tax rate; FY25 GAAP NI $132.2B incl. equity-stake gains adjusted out for operating analysis)</li>
<li><b>ROIC reported:</b> 46.4% (NOPAT / avg IC $252B) — slight decline vs FY24 (45.9%) as $35B debt issuance bumped IC base.</li>
<li><b>ROIC ex-Goodwill:</b> 52.7% (NOPAT / avg IC ex-GW $222B) — gap of <b>6pp</b> = smallest in Big Tech alongside META. GOOGL has only $30B goodwill (~$10B Motorola + small bolt-ons).</li>
<li><b>ROE FY25:</b> ~30% (NI / avg(Equity)). Compressed by retained earnings + $35B debt now financing IC growth.</li>
</ul>

<p><b>Historical trajectory:</b></p>
<ul style="margin:6px 0 10px 22px;line-height:1.7">
<li><b>FY10-FY14 (legacy methodology, ~14-20%):</b> NOPAT/avg(Equity) with effective tax rate. GOOGL's equity base grew faster than NOPAT in early years; legacy ROIC understates true operating return (cash hoard inflated equity denominator).</li>
<li><b>FY15-FY18 (33-40%):</b> First years of new methodology. ROIC stabilized at 33-40% as Cloud build-out began absorbing capital and operating leverage scaled.</li>
<li><b>FY19-FY20 (35-37%):</b> Modest compression during ASC 842 transition + heavy data center expansion.</li>
<li><b>FY21 spike (59%):</b> Post-COVID demand boosted NOPAT 76% YoY while IC grew only 9% — operating leverage at its peak. Not representative of steady-state.</li>
<li><b>FY22-FY25 (44-47%):</b> Ad slowdown FY22 + AI capex acceleration FY23-FY25 reset IC base. <b>FY25 ROIC 46%</b> reflects new AI-era capital intensity — still extraordinary.</li>
</ul>

<p><i>Editorial: the 6pp gap between ROIC reported and ROIC ex-Goodwill confirms GOOGL is an <b>organic compounder</b> — Search, YouTube, and Cloud — not M&A-built. Motorola FY12 ($12.5B paid, mostly written off in 2014 sale to Lenovo) was the only large deal until Wiz ($29.5B, closed 1Q26). Compare with MSFT 21pp gap (LinkedIn/Activision/Nuance) or META 7pp gap (WhatsApp). Wiz will widen GOOGL gap by 2-3pp in FY26 once amortization flows through.</i></p>

<h4 style="color:#1E3A5F;font-size:14px;margin:18px 0 8px;font-weight:700">10.7 Cash Sources and Uses — 10-year reconciliation</h4>

<p>This table decomposes Alphabet's free cash flow generation and capital allocation over the last 10 years (2016–2025), reconciling sources to uses. <b>Maintenance FCF</b> is adjusted net income — the recurring earning power. <b>Organic growth capex</b> (capex above replacement D&A) and <b>working capital changes</b> are the cash deployed into growing the business. <b>SBC expense</b> is added back as non-cash. <b>Others</b> closes the equation against actual cash deployment.</p>

{{CASHSOURCESUSES}}

<p><b>Key takeaways from the 10-year picture:</b></p>
<ul style="margin:6px 0 10px 22px;line-height:1.7">
<li><b>Total maintenance FCF $544B</b> across the decade — the core earning power. <b>Average $54B/year</b> growing from $19B (2016) to $110B (2025) = ~6x in 10 years (~19% CAGR).</li>
<li><b>Organic growth capex accelerated dramatically</b>: total $202B deployed, but 65% of that came in just the last 3 years (2023-2025 = $128B). 2025 alone is $70B — the AI infrastructure inflection.</li>
<li><b>Buybacks dominate capital return</b>: $346B in 10 years vs. only $17B in dividends (started Apr 2024). The cumulative buyback is greater than total acquisitions over decades.</li>
<li><b>Acquisitions remained small</b> ($21B total over 2016-2025, &lt;4% of FCF generation) — consistent with Alphabet being an organic compounder, not M&A-driven. <b>Wiz closed in 1Q26 for $29.5B</b> (funded partly via $31.1B senior notes issuance) — largest single deal in GOOGL history, will reset acquisitions line FY26.</li>
<li><b>2022 was the only year of negative net debt decline</b> (cash position dropped $26B) — the post-COVID ad slowdown + first major buyback acceleration. Recovered immediately in 2023.</li>
<li><b>"Others" stays small (avg -$1.2B/year)</b> validating the reconciliation. Outliers (2017 TCJA tax, 2020 equity investment gains, 2022 equity losses) explainable; 2024-2025 persistently negative warrants closer look — possibly Wiz escrow.</li>
</ul>`,

    riscos: `
<p>The material risks to the Alphabet thesis today, ranked by probability × impact:</p>

<h4 style="color:#1E3A5F;font-size:14px;margin:18px 0 8px;font-weight:700">11.1 Risk AI Disruption of Search</h4>
<p><b>Probability: Medium / Impact: High</b></p>
<p>The biggest existential question: will generative AI (ChatGPT, Perplexity, Claude) cannibalize traditional Search queries? My base case is that Google maintains share because (1) integrated Search + AI Overviews + Gemini delivers strong UX; (2) distribution moat (Chrome, Android, Safari deal); (3) advertising monetization model is hard to replicate. But bear case is that 20-30% of high-intent queries migrate to AI assistants in 3-5 years, compressing Search margin materially.</p>
<p><b>The other side of the same coin — Google is both disrupted AND disruptor.</b> I think it is a mistake to frame Google's AI-search exposure purely as a threat. In the high-commercial-intent verticals (travel, shopping, local), Google's AI Overviews plus its vertical surfaces — Google Travel / "Travel Mode" in Gemini, Google Shopping, and increasingly agentic answers that complete a task rather than just link out — make Google a powerful <b>demand-generation disintermediation force</b> against the aggregators that sit between the user and the merchant. That is exactly the channel-side risk that names like Booking and Expedia rank as their single biggest threat, and it is the same intent-monetization machine that has always been Google's core franchise. So even as ChatGPT/Perplexity chip at the top of Google's funnel, Google is itself doing to the OTAs and vertical marketplaces what those assistants are trying to do to Google — which is why I weight the net disruption risk lower than the bear narrative implies.</p>

<h4 style="color:#1E3A5F;font-size:14px;margin:18px 0 8px;font-weight:700">11.2 Risk — Antitrust, TWO separate cases (status re-checked Jul-2-2026)</h4>
<p><b>Search (DC, Mehta) — Probability now LOWER / Impact: Medium.</b> Liability Aug-2024; the remedies opinion REJECTED Chrome divestiture and allowed continued (non-exclusive) default payments — the ~$20B/yr Apple deal SURVIVES; data-sharing/syndication remedies are ALREADY IN EFFECT; final judgment Dec-5-2025. Now on appeal BOTH ways (Google opening brief May-22-2026; DOJ + 38 states cross-appealed Feb-3-2026 seeking more); oral args expected late-2026/early-2027, SCOTUS possibly 2028. The worst outcomes were priced out at the remedies opinion; the cross-appeal keeps a tail.</p>
<p><b>Ad tech (EDVA, Brinkema) — Probability: High that SOMETHING lands / Impact: Medium (Network line ~7.5% of revenue).</b> Liability Apr-2025 (DFP + AdX monopolies); remedies trial wrapped Nov-2025; <b>the remedies ruling is STILL PENDING as of early Jul-2026</b> (the judge's own Mar-31 target slipped; court observers put mid-2026 as the realistic window). The live range runs from conduct remedies (server-to-server interop, auction-logic opening) to an AdX/DFP divestiture held in reserve. This is the case that touches a P&amp;L line directly — the $30.4B Network segment — though it is the lowest-margin, already-declining ad line. Plus the EC's Dec-2025 investigation into AI use of publisher content (input-side tail).</p>

<h4 style="color:#1E3A5F;font-size:14px;margin:18px 0 8px;font-weight:700">11.3 Risk AI Capex without Cap Recovery</h4>
<p><b>Probability: Medium / Impact: High</b></p>
<p>Capex of $91B (FY25) → $185B (FY26E) without proportional revenue ramp would compress FCF for years. Bull case: AI workloads + Cloud backlog deliver ROIC >20% on incremental capex. Bear case: AI commoditization (Llama, DeepSeek) erodes pricing power, leaving expensive infra without high-margin revenue.</p>

<h4 style="color:#1E3A5F;font-size:14px;margin:18px 0 8px;font-weight:700">11.4 Risk Retail Media Share Gain</h4>
<p><b>Probability: High / Impact: Medium</b></p>
<p>Amazon Ads ($60B+) and Walmart Connect capture purchase intent before Search. Could compress Search YoY growth by 200-300bps over 3-5 years as performance budgets migrate.</p>

<h4 style="color:#1E3A5F;font-size:14px;margin:18px 0 8px;font-weight:700">11.5 Risk EU Regulation</h4>
<p><b>Probability: High / Impact: Medium</b></p>
<p>EU DMA in force; multiple investigations (App Store-equivalent for Play Store, Search self-preferencing, news/publisher payments). Cumulative fines >$10B over 10 years. Material but absorbable.</p>

<h4 style="color:#1E3A5F;font-size:14px;margin:18px 0 8px;font-weight:700">11.6 Risk Macro / Ad Cyclicality</h4>
<p><b>Probability: Medium / Impact: Medium</b></p>
<p>~75% of Google revenue is advertising. In deep recession, ad spend falls 5-10% more than GDP. Search is more resilient than YouTube/Network because of intent + measurable ROI, but no segment is immune.</p>`,

    valuation: `
<p><b>In May 2026</b>, GOOGL trades at <b>$387.66</b> (May 20), market cap <b>$4.66T</b>, EV ~$4.58T (net of <b>$78B gross net cash</b>; lease-adjusted net cash $60B per §10.5 leverage framework). Approximately <b>12.13B</b> shares diluted (across A + B + C classes).</p>

<h4 style="color:#1E3A5F;font-size:14px;margin:18px 0 8px;font-weight:700">12.1 Forward Multiples (FY+1 = 2026)</h4>

<table style="width:100%;font-size:13px;border-collapse:collapse;margin:10px 0">
<thead style="background:#F4F8FC;border-bottom:2px solid #1E3A5F">
<tr><th style="text-align:left;padding:8px 9px">Metric</th><th style="text-align:right;padding:8px 9px">2026E</th><th style="text-align:right;padding:8px 9px">Multiple</th><th style="text-align:right;padding:8px 9px">vs. 5Y Avg</th></tr>
</thead>
<tbody>
<tr><td style="padding:8px 9px">Revenue ($B)</td><td style="text-align:right;padding:8px 9px">486</td><td style="text-align:right;padding:8px 9px">EV/Sales <b>9.4x</b></td><td style="text-align:right;padding:8px 9px">7.0x — premium</td></tr>
<tr><td style="padding:8px 9px">EBITDA ($B, est)</td><td style="text-align:right;padding:8px 9px">188</td><td style="text-align:right;padding:8px 9px">EV/EBITDA <b>24.4x</b></td><td style="text-align:right;padding:8px 9px">17x — premium</td></tr>
<tr><td style="padding:8px 9px">EPS adj ($)</td><td style="text-align:right;padding:8px 9px">14.17</td><td style="text-align:right;padding:8px 9px">P/E <b>27.4x</b></td><td style="text-align:right;padding:8px 9px">23.5x — modest premium</td></tr>
<tr><td style="padding:8px 9px">FCF ($B, est)</td><td style="text-align:right;padding:8px 9px">~25</td><td style="text-align:right;padding:8px 9px">P/FCF <b>~185x</b></td><td style="text-align:right;padding:8px 9px">capex peak distortion</td></tr>
</tbody>
</table>

<p style="font-size:11px;color:#6B7280;margin-top:6px;font-style:italic">Source: FMP analyst-estimates consensus (37 analysts on Rev, 39 on EPS); EBITDA = FMP ebitAvg + D&A est $30B; FCF est $25B (OCF ~$200B − capex $185B guide). FCF FY26E penalized by capex peak; should rebound 2027-28. Note: FMP <code>ebitAvg</code> for forecast years is derived from rev × margin, not independent consensus (see Valuation tab footer).</p>

<h4 style="color:#1E3A5F;font-size:14px;margin:18px 0 8px;font-weight:700">12.2 Reading the Multiples</h4>

<p>P/E <b>27.4x</b> for FY26E consensus EPS $14.17 (+33% YoY from FMP base, but +56% vs our adj $9.08 FY25 — see Valuation tab for apples-to-apples treatment). EV/EBITDA <b>24x</b> on FY26E (vs 10y avg ~17x) is a clear premium reflecting AI thesis. P/FCF is distorted by FY26E capex peak ($185B guide vs OCF ~$200B = thin FCF) — normalized post-2027 would put multiple at ~30-40x.</p>

<h4 style="color:#1E3A5F;font-size:14px;margin:18px 0 8px;font-weight:700">12.3 Scenarios (May 2027)</h4>

<table style="width:100%;font-size:13px;border-collapse:collapse;margin:10px 0">
<thead style="background:#F4F8FC;border-bottom:2px solid #1E3A5F">
<tr><th style="text-align:left;padding:8px 9px;width:80px">Scenario</th><th style="text-align:left;padding:8px 9px">What it takes</th></tr>
</thead>
<tbody>
<tr><td style="padding:8px 9px"><b>Bull</b></td><td style="padding:8px 9px">Search holds share + Cloud margin acceleration + DOJ light remedy + AI capex pays off, P/E 26x FY28E</td></tr>
<tr><td style="padding:8px 9px"><b>Base</b></td><td style="padding:8px 9px">Search +12% sustained, Cloud +30%, DOJ moderate remedy, P/E 22x FY28E</td></tr>
<tr><td style="padding:8px 9px"><b>Bear</b></td><td style="padding:8px 9px">AI cannibalizes Search +5pp share, DOJ forces Apple deal end ($-20B), P/E 18x</td></tr>
</tbody>
</table>

<p style="font-size:11px;color:#6B7280;margin-top:6px;font-style:italic">Source: analyst estimates.</p>

<p><b>Risk/reward:</b> asymmetric to upside but bear case meaningful (AI cannibalization + DOJ).</p>`,

    stock_history: `
<p>Alphabet IPO'd at $85 in August 2004 (Dutch auction). After two stock splits (2014 2-for-1, 2022 20-for-1), the split-adjusted IPO price is ~$2.13. An investor who bought at IPO and held until today (May 2026) has ~180x return = ~25% CAGR over 22 years.</p>

<h4 style="color:#1E3A5F;font-size:14px;margin:18px 0 8px;font-weight:700">13.1 Historical Quarterly Chart</h4>

{{STOCKCHART}}

<h4 style="color:#1E3A5F;font-size:14px;margin:18px 0 8px;font-weight:700">13.2 Identified Eras</h4>

{{STOCKERAS}}

<p><b>Pichai era (2015-present):</b> stock went from $33 (split-adj) to $388 (May 2026) = +1075%. Outperformed S&P by 6-7x.</p>`,

    conclusao: `
<div style="background:#F4F8FC;border-left:4px solid #1E3A5F;padding:12px 16px;margin:0 0 14px;font-size:13px">
<b>Alphabet (GOOGL) · May 2026</b> &nbsp;|&nbsp; Price <b>$387.66</b> &nbsp;|&nbsp; Mkt Cap <b>$4.66T</b> &nbsp;|&nbsp; EV <b>$4.58T</b>
</div>

<p><b>Bottom line — Marketweight.</b> Alphabet is the world's largest ad-funded internet ecosystem + a top-3 cloud hyperscaler + an AI platform with real optionality. Three legs support the thesis: <b>Search / YouTube / Network ads</b> at ~$295B revenue and 30-32% op margin form the cash engine (defensible through distribution scale, query data, and now AI integration); <b>Google Cloud</b> at +33% growth with a $462B backlog is the second leg inflecting on margin; and <b>AI-era optionality</b> (Waymo at ~500K rides/week, Gemini foundational models, YouTube creator economy) is the third. FY25 ROIC of <b>46%</b> remains best-in-class — evidence the model continues to scale capital-efficiently. The stock fully repriced after the Gemini + Cloud inflection in 2H25 — fair value, not the asymmetric setup I see in Meta or Amazon.</p>

<p style="font-size:12px;color:#4B5563;margin:10px 0 14px;border-left:3px solid #9CA3AF;padding-left:11px"><b>Management:</b> Sundar Pichai CEO since 2015 (Alphabet 2019) — steady operator who recovered the AI narrative with Gemini after an early stumble. No recent senior turnover. <b>Founders Page &amp; Brin retain ~51% voting via Class B supervoting shares</b> — strong founder alignment, limited public-shareholder say.</p>

<h4 style="color:#1E3A5F;font-size:14px;margin:14px 0 6px;font-weight:700">Scenarios (May 2027)</h4>

<table style="width:100%;font-size:13px;border-collapse:collapse;margin:6px 0">
<thead style="background:#F4F8FC;border-bottom:2px solid #1E3A5F">
<tr>
  <th style="text-align:left;padding:8px 9px;width:80px">Scenario</th>
  <th style="text-align:left;padding:8px 9px">What it takes</th>
</tr>
</thead>
<tbody>
<tr>
  <td style="padding:8px 9px"><b>Bull</b></td>
  <td style="padding:8px 9px">Search holds share + Cloud margin acceleration + DOJ light remedy + AI capex pays off, P/E 26x FY28E</td>
</tr>
<tr style="background:#FAFBFD">
  <td style="padding:8px 9px"><b>Base</b></td>
  <td style="padding:8px 9px">Search +12% sustained, Cloud +30%, DOJ moderate remedy, P/E 22x FY28E</td>
</tr>
<tr>
  <td style="padding:8px 9px"><b>Bear</b></td>
  <td style="padding:8px 9px">AI cannibalizes Search +5pp share + DOJ forces Apple deal end (−$20B), P/E 18x</td>
</tr>
</tbody>
</table>

<p style="font-size:11px;color:#6B7280;margin:4px 0 14px;font-style:italic">Full multiples table + scenario math in §10 Valuation. Forward P/E history with ±1σ bands in the Valuation tab.</p>

<p><b>Positioning — Marketweight, ~18-20% in a Big Tech portfolio.</b> Add on pullbacks below $320; trim above $480. Peer ranking May 2026: <b>Meta and Amazon are my top picks</b> (asymmetric upside); Google is fair; Microsoft is quality-at-premium; Apple is defensive-no-growth.</p>

<div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:12px">
<div>
<h4 style="color:#1E3A5F;font-size:13px;margin:0 0 6px;font-weight:700">Catalysts — in order of relevance to thesis</h4>
<ol style="margin:0 0 0 22px;line-height:1.65;font-size:12.5px">
<li><b>AI impact on Search has positive momentum</b> — the most important driver. Need to keep proving the Search franchise is well-defended (RPM holds, AI Overviews monetize, share doesn't bleed to ChatGPT/Perplexity).</li>
<li><b>Cloud growth + margin inflection</b> — second most important. Backlog at $462B is locked in; op margin hit 33% in 1Q26 (vs 17.8% a year ago) — the open question is whether that level is durable at scale.</li>
<li><b>YouTube re-acceleration</b> — AI in content generation should be a positive (lower creator production costs, more inventory, better recommendation/ad targeting). If YouTube stays at ~10% YoY, optionality stays muted.</li>
<li><b>DOJ remedy phase decision (2026)</b> — clears the regulatory overhang. Even a moderate outcome (no Apple deal end) re-rates the stock; harsh outcome is the bear case trigger.</li>
</ol>
</div>
<div>
<h4 style="color:#1E3A5F;font-size:13px;margin:0 0 6px;font-weight:700">Primary risks</h4>
<ul style="margin:0 0 0 18px;line-height:1.65;font-size:12.5px">
<li>DOJ outcome on Apple/Mozilla default search payments</li>
<li>AI-search disruption pace (Perplexity, ChatGPT Search adoption)</li>
<li>Retail media share gain compressing Search growth</li>
<li>Capex peak distortion to FY26E FCF (~$25B vs. $73B FY25)</li>
</ul>
</div>
</div>

<p style="font-size:11px;color:#6B7280;margin-top:14px;font-style:italic">Detailed analysis below — §1 History · §2 Business · §3-4 Markets (Ads/Cloud) · §5 Big Tech · §6 Management · §7 Model · §8 Financials · §9 Risks · §10 Valuation.</p>`,

    sources: 'SEC EDGAR 10-K filings 2010-2025 (Alphabet Inc.); Alphabet Investor Relations (abc.xyz/investor); transcripts Q1 2026 earnings call; eMarketer/MAGNA/GroupM (digital ad market sizing); Synergy Research Group (cloud market share); Yahoo Finance + Macrotrends (stock price); SEC 13F filings + Alphabet Proxy Statement 2025 (shareholders).'
  };
