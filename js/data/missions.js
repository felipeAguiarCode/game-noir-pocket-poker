export const MISSIONS = {
  m_first_win: {
    id: 'm_first_win',
    name: 'Primeira mão',
    description: 'Ganhe sua primeira mão de Texas Hold\'em.',
    target: 1,
    reward: { chips: 50, xp: 15 },
    trigger: 'hand-won',
    matches: ({ game, result, humanSeat }) => result.winners.includes(humanSeat) && game.mode !== 'three-card'
  },
  m_three_with_pair: {
    id: 'm_three_with_pair',
    name: 'Mãos firmes',
    description: 'Vença 3 mãos com par ou melhor.',
    target: 3,
    reward: { chips: 120, xp: 40 },
    trigger: 'hand-won-with-category',
    minCategory: 1,
    matches: ({ result, humanSeat, mySummary }) =>
      result.winners.includes(humanSeat) && (mySummary?.category ?? -1) >= 1
  },
  m_beat_vinny: {
    id: 'm_beat_vinny',
    name: 'Derrote Vinny',
    description: 'Tire o chapéu de Vinny Dois Dedos.',
    target: 1,
    reward: { chips: 200, xp: 80, cosmetic: 'cb_trevo_rachado' },
    trigger: 'rival-defeated',
    rivalId: 'vinny',
    matches: ({ rivalDefeated }) => rivalDefeated === 'vinny'
  },
  m_fold_smart: {
    id: 'm_fold_smart',
    name: 'Mãos para trás',
    description: 'Dê fold 3 vezes em mãos ruins.',
    target: 3,
    reward: { chips: 50, xp: 20 },
    trigger: 'human-folded',
    matches: () => true
  },
  m_handful_chips: {
    id: 'm_handful_chips',
    name: 'Punhado de fichas',
    description: 'Acumule 1.000 fichas no total.',
    target: 1000,
    reward: { chips: 0, xp: 30, cosmetic: 'frame_neon_green' },
    trigger: 'chips-snapshot',
    matches: ({ chips }) => chips >= 1000,
    completionMode: 'threshold'
  }
};

export function getMission(id) {
  return MISSIONS[id] || null;
}
