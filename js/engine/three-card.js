import { createDeck, shuffle, deal } from './cards.js';
import { evaluate3, CATEGORY_3 } from './evaluator.js';
import { EVENTS, bus } from '../core/events.js';

export const TC_PHASE = {
  IDLE: 'idle',
  WAITING_DECISION: 'waiting-decision',
  RESOLVED: 'resolved'
};

export const TC_DECISION = {
  PLAY: 'play',
  FOLD: 'fold'
};

export const TC_OUTCOME = {
  WIN: 'win',
  LOSE: 'lose',
  PUSH: 'push',
  FOLD: 'fold',
  DEALER_NOT_QUALIFIED: 'dealer-not-qualified'
};

const ANTE_BONUS = {
  [CATEGORY_3.STRAIGHT]: 1,
  [CATEGORY_3.THREE_OF_A_KIND]: 4,
  [CATEGORY_3.STRAIGHT_FLUSH]: 5
};

export function createThreeCardGame({ ante, playerChips, rng }) {
  if (!ante || ante <= 0) throw new Error('ante must be positive');
  if (!rng) throw new Error('rng required');
  return {
    phase: TC_PHASE.IDLE,
    ante,
    playBet: 0,
    playerChips,
    playerHand: [],
    dealerHand: [],
    playerEval: null,
    dealerEval: null,
    outcome: null,
    payout: 0,
    bonusPayout: 0,
    rng
  };
}

export function startHand(state) {
  if (state.playerChips < state.ante) {
    throw new Error('Insufficient chips for ante');
  }
  state.playerChips -= state.ante;
  state.playBet = 0;
  state.outcome = null;
  state.payout = 0;
  state.bonusPayout = 0;

  const deck = shuffle(createDeck(), state.rng);
  const a = deal(deck, 3);
  state.playerHand = a.drawn;
  const b = deal(a.remaining, 3);
  state.dealerHand = b.drawn;

  state.playerEval = evaluate3(state.playerHand);
  state.phase = TC_PHASE.WAITING_DECISION;

  bus.emit(EVENTS.HAND_START, { mode: 'three-card' });
  bus.emit(EVENTS.DEAL_HOLE, { player: state.playerHand });
  bus.emit(EVENTS.PLAYER_TURN, { seat: 0 });

  return { phase: state.phase, playerEval: state.playerEval };
}

export function decide(state, decision) {
  if (state.phase !== TC_PHASE.WAITING_DECISION) {
    throw new Error('Cannot decide now');
  }
  if (decision === TC_DECISION.FOLD) {
    state.outcome = TC_OUTCOME.FOLD;
    state.phase = TC_PHASE.RESOLVED;
    state.payout = 0;
    bus.emit(EVENTS.PLAYER_ACTION, { type: 'fold' });
    finalize(state);
    return state;
  }

  if (decision === TC_DECISION.PLAY) {
    if (state.playerChips < state.ante) {
      throw new Error('Insufficient chips for play bet');
    }
    state.playerChips -= state.ante;
    state.playBet = state.ante;
    bus.emit(EVENTS.PLAYER_ACTION, { type: 'play', amount: state.playBet });
    resolve(state);
    return state;
  }

  throw new Error('Unknown decision');
}

function dealerQualifies(dealerEval) {
  if (dealerEval.category > CATEGORY_3.HIGH_CARD) return true;
  return dealerEval.tiebreakers[0] >= 12;
}

function compareHands(a, b) {
  if (a.category !== b.category) return a.category - b.category;
  for (let i = 0; i < Math.max(a.tiebreakers.length, b.tiebreakers.length); i++) {
    const av = a.tiebreakers[i] ?? 0;
    const bv = b.tiebreakers[i] ?? 0;
    if (av !== bv) return av - bv;
  }
  return 0;
}

function resolve(state) {
  state.dealerEval = evaluate3(state.dealerHand);
  bus.emit(EVENTS.SHOWDOWN, {
    playerHand: state.playerHand,
    dealerHand: state.dealerHand,
    playerEval: state.playerEval,
    dealerEval: state.dealerEval
  });

  const bonusMul = ANTE_BONUS[state.playerEval.category];
  if (bonusMul) state.bonusPayout = state.ante * bonusMul;

  if (!dealerQualifies(state.dealerEval)) {
    state.outcome = TC_OUTCOME.DEALER_NOT_QUALIFIED;
    state.payout = state.ante * 2 + state.playBet + state.bonusPayout;
    state.phase = TC_PHASE.RESOLVED;
    finalize(state);
    return;
  }

  const cmp = compareHands(state.playerEval, state.dealerEval);
  if (cmp > 0) {
    state.outcome = TC_OUTCOME.WIN;
    state.payout = state.ante * 2 + state.playBet * 2 + state.bonusPayout;
  } else if (cmp < 0) {
    state.outcome = TC_OUTCOME.LOSE;
    state.payout = state.bonusPayout;
  } else {
    state.outcome = TC_OUTCOME.PUSH;
    state.payout = state.ante + state.playBet + state.bonusPayout;
  }
  state.phase = TC_PHASE.RESOLVED;
  finalize(state);
}

function finalize(state) {
  if (state.payout > 0) state.playerChips += state.payout;
  const net = state.payout - (state.outcome === TC_OUTCOME.FOLD ? state.ante : state.ante + state.playBet);
  bus.emit(EVENTS.POT_WON, {
    winners: state.outcome === TC_OUTCOME.WIN || state.outcome === TC_OUTCOME.DEALER_NOT_QUALIFIED ? [0] : [],
    amount: state.payout,
    net
  });
  bus.emit(EVENTS.HAND_END, {
    outcome: state.outcome,
    payout: state.payout,
    net,
    bonus: state.bonusPayout
  });
}
