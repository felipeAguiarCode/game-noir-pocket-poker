export const NEIGHBORHOODS = {
  beco: {
    id: 'beco',
    name: 'Beco do Trevo',
    tagline: 'Onde a sorte se mede em moedas amassadas.',
    description: 'Bares de fundo, mesas improvisadas, cigarros caros e olhares baratos.',
    requiredLevel: 1,
    tables: ['fundo-do-bar', 'mesa-do-vinny', 'three-card-fundo', 'caribbean-fundo'],
    rivals: ['vinny'],
    missions: ['m_first_win', 'm_three_with_pair', 'm_beat_vinny', 'm_fold_smart', 'm_handful_chips'],
    palette: 'beco'
  },
  'fumaca-azul': {
    id: 'fumaca-azul',
    name: 'Clube Fumaça Azul',
    tagline: 'Jazz, charuto e dívidas com juros camaradas.',
    description: 'Speakeasy clássico. Aqui você prova que não foi só sorte.',
    requiredLevel: 5,
    tables: [],
    rivals: [],
    missions: [],
    palette: 'fumaca-azul'
  }
};

export function getNeighborhood(id) {
  return NEIGHBORHOODS[id] || null;
}
