window.EQ_ER = window.EQ_ER || {};
window.EQ_ER["SAP"] = {
  "ticker": "SAP",
  "name": "SAP SE",
  "quarter_label": "Q4 / FY2025",
  "reported": "FY2025: revenue €36.8B (+11% cc), cloud €21.0B (+26% cc), Cloud ERP Suite +32% cc, record total cloud backlog €77B (+30% cc), op profit non-IFRS +31% cc. The stock fell on the current cloud backlog deceleration (+25% cc). Reports in EUR (IFRS).",
  "header": {"price": 164.33, "mktcap": 201880100444, "ev": 200000000000, "fwd_pe": 18.5},
  "kpis": [
    {"label": "REVENUE FY25", "value": "€36.8B", "sub": "+11% cc"},
    {"label": "CLOUD", "value": "€21.0B", "sub": "+26% cc"},
    {"label": "CLOUD ERP SUITE", "value": "+32% cc", "sub": "the core of the migration"},
    {"label": "TOTAL CLOUD BACKLOG", "value": "€77B", "sub": "+30% cc (record)"},
    {"label": "CURRENT CLOUD BACKLOG", "value": "+25% cc", "sub": "⚠️ decelerated — the scare"},
    {"label": "OP PROFIT non-IFRS", "value": "+31% cc", "sub": "margin lever"}
  ],
  "charts": {
    "trio": [
      {"label": "FY23", "rev": 1.1, "oi": null, "ni": null},
      {"label": "FY24", "rev": 9.5, "oi": null, "ni": null},
      {"label": "FY25", "rev": 7.7, "oi": 28.0, "ni": null}
    ],
    "gm": [["FY23", 72], ["FY24", 73], ["FY25", 75]],
    "opm": [["FY23", 23], ["FY24", 24], ["FY25", 28.5]]
  },
  "cagr": [
    {"label": "Total revenue", "c10": 5.8, "c5": 6.2, "c2": 8.6, "q": 8.0},
    {"label": "Cloud revenue", "c10": null, "c5": 22.0, "c2": 24.0, "q": 23.0},
    {"label": "Op profit non-IFRS", "c10": null, "c5": null, "c2": null, "q": 28.0}
  ],
  "callouts_html": [
    "SAP is German, a <b>foreign private issuer</b> — reports 6-K/20-F in <b>EUR (IFRS)</b>; no 10-K and no Form 4. Revenue/cloud/backlog and growth rates are from the official FY2025 disclosure; op profit non-IFRS/margin/FCF/EPS absolutes flagged <b>(est)</b> to be confirmed in the Quarterly Statement.",
    "<b>The point of the call:</b> the record total cloud backlog (€77B, +30% cc) is strong, but the <b>current</b> cloud backlog (+25% cc) decelerated — the market took ~32% off the stock in 2026, reading a possible loss of new-contract velocity. Mega-deal timing (noise) or inflection (structural)?"
  ],
  "exec_html": "<p>FY2025 delivered: revenue <b>€36.8B (+11% cc)</b>, cloud <b>€21.0B (+26% cc)</b>, Cloud ERP Suite <b>+32% cc</b>, and the margin lever showing up strongly (op profit non-IFRS <b>+31% cc</b>, IFRS +111%). The total cloud backlog hit a record of <b>€77B (+30% cc)</b>. SAP met the revenue guidance and <b>beat</b> on op profit non-IFRS and FCF, and announced a new <b>€10B buyback</b> (2 years).</p><p><b>Why the stock fell:</b> the <b>current</b> cloud backlog (the portion to be recognized within 12m) grew +25% cc — a relative <b>deceleration</b> that the market interpreted as a possible loss of steam in the pace of closing new contracts. The ~32% YTD de-rating reflects that fear, not the results (which were strong).</p>",
  "operating_html": "<p>The cloud is now <b>~57% of revenue</b> (€21.0B). The engine is the migration of the on-prem base to RISE/GROW with SAP (S/4HANA Cloud) — converting maintenance into a higher-margin subscription. Business AI (Joule) embedded in the apps is the nascent upsell. On-prem maintenance (very high margin) sustains cash while the cloud scales.</p>",
  "margins_table": {
    "cols": ["FY2023", "FY2024", "FY2025"],
    "rows": [
      {"label": "Total revenue (€B)", "vals": ["31,21", "34,18", "36,80"], "yoy": "+11% cc"},
      {"label": "↳ Cloud (€B)", "vals": ["13,66", "17,14", "21,02"], "yoy": "+26% cc"},
      {"label": "↳ Cloud ERP Suite", "vals": ["—", "—", "—"], "yoy": "+32% cc"},
      {"label": "Op profit non-IFRS (€B, est)", "vals": ["~7,0", "~8,2", "~10,5"], "yoy": "+31% cc"},
      {"label": "↳ Op margin non-IFRS (est)", "vals": ["~23%", "~24%", "~28.5%"], "yoy": "+~4pp"},
      {"label": "Total cloud backlog (€B)", "vals": ["~44", "~63", "77"], "yoy": "+30% cc"}
    ]
  },
  "margins_html": "<p>Margin expansion is the story beneath the surface: op profit non-IFRS +31% cc vs revenue +11% cc — pure operating leverage from the cloud gaining scale (cloud GM toward ~75%+). It is what sustains the thesis even with the backlog scare.</p>",
  "guidance_html": "<p>SAP guides to continued high-double-digit cloud growth and margin expansion, with a long-term ambition of growing cloud revenue and FCF. The market's focus in 2026 is the <b>current cloud backlog</b> — a re-acceleration would be the trigger to reverse the de-rating; a further deceleration would confirm the inflection fear.</p>",
  "cc": {
    "headline_html": "<p>Themes from the Q4/FY2025 disclosure (paraphrase of the key points, not verbatim quotes).</p>",
    "quotes": [
      "Record total cloud backlog (€77B, +30% cc) and Cloud ERP Suite +32% cc — the base migration is working.",
      "New buyback program of up to €10B over two years."
    ],
    "notes": [
      {"topic": "Cloud / migration", "html": "RISE/GROW with SAP converting the on-prem base; Cloud ERP Suite +32% cc is the core."},
      {"topic": "Margin", "html": "Op profit non-IFRS +31% cc vs revenue +11% — operating leverage from the cloud at scale."},
      {"topic": "The scare", "html": "Current cloud backlog +25% cc (relative deceleration) — what sank the stock in 2026."}
    ],
    "qa": [
      {"q": "Is the current backlog deceleration structural?", "html": "Management attributes it to large-contract timing; the market wants to see re-acceleration in the coming quarters before believing it."},
      {"q": "Is Business AI (Joule) already material revenue?", "html": "Still nascent; it is upsell/differentiation, not a material revenue driver yet."},
      {"q": "Why does the margin expand so much?", "html": "Cloud scale (cloud GM ~75%+) + cost discipline; op profit non-IFRS +31% cc."}
    ]
  },
  "thesis": {
    "core": "<p>ERP incumbent with the largest installed base in the world, converting on-prem into a high-margin cloud annuity (€77B of backlog). Lock-in of critical processes = an expensive, very rare switch.</p>",
    "drivers": "<p>RISE/GROW migration (S/4HANA Cloud); Business AI (Joule) + BTP; margin expansion with cloud scale; €10B buyback.</p>",
    "bear": "<p>The current cloud backlog deceleration turns into an inflection; competition (Oracle/Microsoft/cloud-natives); valuation ~18.5x with no margin if the cloud decelerates.</p>",
    "monitor": "<p>Current cloud backlog (1-2 quarters); Cloud ERP Suite growth; Business AI monetization; non-IFRS margin; migration execution.</p>"
  },
  "trade": {
    "action": "UNDER REVIEW — await 1-2 quarters of current backlog",
    "rationale_html": "<p>Strong FY2025 results (cloud +26% cc, backlog €77B, margin +31% cc), but the <b>current</b> cloud backlog decelerated and sank the stock ~32% YTD. At ~18.5x forward (vs ~20.8x 5y average) the risk-reward becomes interesting IF it is timing noise — but the signal is binary. <b>Wait</b> 1-2 quarters of current backlog + signs of Business AI before a rating.</p>"
  },
  "source": "SAP IR — Q4/FY2025 Quarterly Statement + SAP News Center (Jan 2026); 6-K/20-F (SEC, CIK 0001000184). In EUR (IFRS). Revenue/cloud/backlog/growth official; op profit non-IFRS/margin/FCF/EPS absolutes are estimates (est) to be confirmed. Foreign private issuer (no 10-K/Form 4)."
};
