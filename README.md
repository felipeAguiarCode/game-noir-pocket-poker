# Poker Pocket

Jogo de poker mobile-first com estética noir / art déco / Game Boy vintage, em HTML, CSS e JS vanilla. Sem build, sem dependências.

A **fonte única de verdade visual** é [preview.png](preview.png). O design system HTML que estava na raiz foi movido para [docs/poker_noir_design_system_html.html](docs/poker_noir_design_system_html.html) e é apenas referência histórica — todo o CSS atual segue diretamente o mockup.

## Como rodar

```bash
# Node (incluso no projeto via tests/static-server.mjs)
node tests/static-server.mjs

# ou Python 3
python -m http.server 8765

# ou npx
npx serve
```

Acesse `http://127.0.0.1:8765` em um mobile emulator (Chrome DevTools 360x800) ou no navegador comum.

## Estrutura

```
index.html
preview.png                # Fonte única de UI/UX
gdd.md                     # Game Design Document
docs/                      # Referências (design system HTML)
css/
  tokens · reset · base · typography · layout · animations · themes
  components/  button, card, chip, hudbox, dialog, portrait, dealer-marker,
               poker-table, frame, menu-list, badge, progress, toast, tabs
  screens/     menu, neighborhood, table-texas, table-three-card,
               table-caribbean, result, collection, shop, tutorial, options
js/
  core/      events, store (Proxy reativo), router (hash), persistence, rng, config
  engine/    cards, evaluator, compare, betting, pot, texas, three-card, caribbean, ai/
  data/      neighborhoods, tables, rivals, missions, cosmetics, reputation,
             dialogue, tutorial-steps
  state/     initial-state, selectors, actions, derived
  systems/   missions, reputation, unlocks, economy, tutorial, cosmetics
  screens/   menu, neighborhood, table-texas, table-three-card,
             table-caribbean, collection, shop, options, tutorial-overlay
  ui/        dom, render-card, render-button, render-chip, render-hudbox,
             render-portrait, render-dialog, toast, modal
  anim/      timing, card-anim, chip-anim, screen-anim, feedback
tests/
  engine-smoke.mjs         # node tests/engine-smoke.mjs
  static-server.mjs        # dev server
```

## Modos de jogo

- **Texas Hold'em** — mesa oval com até 3 oponentes posicionados em volta, IA Cauteloso (Vinny e companhia).
- **Three Card Poker** — 3 cartas player vs dealer, qualificação Q-alta, ante + play bet.
- **Caribbean Poker** — 5 cartas player vs dealer (1 carta exposta), qualificação A-K+, payout escalonado (par 1:1 → royal 100:1).

## Conteúdo do MVP

- **Menu principal** fiel à preview: logo em duas linhas, hero speakeasy com silhueta + lâmpadas, carro silhouette, 4 botões empilhados, sem HUD.
- **Bairro Beco do Trevo** com 4 mesas (Texas iniciante, Texas do Vinny, Three Card, Caribbean), 1 rival e 5 missões.
- **Sistema de fichas** com buy-in, cash-out, persistência via `localStorage` (schema versionado).
- **Reputação** com 10 níveis e desbloqueios automáticos.
- **5 cosméticos** (versos de carta, moldura, retrato) — ganhos por rival, missão ou loja.
- **Tutorial contextual** com overlays art déco em momentos-chave.
- **Coleção, Loja, Opções** funcionais (reset de save, movimento reduzido).

## Validar a engine

```bash
node tests/engine-smoke.mjs
```

44 testes cobrindo evaluator 5-card, evaluator 3-card, comparação de mãos, máquinas de estado Texas, Three Card e Caribbean.

## Estado salvo

Chave `poker-pocket:save` no `localStorage`, JSON com `schemaVersion: 1`. Migrações encadeadas preparadas em `js/core/persistence.js`. Para zerar: Menu → Opções → Resetar.

## Mobile-first

Layout vertical, mínimo 360px. Botões de ação no rodapé (touch target ≥ 44px). Animações respeitam `prefers-reduced-motion` e o toggle de Opções.

## Estética

Paleta monocromática esverdeada estilo Game Boy premium definida em [css/tokens.css](css/tokens.css). Tipografia Courier monospace, molduras art déco com `.corner`, naipes ornamentais como decoração, scanlines CRT sutis e dialog box estilo visual novel.
