export const TABLES = {
  'fundo-do-bar': {
    id: 'fundo-do-bar',
    name: 'Fundo do Bar',
    neighborhood: 'beco',
    mode: 'texas-holdem',
    buyIn: 100,
    smallBlind: 5,
    bigBlind: 10,
    minLevel: 1,
    repPerWin: 5,
    risk: 'baixo',
    description: 'Mesa amistosa, fichas pequenas. Ninguém quebra aqui — quase.',
    opponents: [
      { name: 'Tony', chips: 100, archetype: 'cautious', portrait: 'tony' },
      { name: 'Sal', chips: 100, archetype: 'cautious', portrait: 'sal' }
    ]
  },
  'mesa-do-vinny': {
    id: 'mesa-do-vinny',
    name: 'Mesa do Vinny',
    neighborhood: 'beco',
    mode: 'texas-holdem',
    buyIn: 250,
    smallBlind: 10,
    bigBlind: 20,
    minLevel: 2,
    repPerWin: 12,
    risk: 'baixo-médio',
    description: 'Vinny manda na mesa. Cauteloso até demais, mas não perdoa erro.',
    rivalId: 'vinny',
    opponents: [
      { name: 'Mike', chips: 250, archetype: 'cautious', portrait: 'mike' },
      { name: 'Vinny', chips: 250, archetype: 'cautious', portrait: 'vinny', isRival: true },
      { name: 'Lucas', chips: 250, archetype: 'cautious', portrait: 'lucas' }
    ]
  },
  'three-card-fundo': {
    id: 'three-card-fundo',
    name: 'Cantinho do Croupier',
    neighborhood: 'beco',
    mode: 'three-card',
    buyIn: 50,
    ante: 5,
    minLevel: 1,
    repPerWin: 3,
    risk: 'baixo',
    description: 'Três cartas, decisão rápida. Bom para recuperar a banca.',
    dealer: { name: 'Croupier', portrait: 'croupier-bald' }
  },
  'caribbean-fundo': {
    id: 'caribbean-fundo',
    name: 'Salão Caribbean',
    neighborhood: 'beco',
    mode: 'caribbean',
    buyIn: 100,
    ante: 10,
    minLevel: 1,
    repPerWin: 6,
    risk: 'médio',
    description: 'Cinco cartas contra o dealer. Carta exposta dá pista.',
    dealer: { name: 'Croupier', portrait: 'croupier-hat' }
  }
};

export function getTable(id) {
  return TABLES[id] || null;
}

export function tablesForNeighborhood(hoodId) {
  return Object.values(TABLES).filter((t) => t.neighborhood === hoodId);
}
