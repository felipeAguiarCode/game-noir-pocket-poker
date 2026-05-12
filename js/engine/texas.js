import { createDeck, shuffle, deal } from './cards.js';
import { createPot, calculateSidePots, distributeToWinners } from './pot.js';
import { applyAction, resetBettingRound, postBlind, callAmount, ACTION } from './betting.js';
import { evaluateBest } from './evaluator.js';
import { findWinners } from './compare.js';
import { EVENTS, bus } from '../core/events.js';

export const PHASE = {
  IDLE: 'idle',
  PREFLOP: 'preflop',
  FLOP: 'flop',
  TURN: 'turn',
  RIVER: 'river',
  SHOWDOWN: 'showdown',
  ENDED: 'ended'
};

export function createTexasGame({
  players,
  smallBlind = 10,
  bigBlind = 20,
  dealerSeat = 0,
  rng
}) {
  if (!Array.isArray(players) || players.length < 2) {
    throw new Error('Need at least 2 players');
  }
  if (!rng) throw new Error('rng required');

  const state = {
    phase: PHASE.IDLE,
    deck: [],
    community: [],
    players: players.map((p, i) => ({
      seat: i,
      name: p.name,
      chips: p.chips,
      holeCards: [],
      folded: false,
      allIn: false,
      currentBet: 0,
      totalContribution: 0,
      hasActed: false,
      isHuman: !!p.isHuman,
      ai: p.ai || null,
      avatar: p.avatar || null
    })),
    pot: createPot(),
    currentBet: 0,
    minRaise: bigBlind,
    smallBlind,
    bigBlind,
    dealerSeat,
    activeSeat: -1,
    lastAggressorSeat: null,
    rng,
    history: [],
    handNumber: 0,
    handResult: null
  };
  return state;
}

function activeOpponents(state) {
  return state.players.filter((p) => !p.folded);
}

function actableSeats(state) {
  return state.players.filter((p) => !p.folded && !p.allIn);
}

function nextSeat(state, fromSeat) {
  const n = state.players.length;
  for (let i = 1; i <= n; i++) {
    const seat = (fromSeat + i) % n;
    const p = state.players[seat];
    if (!p.folded && !p.allIn && p.chips > 0) return seat;
  }
  return -1;
}

function firstSeatAfter(state, fromSeat) {
  return nextSeat(state, fromSeat);
}

export function startHand(state) {
  state.handNumber += 1;
  state.phase = PHASE.PREFLOP;
  state.community = [];
  state.pot = createPot();
  state.currentBet = 0;
  state.minRaise = state.bigBlind;
  state.handResult = null;
  for (const p of state.players) {
    p.holeCards = [];
    p.folded = p.chips <= 0;
    p.allIn = false;
    p.currentBet = 0;
    p.totalContribution = 0;
    p.hasActed = false;
  }
  state.deck = shuffle(createDeck(), state.rng);

  bus.emit(EVENTS.HAND_START, { handNumber: state.handNumber });

  for (let i = 0; i < 2; i++) {
    for (const p of state.players) {
      if (p.folded) continue;
      const { drawn, remaining } = deal(state.deck, 1);
      p.holeCards.push(drawn[0]);
      state.deck = remaining;
    }
  }
  bus.emit(EVENTS.DEAL_HOLE, {});

  const sbSeat = firstSeatAfter(state, state.dealerSeat);
  const bbSeat = firstSeatAfter(state, sbSeat);
  postBlind(state, sbSeat, state.smallBlind);
  postBlind(state, bbSeat, state.bigBlind);
  state.currentBet = state.bigBlind;
  state.minRaise = state.bigBlind;
  state.lastAggressorSeat = bbSeat;

  state.activeSeat = firstSeatAfter(state, bbSeat);

  state.history.push({ type: 'start', dealer: state.dealerSeat, sb: sbSeat, bb: bbSeat });
  bus.emit(EVENTS.PLAYER_TURN, { seat: state.activeSeat });
}

export function performAction(state, seat, action) {
  if (state.phase === PHASE.SHOWDOWN || state.phase === PHASE.ENDED) {
    throw new Error('Hand already over');
  }
  if (seat !== state.activeSeat) {
    throw new Error(`Not seat ${seat}'s turn (active=${state.activeSeat})`);
  }
  const result = applyAction(state, seat, action);
  state.players[seat].hasActed = true;
  state.history.push(result);
  bus.emit(EVENTS.PLAYER_ACTION, result);

  if (activeOpponents(state).length === 1) {
    state.phase = PHASE.SHOWDOWN;
    return resolveShowdown(state);
  }

  if (isBettingRoundComplete(state)) {
    return advancePhase(state);
  }

  state.activeSeat = nextSeat(state, seat);
  bus.emit(EVENTS.PLAYER_TURN, { seat: state.activeSeat });
  return { next: 'await-action' };
}

export function isBettingRoundComplete(state) {
  const acting = actableSeats(state);
  if (acting.length <= 1) return true;
  for (const p of acting) {
    if (!p.hasActed) return false;
    if (p.currentBet !== state.currentBet) return false;
  }
  return true;
}

