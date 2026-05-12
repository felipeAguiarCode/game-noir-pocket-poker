import { awardReputation } from '../state/actions.js';

let store = null;

export function attachReputationSystem(s) {
  store = s;
}

export function awardForHandWon({ table, rivalDefeated }) {
  if (!store) return;
  const base = table?.repPerWin || 3;
  const bonus = rivalDefeated ? 30 : 0;
  awardReputation(store, base + bonus, rivalDefeated ? 'rival-defeated' : 'hand-won');
}

export function awardForTournamentWin(xp = 100) {
  if (!store) return;
  awardReputation(store, xp, 'tournament');
}
