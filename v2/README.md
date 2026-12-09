# FOX Hub v2 — protótipo (Etapa 3)

Casca nova do Project Equity, ao lado da v1. Lê o MESMO `site/data/` — nenhum builder mudou.

```
site/v2/index.html        entrada mínima: casca + data/manifest.js + data/home.js
site/v2/css/tokens.css    design tokens FOX (navy + gold, tipo, espaço)
site/v2/css/hub.css       casca + componentes (prefixo fx-, não colide com ../css/styles.css)
site/v2/js/loader.js      EQ.load(): <script> dinâmico (funciona em file://), cache + dedup + timeout
site/v2/js/router.js      hash routing #/home · #/company/MSFT/ic · #/tracker/av  (compat #company=T)
site/v2/js/components.js  <fx-card> <fx-kpi> <fx-table> + selo est.
site/v2/js/hub.js         top-bar, abas, formatadores, shims p/ renderers v1
site/v2/js/views/*.js     abas migradas: home, company, tracker
site/build/build_manifest.py → site/data/manifest.js (índice do data/; substitui as tags manuais do index.html)
```

**Abrir:** `site/v2/index.html` (file://) ou preview `project-equity` → `/v2/index.html`.
**Empresa nova:** rodar `python site/build/build_manifest.py` depois do builder (sem manifest, a v2 cai na lista da home).
**Aba nova na v2:** criar `js/views/<aba>.js` registrando `EQ.tabs.<aba> = {mount(route, root)}` e marcar `v2:true` em `TABS` (hub.js).
**Regra dos renderers v1 reaproveitados:** eles capturam `window.EQ_X` no load → o hub pré-cria esses objetos antes; dado de tracker
(`EQ_TRACKER`) é carregado ANTES do `tracker.js`.
