import { bus, EVENTS } from '../core/events.js';
import { recomputeReputation } from './derived.js';
import { REPUTATION_LEVELS } from '../data/reputation.js';

export function awardChips(store, amount, reason = 'reward') {
  if (amount <= 0) return;
  store.state.player.chips += amount;
  bus.emit(EVENTS.CHIPS_AWARDED, { amount, reason });
}

export function deductChips(store, amount, reason = 'cost') {
  if (amount <= 0) return;
  const cur = store.state.player.chips;
  store.state.player.chips = Math.max(0, cur - amount);
  bus.emit(EVENTS.CHIPS_DEDUCTED, { amount: Math.min(amount, cur), reason });
}

export function setChips(store, amount) {
  store.state.player.chips = Math.max(0, amount);
}

export function awardReputation(store, xp, reason = 'mission') {
  if (xp <= 0) return;
  const prevLevel = store.state.player.reputation.level;
  store.state.player.reputation.xp += xp;
  const newLvl = recomputeReputation(store.state);
  bus.emit(EVENTS.REPUTATION_GAINED, { amount: xp, reason });
  if (newLvl.level > prevLevel) {
    bus.emit(EVENTS.LEVEL_UP, { from: prevLevel, to: newLvl.level, level: newLvl });
    applyLevelUnlocks(store, newLvl.level, prevLevel);
  }
}

function applyLevelUnlocks(store, newLevel, oldLevel) {
  for (const lvl of REPUTATION_LEVELS) {
    if (lvl.level > oldLevel && lvl.level <= newLevel) {
      for (const u of lvl.unlocks || []) parseAndUnlock(store, u);
    }
  }
}

function parseAndUnlock(store, id) {
  const [kind, val] = id.split(':');
  if (!val) return;
  if (kind === 'table' && !store.state.unlocks.tables.includes(val)) {
    store.state.unlocks.tables.push(val);
    bus.emit(EVENTS.TABLE_UNLOCKED, { id: val });
  } else if (kind === 'rival' && !store.state.unlocks.rivals.includes(val)) {
    store.state.unlocks.rivals.push(val);
  } else if (kind === 'hood' && !store.state.unlocks.neighborhoods.includes(val)) {
    store.state.unlocks.neighborhoods.push(val);
  } else if (kind === 'mode' && !store.state.unlocks.modes.includes(val)) {
    store.state.unlocks.modes.push(val);
  }
}

export function unlockTable(store, tableId) {
  if (!store.state.unlocks.tables.includes(tableId)) {
    store.state.unlocks.tables.push(tableId);
    bus.emit(EVENTS.TABLE_UNLOCKED, { id: tableId });
  }
}

export function unlockRival(store, rivalId) {
  if (!store.state.unlocks.rivals.includes(rivalId)) {
    store.state.unlocks.rivals.push(rivalId);
  }
}

export function unlockCosmetic(store, cosmeticId) {
  if (!store.state.unlocks.cosmetics.includes(cosmeticId)) {
    store.state.unlocks.cosmetics.push(cosmeticId);
    bus.emit(EVENTS.COSMETIC_UNLOCKED, { id: cosmeticId });
  }
}

export function equipCosmetic(store, slot, cosmeticId) {
  store.state.collection.cosmetics.equipped[slot] = cosmeticId;
}

export function advanceMission(store, missionId, delta = 1) {
  const cur = store.state.missions.progress[missionId] || 0;
  store.state.missions.progress[missionId] = cur + delta;
  bus.emit(EVENTS.MISSION_PROGRESS, { missionId, value: cur + delta });
}

export function setMissionProgress(store, missionId, value) {
  store.state.missions.progress[missionId] = value;
  bus.emit(EVENTS.MISSION_PROGRESS, { missionId, value });
}

export function completeMission(store, missionId) {
  if (store.state.missions.completed.includes(missionId)) return;
  store.state.missions.completed.push(missionId);
  store.state.missions.active = store.state.missions.active.filter((m) => m !== missionId);
  bus.emit(EVENTS.MISSION_COMPLETED, { missionId });
}

export function activateMission(store, missionId) {
  if (store.state.missions.active.includes(missionId)) return;
  if (store.state.missions.completed.includes(missionId)) return;
  store.state.missions.active.push(missionId);
}

export function markTutorialStep(store, stepId) {
  if (!store.state.tutorial.completed.includes(stepId)) {
    store.state.tutorial.completed.push(stepId);
  }
  store.state.tutorial.current = null;
}

export function setTutorialCurrent(store, stepId) {
  store.state.tutorial.current = stepId;
}

export function recordHandPlayed(store, summary) {
  store.state.meta.handsPlayed += 1;
  if (summary?.bestCategory != null) {
    const prev = store.state.meta.bestHand?.category ?? -1;
    if (summary.bestCategory > prev) {
      store.state.meta.bestHand = {
        category: summary.bestCategory,
        name: summary.bestName,
        at: Date.now()
      };
    }
  }
}

export function recordCardCollected(store, cardId) {
  if (!store.state.collection.cards.includes(cardId)) {
    store.state.collection.cards.push(cardId);
  }
}

export function setSetting(store, key, value) {
  store.state.settings[key] = value;
  if (key === 'reducedMotion') {
    document.body.classList.toggle('reduced-motion', !!value);
  }
}

export function resetSave(store, initial) {
  store.replace(initial);
}
