# Sprites

Pixel-art PNGs dos personagens. Os nomes precisam bater com as entradas em [`../sprites.json`](../sprites.json).

Convenções:
- Formato: PNG, fundo transparente.
- Tamanho: 64×64px (vai ser escalado por `image-rendering: pixelated`).
- Paleta: monocromática verde Game Boy (tokens `--ink-*` / `--light-*` de [`/css/tokens.css`](../../css/tokens.css)).

Se um arquivo listado em `sprites.json` não existir aqui, o portrait cai para o emoji definido na entrada, e — em último caso — para a forma CSS legada (`hat` / `bald`).

Lista esperada hoje:
- `mike.png`, `vinny.png`, `lucas.png`, `tony.png`, `sal.png`, `you.png`
- `croupier-hat.png`, `croupier-bald.png`
