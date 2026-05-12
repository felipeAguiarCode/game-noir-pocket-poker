# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Projeto

**Poker Pocket** — jogo de poker mobile-first em **HTML/CSS/JS vanilla puro**, sem build step, sem dependências, sem framework. Estética noir / mafia / art déco / Game Boy vintage, paleta monocromática esverdeada.

A **fonte única de verdade visual** é [preview.png](preview.png). O design system HTML que existia na raiz foi arquivado em [docs/poker_noir_design_system_html.html](docs/poker_noir_design_system_html.html) — é apenas referência histórica, não deve ser tratado como autoridade. O GDD completo está em [gdd.md](gdd.md).

## Comandos

```bash
# Dev server (Node, incluso no repo)
node tests/static-server.mjs        # serve em http://127.0.0.1:8765

# Validar engine (não precisa de browser, roda direto em Node)
node tests/engine-smoke.mjs         # ~44 assertions sobre evaluator, Texas, Three Card, Caribbean

# Servidores alternativos
python -m http.server 8765
npx serve
```

Não há `npm install`, `tsc`, `eslint` ou qualquer pipeline — o repo é servido como arquivos estáticos. Use `node --check <file>` se quiser checar sintaxe rapidamente.

Para resetar progresso salvo durante dev: `localStorage.removeItem('poker-pocket:save')` no console do browser, ou Menu → Opções → Resetar.

## Arquitetura

O ponto de entrada é [index.html](index.html) → [js/main.js](js/main.js), que faz bootstrap em ordem rígida:

1. `makeInitialState()` + `load()` do `localStorage` → estado semente
2. `createStore(seed)` — wrapper reativo via Proxy
3. `attachAutoSave()` + cada `attach*System()` em ordem (economy, missions, reputation, unlocks, tutorial, cosmetics)
4. `defineRoute()` × N + `startRouter()`

**Mexer nessa ordem quebra os sistemas** porque eles instalam listeners no `bus` global antes do router começar a montar screens.

### Dois canais de comunicação paralelos (essencial)

Toda a coordenação entre engine, screens e systems usa **dois canais distintos**, propositadamente separados:

- **`store.subscribe(path, cb)`** — reage a *mudanças de dados* (fichas, missões, unlocks). Caminhos são strings tipo `"player.chips"` ou prefixos. Screens usam isso para re-renderizar.
- **`bus.on(EVENTS.X, cb)`** — reage a *acontecimentos discretos do jogo* (HAND_END, RIVAL_DEFEATED, DEAL_FLOP). A engine emite, screens animam, systems decidem consequências.

Esses dois canais existem propositalmente. Não os funda. Constante `EVENTS` em [js/core/events.js](js/core/events.js) é a lista canônica de eventos do bus.

### Engine determinística, separada do DOM

Tudo em [js/engine/](js/engine/) é **puro JS sem qualquer referência a DOM**. É testável em Node (veja `tests/engine-smoke.mjs`). A engine **emite eventos no bus**; nunca toca em renderização.

- `cards.js` — deck, shuffle, deal. Cartas são `{r: 2..14, s: 0..3}`.
- `evaluator.js` — `evaluate5(cards)` e `evaluate3(cards)` retornam `{category, tiebreakers[], name, cardsUsed}`. `compareResults(a, b)` faz comparação lexicográfica direta.
- `texas.js`, `three-card.js`, `caribbean.js` — máquinas de estado explícitas. Cada uma exporta `createXxxGame()`, `startHand(state)`, e operadores de fase que mutam o state e emitem no bus.
- `ai/archetype.js` — registry. Cada arquétipo se auto-registra ao ser importado (side-effect). Para usar um bot, importe o arquétipo desejado e chame `createBot('cautious', personality)`. **Apenas `cautious` é usado no MVP**; o resto são stubs com a mesma interface.
- `ai/hand-strength.js` — Monte Carlo leve (80-120 iter) pós-flop + tabela pré-flop. Pesado para celular antigo; se for trocar para tabela de equity pré-computada, é o único lugar.

### Store reativo via Proxy

[js/core/store.js](js/core/store.js) envolve o estado em Proxies aninhados. Mutações disparam `notify(path)` com o caminho completo (`"player.chips"`, `"missions.progress.m_first_win"`). Subscribers podem filtrar por prefixo.

**Sempre mute via actions em [js/state/actions.js](js/state/actions.js)** — elas garantem que o `bus.emit()` correspondente seja disparado. Mutar direto via `store.state.player.chips +=` funciona (Proxy intercepta) mas pula a emissão de eventos, e algumas missões dependem disso.

### Sistemas reativos (observers)

