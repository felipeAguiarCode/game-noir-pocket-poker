import { levelFromXp, xpToNextLevel } from '../data/reputation.js';

export function getChips(state) {
  return state.player.chips;
}

export function getReputation(state) {
  return state.player.reputation;
}

export function getReputationProgress(state) {
  return xpToNextLevel(state.player.reputation.xp);
}

export function isTableUnlocked(state, tableId) {
  return state.unlocks.tables.includes(tableId);
}

export function isModeUnlocked(state, modeId) {
  return state.unlocks.modes.includes(modeId);
}

export function isRivalUnlocked(state, rivalId) {
  return state.unlocks.rivals.includes(rivalId);
}

export function isNeighborhoodUnlocked(state, hoodId) {
  return state.unlocks.neighborhoods.includes(hoodId);
}

export function getMissionProgress(state, missionId) {
  return state.missions.progress[missionId] || 0;
}

export function isMissionActive(state, missionId) {
  return state.missions.active.includes(missionId);
}

export function isMissionCompleted(state, missionId) {
  return state.missions.completed.includes(missionId);
}

export function hasCosmetic(state, cosmeticId) {
  return state.unlocks.cosmetics.includes(cosmeticId);
}

export function getEquippedCosmetics(state) {
  return state.collection.cosmetics.equipped;
}

export function isTutorialDone(state, stepId) {
  return state.tutorial.completed.includes(stepId);
}

export function canAffordBuyIn(state, amount) {
  return state.player.chips >= amount;
}
