window.EQ_IC = window.EQ_IC || {};
window.EQ_IC["SAP"] = {
  "ticker": "SAP",
  "name": "SAP SE",
  "as_of": "Jun 2026",
  "header": {"price": 164.33, "mktcap": 201880100444, "ev": 200000000000},
  "exec_is_synth": true,
  "one_liner_html": "<p>The world's ERP backbone, in the midst of an on-prem→cloud transition (RISE/GROW with SAP, S/4HANA Cloud, BTP, Business AI/Joule). FY2025 revenue €36.8B (+11% cc), cloud €21.0B (+26% cc), record total cloud backlog €77B (+30% cc). Stock −32% YTD in 2026 on deceleration of the <em>current</em> cloud backlog.</p>",
  "management_html": "",
  "exec_summary_html":
    "<div style=\"background:#EEF3FB;border-left:4px solid #1E3A5F;padding:12px 16px;margin:0 0 14px;font-size:13px\"><b>SAP SE</b> &nbsp;|&nbsp; FY2025 rev <b>€36.8B</b> (+11% cc) &nbsp;|&nbsp; Cloud <b>€21.0B</b> (+26% cc) &nbsp;|&nbsp; Total cloud backlog <b>€77B</b> (+30% cc) &nbsp;|&nbsp; Op profit non-IFRS <b>+31% cc</b> &nbsp;|&nbsp; Buyback <b>€10B</b> (2y) &nbsp;|&nbsp; Rating <b>UNDER REVIEW</b> &nbsp;|&nbsp; <i>EUR/IFRS</i></div>" +
    "<p><b>Bottom line — UNDER REVIEW.</b> SAP is the ERP incumbent with the largest enterprise-software installed base in the world (runs ~77% of global commercial transactions), executing the on-prem→cloud transition. The structural thesis is strong: the base migrates to <b>RISE/GROW with SAP</b> (S/4HANA Cloud), converting maintenance into a high-margin cloud subscription — cloud €21.0B (+26% cc), record total cloud backlog <b>€77B (+30% cc)</b>, and op profit non-IFRS +31% cc (the margin lever showing up).</p>" +
    "<p><b>What sank the stock ~32% in 2026:</b> the <b>current cloud backlog</b> (the portion to be recognized within 12m, +25% cc) <b>decelerated</b> vs the total backlog — the market read it as a possible loss of steam in the pace of closing new contracts. The central debate: noise (timing of large deals) or a demand inflection? ~18.5x forward is not expensive in absolute terms for software, but it requires mid-teens growth to hold.</p>" +
    "<div style=\"display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:12px\">" +
      "<div><h4 style=\"color:#1E3A5F;font-size:13px;margin:0 0 6px;font-weight:700\">Catalysts</h4><ol style=\"margin:0 0 0 22px;line-height:1.65;font-size:12.5px\">" +
        "<li><b>Re-acceleration of the current cloud backlog</b> — the trigger that would reverse the de-rating.</li>" +
        "<li><b>On-prem base migration</b> to RISE/GROW (S/4HANA Cloud) — higher-margin annuity.</li>" +
        "<li><b>Business AI (Joule) + BTP</b> — upsell and data/automation lock-in.</li>" +
        "<li><b>Margin expansion</b> (cloud GM ~75%+) + €10B buyback.</li></ol></div>" +
      "<div><h4 style=\"color:#1E3A5F;font-size:13px;margin:0 0 6px;font-weight:700\">Risks</h4><ul style=\"margin:0 0 0 18px;line-height:1.65;font-size:12.5px\">" +
        "<li>Current cloud backlog deceleration (inflection?)</li>" +
        "<li>Valuation ~18.5x for mid-teens growth</li>" +
        "<li>Base migration execution/cost</li>" +
        "<li>Competition (Oracle, Microsoft, Workday, Salesforce)</li>" +
        "<li>FX EUR/USD; IT spend cycle</li></ul></div>" +
    "</div>",
  "scenarios": [
    {"name": "Bull", "what": "Current cloud backlog re-accelerates (deal velocity returns); Business AI (Joule) becomes material revenue; margin expands strongly with cloud scale (toward op margin non-IFRS &gt;30%). Re-rating back to ~25x."},
    {"name": "Base", "what": "Cloud compounds at ~mid-20s%, total backlog grows, margin expands gradually; current backlog stabilizes (noise, not inflection). Mid-teens EPS growth sustains ~18-20x."},
    {"name": "Bear", "what": "Current backlog deceleration is a demand inflection; competition and IT macro weigh; migration delays/churn. Further de-rating to ~14-15x."}
  ],
  "sections": [
    {
      "id": "historia", "num": "1", "title": "History",
      "components": [{
        "type": "timeline",
        "source": "SAP corporate history / IR.",
        "items": [
          {"year": 1972, "cat": "FOUNDING", "title": "Founded by former IBM engineers", "desc": "Five founders (incl. Hasso Plattner) create SAP in Walldorf for real-time enterprise software.", "impl": "The origin of ERP as a category."},
          {"year": 1992, "cat": "PRODUCT", "title": "SAP R/3 (client-server)", "desc": "The ERP that became the global standard for business processes.", "impl": "The installed base that is still the central asset."},
          {"year": 2011, "cat": "PRODUCT", "title": "SAP HANA (in-memory)", "desc": "In-memory database — the technical foundation of S/4HANA.", "impl": "Platform for the next generation of ERP."},
          {"year": 2015, "cat": "PRODUCT", "title": "S/4HANA", "desc": "The next-generation ERP suite; start of the base migration journey.", "impl": "The product that underpins the cloud transition."},
          {"year": 2021, "cat": "PRODUCT", "title": "RISE with SAP", "desc": "'Business transformation as a service' migration offering to S/4HANA Cloud.", "impl": "Converts on-prem into a cloud subscription."},
          {"year": 2024, "cat": "PRODUCT", "title": "Business AI / Joule + GROW with SAP", "desc": "Embedded AI copilot (Joule) + GROW (cloud for mid-market).", "impl": "AI layer as upsell and lock-in."}
        ]
      }],
      "html": "<p>SAP defined the ERP category (R/3, 1992) and built the largest installed base of business-process software in the world. The recent story is the <b>on-prem→cloud transition</b>: HANA (2011) → S/4HANA (2015) → RISE (2021) → Business AI/Joule (2024). The central asset is the base that runs critical processes for the largest companies — an expensive and very rare switch — now being converted into a high-margin cloud annuity.</p>"
    },
    {
      "id": "modelo", "num": "2", "title": "Business Overview",
      "components": [{
        "type": "segtable", "title": "Revenue by line (FY2025, €B)",
        "source": "SAP IR — FY2025 (cloud / software licenses & support / services).",
        "rows": [
          {"label": "Cloud (RISE/GROW, S/4HANA Cloud, SaaS)", "value": 21.02, "yoy": 23, "color": "#16a34a"},
          {"label": "Software licenses & support (on-prem)", "value": 11.4, "yoy": -2, "color": "#1E3A5F"},
          {"label": "Services", "value": 4.4, "yoy": 2, "color": "#94a3b8"}
        ]
      }],
      "html": "<p>SAP makes money across three lines: <b>Cloud</b> (subscription — RISE/GROW with SAP, S/4HANA Cloud, and the acquired SaaS: SuccessFactors/HR, Ariba/procurement, Concur/travel, etc.), <b>Software licenses & support</b> (legacy on-prem — declining licenses, stable and very high-margin support), and <b>Services</b> (consulting/implementation). The story is the <b>mix migrating to cloud</b>: from ~a minority a few years ago to <b>~57% of revenue (€21.0B)</b> in 2025, with on-prem maintenance converting into a cloud subscription.</p>"
    },
    {
      "id": "mercado", "num": "3", "title": "Market & TAM",
      "html": "<p>SAP's TAM is enterprise software (ERP + line-of-business suites: HR, procurement, supply chain, finance, CRM/CX) + the platform/data layer (BTP) and Business AI. The enterprise-applications market is on the order of <b>hundreds of billions of USD</b> and grows mid-to-high single digits, with the <b>cloud growing &gt;20%</b>. SAP's specific opportunity is the <b>conversion of its own installed base</b> from on-prem to cloud (the largest portion of the €77B backlog) — a multi-year migration with recurring subscription economics + upsell of AI (Joule) and data (BTP).</p>"
    },
    {
      "id": "competicao", "num": "4", "title": "Competition",
      "components": [
        {
          "type": "compmatrix", "title": "Competitive matrix — enterprise software", "row_label": "Player",
          "source": "Peer filings/IR (directional estimates).",
          "dims": ["ERP core", "Cloud ERP", "LoB suites", "Platform/AI", "Position"],
          "rows": [
            {"name": "SAP", "highlight": true, "cells": ["Leader (installed base)", "RISE/GROW/S4HANA", "HR/Procure/Travel", "BTP + Joule", "Incumbent in migration"]},
            {"name": "Oracle", "cells": ["Strong (#2)", "Fusion/NetSuite", "Broad", "OCI + AI", "Direct rival + cloud infra"]},
            {"name": "Microsoft", "cells": ["Dynamics", "Dynamics 365", "Power Platform", "Azure + Copilot", "Adjacent, strong bundling"]},
            {"name": "Workday", "cells": ["—", "HR/Finance cloud", "HCM leader", "Native AI", "Cloud-native in HR/Fin"]},
            {"name": "Salesforce", "cells": ["—", "—", "CRM/CX leader", "Data Cloud/Agentforce", "Adjacent (CRM)"]}
          ]
        },
        {
          "type": "peers", "title": "Enterprise software peers",
          "source": "market estimates (enterprise software peers).",
          "metrics": ["Revenue FY25", "Cloud/Rev", "Rev growth", "Fwd P/E"],
          "rows": [
            {"name": "SAP", "ticker": "SAP", "is_self": true, "vals": ["€36.8B", "~57%", "+11% cc", "~18.5x"]},
            {"name": "Oracle", "ticker": "ORCL", "vals": ["~$60B", "high", "~+15%", "~24x"]},
            {"name": "Salesforce", "ticker": "CRM", "vals": ["~$40B", "~100%", "~+9%", "~12x"]},
            {"name": "Workday", "ticker": "WDAY", "vals": ["~$9B", "~100%", "~+15%", "~12x"]},
            {"name": "ServiceNow", "ticker": "NOW", "vals": ["~$13B", "~100%", "~+20%", "~24x"]}
          ]
        }
      ],
      "html": "<p>SAP defends from the <b>ERP installed base</b> — the asset hardest to displace (critical processes, very high switching cost/risk). Oracle is the most direct rival (Fusion/NetSuite + OCI cloud infra). Microsoft (Dynamics + Azure + Copilot) and the cloud-natives (Workday in HR/Finance, Salesforce in CRM, ServiceNow in workflow) compete in adjacent modules. SAP's moat is the <b>ERP-core lock-in + suite integration + BTP/Joule</b>; the risk is margin/growth if the migration loses pace (the 2026 theme).</p>"
    },
    {
      "id": "produto", "num": "5", "title": "Products",
      "html": "<ul style=\"margin:6px 0 10px 22px;line-height:1.7\">" +
        "<li><b>S/4HANA (Cloud & on-prem)</b> — the next-generation ERP suite on the in-memory HANA database.</li>" +
        "<li><b>RISE with SAP</b> — 'transformation as a service' migration package to S/4HANA Cloud (large accounts).</li>" +
        "<li><b>GROW with SAP</b> — cloud ERP for mid-market (faster adoption).</li>" +
        "<li><b>SAP BTP (Business Technology Platform)</b> — data, integration, dev and AI — the layer that binds the ecosystem.</li>" +
        "<li><b>Business AI / Joule</b> — AI copilot embedded in the apps; upsell and differentiation.</li>" +
        "<li><b>Line-of-business suites</b> — SuccessFactors (HR), Ariba (procurement), Concur (travel & expense), SAP Customer Experience.</li>" +
        "</ul>"
    },
    {
      "id": "backlog", "num": "6", "title": "Cloud transition & backlog",
      "components": [{
        "type": "ic_bars", "title": "Cloud revenue (€B) — the growth engine",
        "source": "SAP IR — cloud revenue (IFRS, EUR).",
        "years": [2022, 2023, 2024, 2025],
        "rows": [{"label": "Cloud revenue", "color": "#16a34a", "values": [12.57, 13.66, 17.14, 21.02]}],
        "totals": [12.57, 13.66, 17.14, 21.02]
      }],
      "html": "<p>The heart of the thesis — and of the 2026 decline. The cloud compounded from €12.6B (2022) to <b>€21.0B (2025, +26% cc)</b>, and the <b>total cloud backlog</b> reached a record of <b>€77B (+30% cc)</b>. But the <b>current cloud backlog</b> (the portion to be recognized over the next 12 months, +25% cc) <b>decelerated</b> in relative terms — the market read it as a possible loss of steam in the pace of closing new contracts. The debate: is it <b>mega-deal timing</b> (noise) or a <b>demand inflection</b> (structural)? The answer in the coming quarters determines the reversal (or not) of the ~32% YTD de-rating.</p>"
    },
    {
      "id": "management", "num": "7", "title": "Management & Governance",
      "components": [{
        "type": "shareholders", "title": "Shareholder structure",
        "source": "SAP 20-F / disclosures — institutional base + founder (Hasso Plattner, reducing).",
        "others": 80.0,
        "holders": [
          {"name": "Hasso Plattner (co-founder) / family", "pct": 6.0, "voting": 6.0, "founder": true, "note": "Co-founder and former chairman; stake reduced over the years. Historical influence, no dual-class control."},
          {"name": "BlackRock / Vanguard / institutional", "pct": 14.0, "voting": 14.0, "note": "Global institutional base; 'one-share-one-vote'."},
          {"name": "Institutional + retail free float", "pct": 80.0, "voting": 80.0, "note": "Widely held base; no super-voting."}
        ]
      }],
      "html": "<div class='table-wrap'><table><thead><tr><th>Executive</th><th>Role</th><th>Background</th></tr></thead><tbody>" +
        "<tr><td><b>Christian Klein</b></td><td>CEO</td><td>Leads the shift to cloud + Business AI; at SAP since a young age, CEO since 2019.</td></tr>" +
        "<tr><td><b>Dominik Asam</b></td><td>CFO</td><td>Capital allocation: margin expansion + €10B buyback (2 years).</td></tr>" +
        "</tbody></table></div>" +
        "<p>SAP SE is <b>German, a foreign private issuer</b> — reports 6-K/20-F in <b>EUR (IFRS)</b>; <b>does not file a 10-K or Form 4</b>. 'One-share-one-vote' governance, no founder control (Hasso Plattner reduced his stake). A long-term engineering culture with a recent focus on margin discipline.</p>"
    },
    {
      "id": "financeiro", "num": "8", "title": "Financials",
      "components": [{
        "type": "ic_bars", "title": "Total revenue (€B)",
        "source": "SAP IR — total revenue (IFRS, EUR).",
        "years": [2021, 2022, 2023, 2024, 2025],
        "rows": [{"label": "Total revenue", "color": "#1E3A5F", "values": [27.84, 30.87, 31.21, 34.18, 36.8]}],
        "totals": [27.84, 30.87, 31.21, 34.18, 36.8]
      }],
      "html": "<p>P&L FY2024 → FY2025 (IFRS / non-IFRS, €B; some absolutes are flagged as estimates (est)):</p>" +
        "<div class='table-wrap'><table><thead><tr><th>€B</th><th class='num'>FY2024</th><th class='num'>FY2025</th><th class='num'>Δ</th></tr></thead><tbody>" +
        "<tr><td><b>Total revenue</b></td><td class='num'>34.18</td><td class='num'><b>36.8</b></td><td class='num'>+11% cc</td></tr>" +
        "<tr><td>↳ Cloud</td><td class='num'>17.14</td><td class='num'>21.02</td><td class='num'>+26% cc</td></tr>" +
        "<tr><td>↳ Cloud ERP Suite</td><td class='num'>—</td><td class='num'>—</td><td class='num'>+32% cc</td></tr>" +
        "<tr><td>Op profit non-IFRS (est)</td><td class='num'>~8.2</td><td class='num'>~10.5</td><td class='num'>+31% cc</td></tr>" +
        "<tr><td>↳ Op margin non-IFRS (est)</td><td class='num'>~24%</td><td class='num'>~28.5%</td><td class='num'>+~4pp</td></tr>" +
        "<tr><td>Op profit IFRS</td><td class='num'>—</td><td class='num'>—</td><td class='num'>+111%</td></tr>" +
        "<tr><td>Total cloud backlog</td><td class='num'>~63</td><td class='num'><b>77</b></td><td class='num'>+30% cc</td></tr>" +
        "<tr><td>FCF (est)</td><td class='num'>~6.1</td><td class='num'>~8.0</td><td class='num'>+~30%</td></tr>" +
        "</tbody></table></div>" +
        "<p style=\"font-size:11px;color:#6B7280;font-style:italic\">Total and cloud revenue, backlog and growth rates are from SAP's official FY2025 disclosure. Flagged absolutes (est) — op profit non-IFRS, margin and FCF — are estimates to be confirmed in the Quarterly Statement / 20-F. The margin lever (op profit non-IFRS +31% cc vs revenue +11%) is the key point: the cloud scaling expands margin.</p>"
    },
    {
      "id": "business_model", "num": "9", "title": "Business Model",
      "html": "<p>The model is the <b>conversion of on-prem license+maintenance into a cloud subscription</b>. On-prem maintenance has always been very high-margin and recurring; the migration to RISE/GROW moves that customer to a cloud subscription that (a) raises the ticket (more modules + AI + BTP), (b) is more recurring/predictable, and (c) expands margin as cloud infrastructure scales (cloud gross margin toward ~75%+). The backlog (€77B total) is the measure of contracted-but-not-yet-recognized — the 'visibility' of the model. The <b>current</b> backlog (12m) is the short-term gauge whose deceleration spooked the market in 2026.</p>"
    },
    {
      "id": "riscos", "num": "10", "title": "Risks",
      "html": "<ul style=\"margin:6px 0 10px 22px;line-height:1.75\">" +
        "<li><b>Current cloud backlog deceleration</b> (the trigger of the 2026 de-rating): if it is a demand inflection and not deal timing, the growth thesis suffers.</li>" +
        "<li><b>Valuation:</b> ~18.5x forward for mid-teens growth; little margin for error if the cloud decelerates.</li>" +
        "<li><b>Migration execution:</b> complexity, cost and churn/delay risk in moving the on-prem base.</li>" +
        "<li><b>Competition:</b> Oracle (Fusion/NetSuite + OCI), Microsoft (Dynamics + Azure + Copilot), cloud-natives (Workday, Salesforce, ServiceNow).</li>" +
        "<li><b>IT spend macro</b> and FX (EUR/USD); execution risk of Business AI becoming material revenue.</li>" +
        "</ul>"
    },
    {
      "id": "valuation", "num": "11", "title": "Valuation",
      "components": [{
        "type": "valuation", "ticker": "SAP", "as_of": "Jun 2026", "price": 164.33,
        "source": "Bloomberg (price/consensus); SAP FY2025 disclosure. In EUR.",
        "metrics": [
          {"label": "Fwd P/E", "value": "~18.5x", "tag": "actual"},
          {"label": "5Y avg fwd P/E", "value": "~20.8x", "tag": "consensus"},
          {"label": "Revenue FY2025", "value": "€36.8B (+11% cc)"},
          {"label": "Cloud FY2025", "value": "€21.0B (+26% cc)"},
          {"label": "Total cloud backlog", "value": "€77B (+30% cc)"},
          {"label": "YTD 2026", "value": "−32% (current backlog de-rating)"}
        ]
      }],
      "html": "<p>At ~18.5x forward (below the 5-year average of ~20.8x), SAP is <b>not expensive in absolute terms</b> for quality software — but the multiple already reflects the 2026 scare. The valuation question is binary: if the current cloud backlog deceleration is <b>noise</b> (mega-deal timing), ~18.5x is an attractive entry point for an ERP franchise with €77B of backlog and a margin lever; if it is an <b>inflection</b>, the multiple still has room to compress (bear ~14-15x). Hence <b>UNDER REVIEW</b> — the signal lies in the next 1-2 quarters of current backlog. <i>(The weekly P/E series on the Valuation tab is generated by build_val.py on the machine with Bloomberg.)</i></p>"
    },
    {
      "id": "conclusao2", "num": "12", "title": "Conclusion",
      "html": "<p><b>SAP is a very high-quality franchise at a moment of doubt.</b> The asset — the ERP installed base that runs the critical processes of the world's largest companies — is among the most defensible in software. The cloud transition is working (cloud €21.0B +26% cc, backlog €77B, margin expanding +31% cc). The €10B buyback signals confidence.</p>" +
        "<p>What keeps it UNDER REVIEW: the <b>current cloud backlog deceleration</b> that sank the stock ~32% in 2026 — it is not yet clear whether it is deal timing or a demand inflection. At ~18.5x, the risk-reward is interesting IF growth holds. <b>Next step:</b> monitor 1-2 quarters of current cloud backlog + signs of Business AI monetization before a rating.</p>"
    }
  ]
};
