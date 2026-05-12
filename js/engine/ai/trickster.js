import { registerArchetype } from './archetype.js';
import { ACTION, callAmount, validActions } from '../betting.js';
import { estimateStrength } from './hand-strength.js';

function tricksterFactory(personality = {}) {
  const bluffRate = personality.bluffRate ?? 0.30;
  const slowPlayRate = personality.slowPlayRate ?? 0.25;

  return {
    id: 'trickster',
    name: personality.name || 'Trapaceiro',
    decide(state, seat) {
      const me = state.players[seat];
      const valid = validActions(state, seat);
      const opponents = state.players.filter((p, i) => i !== seat && !p.folded).length;
      const strength = estimateStrength(me.holeCards, state.community, opponents, state.rng);
      const toCall = callAmount(state, seat);
      const willBluff = state.rng() < bluffRate;
      const willSlowPlay = strength >= 0.75 && state.rng() < slowPlayRate;

      if (toCall === 0) {
        if (willSlowPlay) return { type: ACTION.CHECK };
        if ((strength >= 0.55 || willBluff) && valid.includes(ACTION.RAISE)) {
          const raiseTo = state.currentBet + Math.max(state.bigBlind, Math.floor(state.pot.total * 0.85));
          return { type: ACTION.RAISE, amount: Math.min(raiseTo, me.chips + me.currentBet) };
        }
        return { type: ACTION.CHECK };
      }

      if (strength < 0.25 && !willBluff) return { type: ACTION.FOLD };
      if ((strength >= 0.65 || willBluff) && valid.includes(ACTION.RAISE)) {
        const raiseTo = state.currentBet + Math.max(state.bigBlind, Math.floor(state.pot.total * 0.9));
        return { type: ACTION.RAISE, amount: Math.min(raiseTo, me.chips + me.currentBet) };
      }
      return valid.includes(ACTION.CALL) ? { type: ACTION.CALL } : { type: ACTION.CHECK };
    }
  };
}

registerArchetype('trickster', tricksterFactory);
export { tricksterFactory };
