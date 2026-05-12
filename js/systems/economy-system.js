import { awardChips, deductChips } from '../state/actions.js';

let store = null;

export function attachEconomySystem(s) {
  store = s;
}

export function applyBuyIn(amount) {
  if (!store) throw new Error('Economy system not attached');
  if (store.state.player.chips < amount) return false;
  deductChips(store, amount, 'buy-in');
  return true;
}

export function settleTableExit(finalSeatChips, buyIn) {
  if (!store) throw new Error('Economy system not attached');
  const delta = finalSeatChips - buyIn;
  if (delta > 0) awardChips(store, delta, 'cash-out');
  else if (delta < 0) deductChips(store, -delta, 'table-loss');
  return delta;
}

export function settleAbsolute(finalSeatChips) {
  if (!store) throw new Error('Economy system not attached');
  store.state.player.chips += finalSeatChips;
}

export function canAfford(amount) {
  if (!store) return false;
  return store.state.player.chips >= amount;
}
