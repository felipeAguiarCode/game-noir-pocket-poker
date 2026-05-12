export const COSMETIC_KINDS = {
  CARD_BACK: 'cardBack',
  FRAME: 'frame',
  PORTRAIT: 'portrait'
};

export const COSMETICS = {
  cb_default: {
    id: 'cb_default',
    kind: 'cardBack',
    name: 'Verso clássico',
    description: 'Verso padrão. Sempre confiável.',
    icon: '✦',
    bodyClass: 'card-back-default',
    source: 'default',
    price: 0,
    rarity: 'common'
  },
  cb_trevo_rachado: {
    id: 'cb_trevo_rachado',
    kind: 'cardBack',
    name: 'Trevo Rachado',
    description: 'Ganho ao derrotar Vinny Dois Dedos.',
    icon: '☘',
    bodyClass: 'card-back-trevo',
    source: 'rival:vinny',
    price: null,
    rarity: 'uncommon'
  },
  cb_smoke: {
    id: 'cb_smoke',
    kind: 'cardBack',
    name: 'Fumaça',
    description: 'Verso enfumaçado, cortesia do salão.',
    icon: '~',
    bodyClass: 'card-back-smoke',
    source: 'shop',
    price: 400,
    rarity: 'common'
  },
  frame_neon_green: {
    id: 'frame_neon_green',
    kind: 'frame',
    name: 'Moldura Neon',
    description: 'Brilho discreto. Recompensa por chegar a mil fichas.',
    icon: '◆',
    bodyClass: 'frame-neon-green',
    source: 'mission:m_handful_chips',
    price: null,
    rarity: 'uncommon'
  },
  portrait_fedora: {
    id: 'portrait_fedora',
    kind: 'portrait',
    name: 'Fedora Sombria',
    description: 'Avatar com fedora. Estilo é tudo.',
    icon: '🎩',
    bodyClass: 'portrait-fedora',
    source: 'shop',
    price: 300,
    rarity: 'common'
  }
};

export function getCosmetic(id) {
  return COSMETICS[id] || null;
}

export function cosmeticsByKind(kind) {
  return Object.values(COSMETICS).filter((c) => c.kind === kind);
}

export function shopCosmetics() {
  return Object.values(COSMETICS).filter((c) => c.source === 'shop');
}
