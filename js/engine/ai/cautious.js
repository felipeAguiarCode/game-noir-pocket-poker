import { registerArchetype } from './archetype.js';
import { ACTION, callAmount, validActions } from '../betting.js';
import { estimateStrength } from './hand-strength.js';

function cautiousFactory(personality = {}) {
  const noise = personality.noise ?? 0.05;
  const callThreshold = personality.callThreshold ?? 0.35;
  const raiseThreshold = personality.raiseThreshold ?? 0.68;

  return {
    id: 'cautious',
    name: personality.name || 'Cauteloso',
    decide(state, seat) {
      const me = state.players[seat];
      const valid = validActions(state, seat);
      const opponents = state.players.filter(
        (p, i) => i !== seat && !p.folded
      ).length;

      const baseStrength = estimateStrength(
        me.holeCards,
        state.community,
        opponents,
        state.rng
      );
      const jitter = (state.rng() - 0.5) * 2 * noise;
      const strength = Math.max(0, Math.min(1, baseStrength + jitter));

      const toCall = callAmount(state, seat);
      const potOdds = toCall === 0 ? 0 : toCall / (state.pot.total + toCall);

      if (toCall === 0) {
        if (strength >= raiseThreshold && valid.includes(ACTION.RAISE)) {
          const raiseTo = state.currentBet + Math.max(state.bigBlind, Math.floor(state.pot.total * 0.5));
          return { type: ACTION.RAISE, amount: Math.min(raiseTo, me.chips + me.currentBet) };
        }
        return { type: ACTION.CHECK };
      }

      if (strength < callThreshold) {
        if (strength + 0.10 < potOdds) return { type: ACTION.FOLD };
        if (toCall <= me.chips * 0.05) return { type: ACTION.CALL };
        return { type: ACTION.FOLD };
      }

      if (strength < raiseThreshold) {
        if (toCall > me.chips * 0.40 && strength < callThreshold + 0.15) {
          return { type: ACTION.FOLD };
        }
        return valid.includes(ACTION.CALL) ? { type: ACTION.CALL } : { type: ACTION.CHECK };
      }

      if (valid.includes(ACTION.RAISE)) {
        const raiseTo = state.currentBet + Math.max(state.bigBlind, Math.floor(state.pot.total * 0.65));
        return { type: ACTION.RAISE, amount: Math.min(raiseTo, me.chips + me.currentBet) };
      }
      return valid.includes(ACTION.CALL) ? { type: ACTION.CALL } : { type: ACTION.CHECK };
    }
  };
}

registerArchetype('cautious', cautiousFactory);
export { cautiousFactory };
