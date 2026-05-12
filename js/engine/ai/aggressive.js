import { registerArchetype } from './archetype.js';
import { ACTION, callAmount, validActions } from '../betting.js';
import { estimateStrength } from './hand-strength.js';

function aggressiveFactory(personality = {}) {
  const bluffRate = personality.bluffRate ?? 0.18;
  const raiseThreshold = personality.raiseThreshold ?? 0.45;

  return {
    id: 'aggressive',
    name: personality.name || 'Agressivo',
    decide(state, seat) {
      const me = state.players[seat];
      const valid = validActions(state, seat);
      const opponents = state.players.filter((p, i) => i !== seat && !p.folded).length;
      const strength = estimateStrength(me.holeCards, state.community, opponents, state.rng);
      const toCall = callAmount(state, seat);
      const willBluff = state.rng() < bluffRate;

      if (toCall === 0) {
        if (strength >= raiseThreshold || willBluff) {
          if (valid.includes(ACTION.RAISE)) {
            const raiseTo = state.currentBet + Math.max(state.bigBlind * 2, Math.floor(state.pot.total * 0.75));
            return { type: ACTION.RAISE, amount: Math.min(raiseTo, me.chips + me.currentBet) };
          }
        }
        return { type: ACTION.CHECK };
      }

      if (strength < 0.20 && !willBluff) return { type: ACTION.FOLD };
      if (strength >= raiseThreshold && valid.includes(ACTION.RAISE)) {
        const raiseTo = state.currentBet + Math.max(state.bigBlind * 2, Math.floor(state.pot.total * 0.8));
        return { type: ACTION.RAISE, amount: Math.min(raiseTo, me.chips + me.currentBet) };
      }
      return valid.includes(ACTION.CALL) ? { type: ACTION.CALL } : { type: ACTION.CHECK };
    }
  };
}

registerArchetype('aggressive', aggressiveFactory);
export { aggressiveFactory };