Cada `js/systems/*.js` se anexa ao store em bootstrap e reage:

- `missions-system.js` — recebe contexto via `reportHandEnd(ctx)` / `reportFold()` chamados pelos screens de mesa. Avança progresso, completa missões, aplica rewards.
- `reputation-system.js` — função `awardForHandWon({table, rivalDefeated})` calcula XP base + bônus de rival.
- `unlocks-system.js` — escuta `LEVEL_UP` e libera mesas conforme `minLevel`.
- `economy-system.js` — `applyBuyIn(amount)`, `settleAbsolute(finalChips)` para entrada/saída de mesas.
- `tutorial-system.js` — escuta `ROUTE_CHANGED` + `HAND_END` + `PLAYER_ACTION` e dispara overlays contextuais.
- `cosmetics-system.js` — observa `collection.cosmetics.equipped` no store e aplica classes CSS no `<body>` (ex: `card-back-trevo`). [css/themes.css](css/themes.css) tem os overrides por classe.

### Screens

Padrão de fábrica em [js/screens/](js/screens/). Cada screen exporta `createXxxScreen({store, params, ...})` que retorna `{mount(root), unmount()}`. O router em [js/core/router.js](js/core/router.js) chama `unmount()` da screen atual → limpa `appRoot` → instancia a próxima factory → chama `mount()`.

**Não acumule listeners sem desfazer**: sempre guarde os retornos de `bus.on(...)` e `store.subscribe(...)` numa lista de `unsubscribers` e dispare-os em `unmount()`. Esquecer isso causa zumbis que reagem a eventos depois da screen sair.

### CSS modular sem build

[css/index.css](css/index.css) é o único `<link>` em `index.html` e usa `@import` em cadeia: tokens → reset → base → typography → layout → animations → components/* → screens/* → themes.

Importante:
- Tokens centralizados em [css/tokens.css](css/tokens.css). Toda a paleta verde Game Boy vive aqui (`--ink-0..5`, `--light-1..4`, `--line`, `--soft`, `--black`, `--suit-red`).
- Componentes seguem BEM-ish (`.btn`, `.btn--dark`, `.btn__value`). Classe `.cornered` + 4 `<i class="corner corner--tl/tr/bl/br">` adiciona cantos art déco a qualquer container.
- Animações pesadas em [css/animations.css](css/animations.css). Tudo respeita `body.reduced-motion` (toggle em Opções).

### Persistência

[js/core/persistence.js](js/core/persistence.js): debounce 800ms no subscribe global do store + flush síncrono em `visibilitychange`. Chave única `poker-pocket:save` no localStorage com `schemaVersion: 1`. Migrações em `registerMigration(fromVersion, fn)` — encadeadas; v1→v2→v3 será automático se você registrar cada step. Save corrompido vai para `poker-pocket:save:backup`.

## Convenções importantes

- **Sempre passe pelas actions** em [js/state/actions.js](js/state/actions.js) para mutar estado. Mutações diretas pulam eventos.
- **Engine não conhece DOM**. Se for fazer algo visual numa screen baseado em estado da engine, faça via subscribe no bus de eventos.
- **Cartas como objeto** `{r, s}` — não use strings tipo `"As"`. Helpers de display em [js/ui/render-card.js](js/ui/render-card.js).
- **Modos de jogo novos** seguem o template de `three-card.js` / `caribbean.js`: state machine com fases, `startHand`, `decide`/`performAction`, `resolve`/`finalize` que emite `HAND_END`. Adicionar mesa em [js/data/tables.js](js/data/tables.js) com `mode: 'novo-modo'` e rotear em [js/main.js](js/main.js).
- **Novos arquétipos de IA** se auto-registram ao serem importados. Importe em [js/screens/table-texas.js](js/screens/table-texas.js) ou onde forem usados — o import com side-effect basta.
- **Cosméticos** alteram visual via classe no `<body>` (não re-render). Adicione em [js/data/cosmetics.js](js/data/cosmetics.js) com `bodyClass` e regra correspondente em [css/themes.css](css/themes.css).
- **Hash router** com swap de DOM real (não `display: none`). Rotas: `/menu`, `/hood/:id`, `/table/:id`, `/collection`, `/shop`, `/options`.

## Quando adicionar novos eventos / sistemas

1. Constante em `EVENTS` ([js/core/events.js](js/core/events.js)).
2. `bus.emit()` no lugar lógico (geralmente engine ou action).
3. Listeners em sistemas relevantes (`js/systems/`).
4. Smoke test em [tests/engine-smoke.mjs](tests/engine-smoke.mjs) se for parte da engine.