function advancePhase(state) {
  if (state.phase === PHASE.PREFLOP) return goToFlop(state);
  if (state.phase === PHASE.FLOP) return goToTurn(state);
  if (state.phase === PHASE.TURN) return goToRiver(state);
  if (state.phase === PHASE.RIVER) {
    state.phase = PHASE.SHOWDOWN;
    return resolveShowdown(state);
  }
  return { next: 'unknown' };
}

function dealCommunity(state, n) {
  const { drawn: burn, remaining: afterBurn } = deal(state.deck, 1);
  state.deck = afterBurn;
  const { drawn, remaining } = deal(state.deck, n);
  state.deck = remaining;
  state.community.push(...drawn);
  return drawn;
}

function goToFlop(state) {
  state.phase = PHASE.FLOP;
  const flop = dealCommunity(state, 3);
  resetBettingRound(state);
  for (const p of state.players) p.hasActed = false;
  bus.emit(EVENTS.DEAL_FLOP, { cards: flop });
  return openBetting(state);
}

function goToTurn(state) {
  state.phase = PHASE.TURN;
  const turn = dealCommunity(state, 1);
  resetBettingRound(state);
  for (const p of state.players) p.hasActed = false;
  bus.emit(EVENTS.DEAL_TURN, { card: turn[0] });
  return openBetting(state);
}

function goToRiver(state) {
  state.phase = PHASE.RIVER;
  const river = dealCommunity(state, 1);
  resetBettingRound(state);
  for (const p of state.players) p.hasActed = false;
  bus.emit(EVENTS.DEAL_RIVER, { card: river[0] });
  return openBetting(state);
}

function openBetting(state) {
  if (actableSeats(state).length < 2) {
    if (state.phase === PHASE.RIVER) {
      state.phase = PHASE.SHOWDOWN;
      return resolveShowdown(state);
    }
    return advancePhase(state);
  }
  state.activeSeat = firstSeatAfter(state, state.dealerSeat);
  bus.emit(EVENTS.PLAYER_TURN, { seat: state.activeSeat });
  return { next: 'await-action' };
}

export function resolveShowdown(state) {
  state.phase = PHASE.SHOWDOWN;
  const survivors = state.players.filter((p) => !p.folded);

  if (survivors.length === 1) {
    const winner = survivors[0];
    const pots = [{ amount: state.pot.total, eligibleSeats: [winner.seat] }];
    const distribution = applyDistribution(state, pots);
    bus.emit(EVENTS.SHOWDOWN, { survivors: [winner.seat], byCards: false });
    bus.emit(EVENTS.POT_WON, { winners: [winner.seat], amount: state.pot.total, distribution });
    return finishHand(state, [winner.seat], distribution);
  }

  const results = survivors.map((p) => ({
    seat: p.seat,
    result: evaluateBest(p.holeCards, state.community)
  }));

  const sidePots = calculateSidePots(state.pot, survivors.map((p) => p.seat));
  const distribution = {};
  const winningSeatsAggregate = new Set();

  for (const sp of sidePots) {
    const eligibleResults = results.filter((r) => sp.eligibleSeats.includes(r.seat));
    if (eligibleResults.length === 0) continue;
    const winnerIdx = findWinners(eligibleResults.map((r) => r.result));
    const winners = winnerIdx.map((i) => eligibleResults[i].seat);
    const split = distributeToWinners(sp.amount, winners);
    for (const seat in split) {
      distribution[seat] = (distribution[seat] || 0) + split[seat];
      winningSeatsAggregate.add(Number(seat));
    }
  }

  applyDistribution(state, [], distribution);

  bus.emit(EVENTS.SHOWDOWN, {
    survivors: survivors.map((p) => p.seat),
    byCards: true,
    results
  });
  bus.emit(EVENTS.POT_WON, {
    winners: [...winningSeatsAggregate],
    amount: state.pot.total,
    distribution
  });

  return finishHand(state, [...winningSeatsAggregate], distribution, results);
}

function applyDistribution(state, pots, prebuiltDistribution) {
  const distribution = prebuiltDistribution || {};
  if (!prebuiltDistribution) {
    for (const pot of pots) {
      const split = distributeToWinners(pot.amount, pot.eligibleSeats);
      for (const seat in split) {
        distribution[seat] = (distribution[seat] || 0) + split[seat];
      }
    }
  }
  for (const seat in distribution) {
    state.players[Number(seat)].chips += distribution[seat];
  }
  return distribution;
}

function finishHand(state, winners, distribution, results = null) {
  state.phase = PHASE.ENDED;
  state.handResult = {
    winners,
    distribution,
    pot: state.pot.total,
    community: [...state.community],
    results
  };
  bus.emit(EVENTS.HAND_END, state.handResult);
  return { next: 'hand-over', result: state.handResult };
}

export function rotateDealer(state) {
  state.dealerSeat = nextSeatWithChips(state, state.dealerSeat);
}

function nextSeatWithChips(state, fromSeat) {
  const n = state.players.length;
  for (let i = 1; i <= n; i++) {
    const seat = (fromSeat + i) % n;
    if (state.players[seat].chips > 0) return seat;
  }
  return fromSeat;
}
