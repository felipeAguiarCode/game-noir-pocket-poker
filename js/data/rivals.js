export const RIVALS = {
  vinny: {
    id: 'vinny',
    name: 'Vinny Dois Dedos',
    neighborhood: 'beco',
    archetype: 'cautious',
    portrait: 'vinny',
    intro: 'Aqui ninguém fica rico. Só menos quebrado.',
    victoryLine: 'Foi sorte, garoto. Sorte se ajeita.',
    defeatLine: 'Volta quando aprender a perder direito.',
    trashTalk: [
      'Foi sorte minha, garoto. Mas foi sorte certeira.',
      'Tu apostou que ia ganhar? Eu apostei que tu ia perder.',
      'Cidade dura, mocinho. Aceita o couro.',
      'Vai contar pra mamãe que o Vinny te pegou.',
      'Da próxima, pensa duas vezes antes de pagar.'
    ],
    rewardCosmetic: 'cb_trevo_rachado',
    rewardChips: 200,
    rewardXp: 80,
    tableId: 'mesa-do-vinny',
    style: 'Cauteloso, paga pouco, raramente blefa.'
  }
};

export function getRival(id) {
  return RIVALS[id] || null;
}

export function rivalsForNeighborhood(hoodId) {
  return Object.values(RIVALS).filter((r) => r.neighborhood === hoodId);
}
