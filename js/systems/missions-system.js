import { MISSIONS } from '../data/missions.js';
import { advanceMission, completeMission, awardChips, awardReputation, unlockCosmetic, setMissionProgress } from '../state/actions.js';
import { bus, EVENTS } from '../core/events.js';
import { showToast } from '../ui/toast.js';

let store = null;

export function attachMissionsSystem(s) {
  store = s;
}

export function reportHandEnd({ game, result, humanSeat = 0, mySummary, rivalDefeated }) {
  if (!store) return;
  const active = [...store.state.missions.active];
  for (const mid of active) {
    const m = MISSIONS[mid];
    if (!m) continue;
    if (m.trigger === 'hand-won' || m.trigger === 'hand-won-with-category') {
      if (m.matches({ game, result, humanSeat, mySummary })) {
        advanceMission(store, mid);
        checkCompletion(mid);
      }
    } else if (m.trigger === 'rival-defeated') {
      if (rivalDefeated && m.matches({ rivalDefeated })) {
        advanceMission(store, mid);
        checkCompletion(mid);
      }
    }
  }
  evaluateThresholdMissions();
}

export function reportFold(/* { game, seat } */) {
  if (!store) return;
  const active = [...store.state.missions.active];
  for (const mid of active) {
    const m = MISSIONS[mid];
    if (!m || m.trigger !== 'human-folded') continue;
    advanceMission(store, mid);
    checkCompletion(mid);
  }
}

export function evaluateThresholdMissions() {
  if (!store) return;
  const chips = store.state.player.chips;
  const active = [...store.state.missions.active];
  for (const mid of active) {
    const m = MISSIONS[mid];
    if (!m || m.completionMode !== 'threshold') continue;
    if (m.matches({ chips })) {
      setMissionProgress(store, mid, m.target);
      checkCompletion(mid);
    }
  }
}

function checkCompletion(mid) {
  const m = MISSIONS[mid];
  const progress = store.state.missions.progress[mid] || 0;
  if (progress >= m.target) {
    completeMission(store, mid);
    applyReward(m);
    showToast(`Missão: ${m.name}`, 'reward');
  }
}

function applyReward(mission) {
  const r = mission.reward || {};
  if (r.chips) awardChips(store, r.chips, `mission:${mission.id}`);
  if (r.xp) awardReputation(store, r.xp, `mission:${mission.id}`);
  if (r.cosmetic) unlockCosmetic(store, r.cosmetic);
}

bus.on(EVENTS.CHIPS_AWARDED, () => evaluateThresholdMissions());
