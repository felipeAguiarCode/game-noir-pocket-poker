import { levelFromXp, xpToNextLevel } from '../data/reputation.js';

export function recomputeReputation(state) {
  const xp = state.player.reputation.xp;
  const lvl = levelFromXp(xp);
  state.player.reputation.level = lvl.level;
  state.player.reputation.title = lvl.title;
  return lvl;
}

export function progressTowardsNext(state) {
  return xpToNextLevel(state.player.reputation.xp);
}
