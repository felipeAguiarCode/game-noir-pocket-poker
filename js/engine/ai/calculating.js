import { registerArchetype } from './archetype.js';
import { ACTION, callAmount, validActions } from '../betting.js';
import { estimateStrength } from './hand-strength.js';

function calculatingFactory(personality = {}) {
  return {
    id: 'calculating',
    name: personality.name || 'Calculista',
    decide(state, seat) {
      const me = state.players[seat];
      const valid = validActions(state, seat);
      const opponents = state.players.filter((p, i) => i !== seat && !p.folded).length;
      const strength = estimateStrength(me.holeCards, state.community, opponents, state.rng);
      const toCall = callAmount(state, seat);
      const potOdds = toCall === 0 ? 0 : toCall / (state.pot.total + toCall);

      if (toCall === 0) {
        if (strength >= 0.60 && valid.includes(ACTION.RAISE)) {
          const raiseTo = state.currentBet + Math.max(state.bigBlind, Math.floor(state.pot.total * 0.6));
          return { type: ACTION.RAISE, amount: Math.min(raiseTo, me.chips + me.currentBet) };
        }
        return { type: ACTION.CHECK };
      }

      if (strength < potOdds + 0.05) return { type: ACTION.FOLD };
      if (strength >= 0.72 && valid.includes(ACTION.RAISE)) {
        const raiseTo = state.currentBet + Math.max(state.bigBlind, Math.floor(state.pot.total * 0.6));
        return { type: ACTION.RAISE, amount: Math.min(raiseTo, me.chips + me.currentBet) };
      }
      return valid.includes(ACTION.CALL) ? { type: ACTION.CALL } : { type: ACTION.CHECK };
    }
  };
}

registerArchetype('calculating', calculatingFactory);
export { calculatingFactory };
