import { bus, EVENTS } from '../core/events.js';
import { unlockTable, unlockRival } from '../state/actions.js';
import { TABLES } from '../data/tables.js';

let store = null;

export function attachUnlocksSystem(s) {
  store = s;
  bus.on(EVENTS.LEVEL_UP, ({ to }) => {
    evaluate(to);
  });
}

function evaluate(level) {
  if (!store) return;
  for (const t of Object.values(TABLES)) {
    if (t.minLevel <= level && !store.state.unlocks.tables.includes(t.id)) {
      unlockTable(store, t.id);
    }
  }
}

export function isTableAccessible(state, tableId) {
  const t = TABLES[tableId];
  if (!t) return false;
  if (!state.unlocks.tables.includes(tableId)) return false;
  if (state.player.reputation.level < t.minLevel) return false;
  return true;
}
