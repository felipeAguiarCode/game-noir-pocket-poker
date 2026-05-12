import { createDeck, shuffle, deal } from './cards.js';
import { evaluate5, CATEGORY, compareResults } from './evaluator.js';
import { EVENTS, bus } from '../core/events.js';

export const CB_PHASE = {
  IDLE: 'idle',
  WAITING_DECISION: 'waiting-decision',
  RESOLVED: 'resolved'
};

export const CB_DECISION = {
  PLAY: 'play',
  FOLD: 'fold'
};

export const CB_OUTCOME = {
  WIN: 'win',
  LOSE: 'lose',
  PUSH: 'push',
  FOLD: 'fold',
  DEALER_NOT_QUALIFIED: 'dealer-not-qualified'
};

export const PLAY_PAYOUT_TABLE = {
  [CATEGORY.HIGH_CARD]: 1,
  [CATEGORY.PAIR]: 1,
  [CATEGORY.TWO_PAIR]: 2,
  [CATEGORY.THREE_OF_A_KIND]: 3,
  [CATEGORY.STRAIGHT]: 4,
  [CATEGORY.FLUSH]: 5,
  [CATEGORY.FULL_HOUSE]: 7,
  [CATEGORY.FOUR_OF_A_KIND]: 20,
  [CATEGORY.STRAIGHT_FLUSH]: 50
};

export const ROYAL_FLUSH_MULTIPLIER = 100;

export function createCaribbeanGame({ ante, playerChips, rng }) {
  if (!ante || ante <= 0) throw new Error('ante must be positive');
  if (!rng) throw new Error('rng required');
  return {
    phase: CB_PHASE.IDLE,
    ante,
    playBet: 0,
    playerChips,
    playerHand: [],
    dealerHand: [],
    dealerUpCard: null,
    playerEval: null,
    dealerEval: null,
    outcome: null,
    payout: 0,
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

  const deck = shuffle(createDeck(), state.rng);
  const a = deal(deck, 5);
  state.playerHand = a.drawn;
  const b = deal(a.remaining, 5);
  state.dealerHand = b.drawn;
  state.dealerUpCard = state.dealerHand[0];

  state.playerEval = evaluate5(state.playerHand);
  state.phase = CB_PHASE.WAITING_DECISION;

  bus.emit(EVENTS.HAND_START, { mode: 'caribbean' });
  bus.emit(EVENTS.DEAL_HOLE, { player: state.playerHand, dealerUp: state.dealerUpCard });
  bus.emit(EVENTS.PLAYER_TURN, { seat: 0 });

  return { phase: state.phase, playerEval: state.playerEval };
}

export function decide(state, decision) {
  if (state.phase !== CB_PHASE.WAITING_DECISION) {
    throw new Error('Cannot decide now');
  }
  if (decision === CB_DECISION.FOLD) {
    state.outcome = CB_OUTCOME.FOLD;
    state.phase = CB_PHASE.RESOLVED;
    state.payout = 0;
    bus.emit(EVENTS.PLAYER_ACTION, { type: 'fold' });
    finalize(state);
    return state;
  }
  if (decision === CB_DECISION.PLAY) {
    const playCost = state.ante * 2;
    if (state.playerChips < playCost) {
      throw new Error('Insufficient chips for play bet (2x ante)');
    }
    state.playerChips -= playCost;
    state.playBet = playCost;
    bus.emit(EVENTS.PLAYER_ACTION, { type: 'play', amount: state.playBet });
    resolve(state);
    return state;
  }
  throw new Error('Unknown decision');
}

function dealerQualifies(dealerEval) {
  if (dealerEval.category >= CATEGORY.PAIR) return true;
  if (dealerEval.category === CATEGORY.HIGH_CARD) {
    const ranks = dealerEval.tiebreakers;
    if (ranks[0] === 14 && ranks[1] === 13) return true;
  }
  return false;
}

function playMultiplier(playerEval) {
  if (
    playerEval.category === CATEGORY.STRAIGHT_FLUSH &&
    playerEval.tiebreakers[0] === 14
  ) {
    return ROYAL_FLUSH_MULTIPLIER;
  }
  return PLAY_PAYOUT_TABLE[playerEval.category] ?? 1;
}

function resolve(state) {
  state.dealerEval = evaluate5(state.dealerHand);
  bus.emit(EVENTS.SHOWDOWN, {
    playerHand: state.playerHand,
    dealerHand: state.dealerHand,
    playerEval: state.playerEval,
    dealerEval: state.dealerEval
  });

  if (!dealerQualifies(state.dealerEval)) {
    state.outcome = CB_OUTCOME.DEALER_NOT_QUALIFIED;
    state.payout = state.ante * 2 + state.playBet;
    state.phase = CB_PHASE.RESOLVED;
    finalize(state);
    return;
  }

  const cmp = compareResults(state.playerEval, state.dealerEval);
  if (cmp > 0) {
    state.outcome = CB_OUTCOME.WIN;
    const playWin = state.playBet * playMultiplier(state.playerEval);
    state.payout = state.ante * 2 + state.playBet + playWin;
  } else if (cmp < 0) {
    state.outcome = CB_OUTCOME.LOSE;
    state.payout = 0;
  } else {
    state.outcome = CB_OUTCOME.PUSH;
    state.payout = state.ante + state.playBet;
  }
  state.phase = CB_PHASE.RESOLVED;
  finalize(state);
}

function finalize(state) {
  if (state.payout > 0) state.playerChips += state.payout;
  const cost = state.outcome === CB_OUTCOME.FOLD ? state.ante : state.ante + state.playBet;
  const net = state.payout - cost;
  bus.emit(EVENTS.POT_WON, {
    winners:
      state.outcome === CB_OUTCOME.WIN ||
      state.outcome === CB_OUTCOME.DEALER_NOT_QUALIFIED
        ? [0]
        : [],
    amount: state.payout,
    net
  });
  bus.emit(EVENTS.HAND_END, {
    outcome: state.outcome,
    payout: state.payout,
    net
  });
}
