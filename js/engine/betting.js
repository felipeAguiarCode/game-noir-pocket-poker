export const ACTION = {
  FOLD: 'fold',
  CHECK: 'check',
  CALL: 'call',
  RAISE: 'raise',
  ALL_IN: 'all-in'
};

export function callAmount(state, seat) {
  const player = state.players[seat];
  if (!player || player.folded || player.allIn) return 0;
  const need = state.currentBet - player.currentBet;
  return Math.max(0, Math.min(need, player.chips));
}

export function minRaiseAmount(state) {
  return state.minRaise || state.bigBlind || 1;
}

export function validActions(state, seat) {
  const player = state.players[seat];
  if (!player || player.folded || player.allIn) return [];
  const toCall = callAmount(state, seat);
  const actions = [ACTION.FOLD];
  if (toCall === 0) actions.push(ACTION.CHECK);
  else if (player.chips > 0) actions.push(ACTION.CALL);
  if (player.chips > toCall) actions.push(ACTION.RAISE);
  if (player.chips > 0) actions.push(ACTION.ALL_IN);
  return actions;
}

export function applyAction(state, seat, action) {
  const player = state.players[seat];
  if (!player) throw new Error('Invalid seat');
  if (player.folded || player.allIn) throw new Error('Seat cannot act');

  const valid = validActions(state, seat);
  if (!valid.includes(action.type)) {
    throw new Error(`Invalid action ${action.type} for seat ${seat}; valid: ${valid.join(',')}`);
  }

  if (action.type === ACTION.FOLD) {
    player.folded = true;
    return { type: ACTION.FOLD, seat };
  }

  if (action.type === ACTION.CHECK) {
    return { type: ACTION.CHECK, seat };
  }

  if (action.type === ACTION.CALL) {
    const amount = callAmount(state, seat);
    payInto(state, seat, amount);
    return { type: ACTION.CALL, seat, amount };
  }

  if (action.type === ACTION.RAISE) {
    const toCall = callAmount(state, seat);
    const raiseTo = action.amount;
    if (raiseTo <= state.currentBet) {
      throw new Error('Raise amount must exceed current bet');
    }
    const additional = raiseTo - state.currentBet;
    if (additional < minRaiseAmount(state)) {
      throw new Error(`Min raise is ${minRaiseAmount(state)}`);
    }
    const totalToPay = (raiseTo - player.currentBet);
    const actualPaid = Math.min(totalToPay, player.chips);
    payInto(state, seat, actualPaid);
    state.minRaise = additional;
    state.currentBet = player.currentBet;
    state.lastAggressorSeat = seat;
    if (player.chips === 0) player.allIn = true;
    return { type: ACTION.RAISE, seat, to: state.currentBet, amount: actualPaid };
  }

  if (action.type === ACTION.ALL_IN) {
    const amount = player.chips;
    const newBet = player.currentBet + amount;
    payInto(state, seat, amount);
    if (newBet > state.currentBet) {
      const raised = newBet - state.currentBet;
      state.minRaise = Math.max(state.minRaise || 0, raised);
      state.currentBet = newBet;
      state.lastAggressorSeat = seat;
    }
    player.allIn = true;
    return { type: ACTION.ALL_IN, seat, amount };
  }

  throw new Error('Unhandled action');
}

function payInto(state, seat, amount) {
  if (amount <= 0) return;
  const player = state.players[seat];
  player.chips -= amount;
  player.currentBet += amount;
  player.totalContribution += amount;
  state.pot.total += amount;
  state.pot.contributions.set(seat, (state.pot.contributions.get(seat) || 0) + amount);
  if (player.chips === 0) player.allIn = true;
}

export function resetBettingRound(state) {
  for (const p of state.players) {
    if (p) p.currentBet = 0;
  }
  state.currentBet = 0;
  state.minRaise = state.bigBlind || 1;
  state.lastAggressorSeat = null;
}

export function postBlind(state, seat, amount) {
  const player = state.players[seat];
  if (!player) return;
  const actual = Math.min(amount, player.chips);
  payInto(state, seat, actual);
  if (actual > state.currentBet) state.currentBet = actual;
}
