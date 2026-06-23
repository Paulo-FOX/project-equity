window.EQ_ER = window.EQ_ER || {};
window.EQ_ER["SPCX"] = {
  "ticker": "SPCX",
  "name": "SpaceX",
  "quarter_label": "FY2025 + Q1'26 (IPO Initiation)",
  "reported": "IPO coverage initiation (Jun 2026) — reading the S-1: FY2025 revenue $18.7B (+33%), Connectivity/Starlink $11.4B (+50%) the profit engine ($4.4B segment op income), record capex $20.7B and a consolidated loss of −$4.9B (xAI's AI cash burn).",
  "header": {"price": 160.95, "mktcap": 2105000000000, "ev": 2118000000000, "fwd_pe": null},
  "kpis": [
    {"label": "REVENUE FY25", "value": "$18.7B", "sub": "+33% YoY"},
    {"label": "GROSS MARGIN", "value": "49.4%", "sub": "+6.5pp vs FY24"},
    {"label": "OP INCOME (GAAP)", "value": "−$2.6B", "sub": "flipped to a loss (xAI R&D)"},
    {"label": "NET LOSS", "value": "−$4.9B", "sub": "accum. deficit $41.3B"},
    {"label": "CAPEX", "value": "$20.7B", "sub": "FCF −$14B"},
    {"label": "STARLINK SUBS", "value": "8.9M", "sub": "+102% YoY"}
  ],
  "charts": {
    "trio": [
      {"label": "FY23", "rev": null, "oi": null, "ni": null},
      {"label": "FY24", "rev": 35, "oi": null, "ni": null},
      {"label": "FY25", "rev": 33, "oi": null, "ni": null}
    ],
    "gm": [["FY23", 41.2], ["FY24", 42.9], ["FY25", 49.4]],
    "opm": [["FY23", -33.7], ["FY24", 3.3], ["FY25", -13.9]]
  },
  "cagr": [
    {"label": "Total revenue", "c10": null, "c5": null, "c2": 34, "q": 33},
    {"label": "Connectivity/Starlink", "c10": null, "c5": null, "c2": 72, "q": 50},
    {"label": "Space/launch", "c10": null, "c5": null, "c2": 7, "q": 8},
    {"label": "AI (xAI/X)", "c10": null, "c5": null, "c2": 4, "q": 22}
  ],
  "callouts_html": [
    "The financials are a <b>recast</b> consolidating xAI (Feb 2026) and X (Mar 2025) as common control — EVERY period is a three-segment Space+AI conglomerate. Standalone rocket+Starlink SpaceX would be ~$15–16B in 2025.",
    "<b>No P/E</b>: loss-making, negative consensus EPS both years. Valuation via EV/Revenue + SOTP. <b>ROIC/ROE nulled</b> (equity distorted by the xAI consolidation: $2.6B→$34.5B)."
  ],
  "exec_html": "<p>The \"earnings\" here is the <b>IPO initiation</b> off the S-1 (CIK 0001181412, May 20 2026; S-1/A Jun 1). The story in one sentence: <b>the space business generates cash; AI consumes it</b>. FY2025 revenue $18.7B (+33%), with Connectivity/Starlink $11.4B (+50%) accounting for 61% of revenue and the only segment profit ($4.4B). Space/launch $4.1B (~breakeven, −$0.66B, as Starship is expensed). AI/xAI+X $3.2B but −$6.4B of segment op income — the source of the consolidated −$4.9B loss.</p><p>The jump in gross margin to 49.4% (high-margin Starlink scaling) was swallowed by R&D +150% ($8.6B, ~46% of revenue) in the xAI/Grok + Starship build, flipping op income to −$2.6B. Record capex of $20.7B (AI $0.5B→$5.6B→$12.7B; $7.7B in Q1'26 alone) drove FCF to −$14B and cash from $24.7B (YE25) to $15.9B (Mar'26) — the IPO is, in effect, a funding necessity.</p>",
  "operating_html": "<p><b>Connectivity/Starlink:</b> ~10M subscribers across 164 countries, ~9,600 satellites; blended consumer ARPU falling by design ($99→$81/mo) as it scales into lower-priced markets — the engine is volume × cadence. <b>Space:</b> ~170 launches in 2025 (~83% of global mass-to-orbit); 2,213 tons to orbit (+30%). <b>Starship:</b> 12 tests through May'26 (7 success / 5 failure), V3 debuted May'26. <b>AI:</b> advertising (X) + AI solutions/infra; ~$13B of AI capex is the big cash swing.</p>",
  "margins_table": {
    "cols": ["FY2023", "FY2024", "FY2025"],
    "rows": [
      {"label": "Revenue ($B)", "vals": ["10.39", "14.02", "18.67"], "yoy": "+33%"},
      {"label": "↳ Gross margin %", "vals": ["41.2%", "42.9%", "49.4%"], "yoy": "+6.5pp"},
      {"label": "Op margin % (GAAP)", "vals": ["−33.7%", "3.3%", "−13.9%"], "yoy": "−17.2pp"},
      {"label": "↳ Adj. EBITDA margin %", "vals": ["36.8%", "38.2%", "35.3%"], "yoy": "−2.9pp"},
      {"label": "↳ R&D % of revenue", "vals": ["20.3%", "24.7%", "46.3%"], "yoy": "+21.6pp"},
      {"label": "Net margin % (GAAP)", "vals": ["−44.6%", "5.6%", "−26.4%"], "yoy": "−32.0pp"},
      {"label": "Capex ($B)", "vals": ["4.42", "11.16", "20.74"], "yoy": "+86%"}
    ]
  },
  "margins_html": "<p>R&D jumped from ~25% to ~46% of revenue — the swing line that defines the loss. Positive adjusted EBITDA ($6.6B, ~35% of revenue) shows the space engine generating cash beneath the AI build; the gap between EBITDA+ and net loss− is all capex/non-cash/interest from the xAI consolidation.</p>",
  "guidance_html": "<p>The S-1 gives no formal guidance. On-screen references: FY26E revenue ~$26B (≈+39%), keeping negative consensus EPS both years. The case depends on: (i) Starlink compounding (subs ~10M→18M, DTC), (ii) Starship reaching cadence and lowering $/kg, and (iii) the xAI burn converging. At $160.95, the market pays ~113x FY25 sales / ~81x FY26E.</p>",
  "cc": {
    "headline_html": "<p>There is no results conference call — the event is the <b>IPO roadshow</b> (Goldman lead). The themes below are the framing from the S-1/A and the presentation, not verbatim quotes from an earnings call.</p>",
    "quotes": [
      "Stated mission (S-1): cut the cost of launch and \"make life multiplanetary\" — the framing that organizes all capital allocation.",
      "The recast consolidates xAI and X as common-control transactions — every historical period is a three-segment Space+AI conglomerate."
    ],
    "notes": [
      {"topic": "Why go public now", "html": "AI capex ($7.7B in Q1'26 alone) outruns operating cash; cash fell to $15.9B and debt rose to ~$29.1B (incl. a $20B bridge). The IPO (~$75B) is funding."},
      {"topic": "Control structure", "html": "Class B super-voting gives Musk ~85% of the vote on ~42% of the equity; Nasdaq \"controlled company\"; ~5% float."},
      {"topic": "Where the profit is vs the loss", "html": "Connectivity/Starlink profitable ($4.4B segment op income); AI/xAI loss-making (−$6.4B). Space ~breakeven (Starship expensed)."}
    ],
    "qa": [
      {"q": "Why is there no P/E?", "html": "Loss-making (−$4.9B FY25) and negative consensus EPS both years — the lens is EV/Revenue + SOTP, not P/E."},
      {"q": "Is the $28.5T TAM real?", "html": "~88% is software/AI framing imported from xAI. The genuine connectivity pool is ~$1.6T; the space economy is ~$600B today. Read it skeptically."},
      {"q": "What would justify the price above our SOTP?", "html": "Scarcity (~5% float) + index flow + near-flawless execution of Starlink/Starship/xAI. It is what the market pays (~1.6–2.6x base SOTP)."}
    ]
  },
  "thesis": {
    "core": "<p>A vertically integrated space monopoly (launch + Starlink) with a bolted-on, cash-burning AI segment. The launch moat (reuse → lower $/kg, ~83% of mass to orbit) is structural; Starlink is the profitable cash engine.</p>",
    "drivers": "<p>Starlink subs ~10M→18M + DTC; Starship V3 (>10x capacity, sub-$100/kg); government contracts; eventual monetization/containment of the xAI burn.</p>",
    "bear": "<p>The AI burn does not converge; Starship slips; Kuiper/China pressure ARPU; de-rating to a satcom multiple. Morningstar DCF ~$780B (~−63% vs first close) is the reference floor.</p>",
    "monitor": "<p>Starship test cadence; Starlink subs/ARPU; AI capex and cash burn per quarter; lockup expiry; index inclusion.</p>"
  },
  "trade": {
    "action": "UNDER REVIEW — await track record",
    "rationale_html": "<p>We are initiating coverage but <b>still without a rating</b>. At $160.95 (and ~$192 on the Jun-15 screen) the market pays ~1.6–2.6x our base SOTP of ~$0.8–1.3T — pricing near-flawless execution on a ~5% float. With no P/E, −$14B of FCF and the xAI burn not yet converging, we prefer to <b>wait</b>: (i) accumulate trading/multiple history, (ii) see the lockup expire and the float normalize, and (iii) signs that the AI burn has a path. Gui sets the rating later.</p>"
  },
  "source": "SEC Form S-1 (Space Exploration Technologies Corp, CIK 0001181412, May 20 2026) + S-1/A (Jun 1 2026) — consolidated statements FY2023–FY2025 (audited) and Q1'26 (interim), recast for the common-control acquisitions of xAI (Feb 2026) and X (Mar 2025). IPO terms via S-1/A + Reuters/CNBC/Fortune. Operating metrics (subs/ARPU/launches/mass) from the S-1. Morningstar DCF ~$780B; ARK ~$2.5T EV 2030. SOTP is an analyst estimate. Nothing fabricated. Rating: Under Review."
};
