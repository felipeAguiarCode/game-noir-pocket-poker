import { createDeck, shuffle, card, cardLabel } from '../js/engine/cards.js';
import { evaluate5, evaluate3, evaluateBest, CATEGORY, CATEGORY_3 } from '../js/engine/evaluator.js';
import { compareHands } from '../js/engine/compare.js';
import { createRng } from '../js/core/rng.js';
import { createTexasGame, startHand, performAction, PHASE } from '../js/engine/texas.js';
import { ACTION, validActions, callAmount } from '../js/engine/betting.js';
import { createBot } from '../js/engine/ai/archetype.js';
import '../js/engine/ai/cautious.js';
import { createThreeCardGame, startHand as startTcHand, decide, TC_DECISION, TC_OUTCOME } from '../js/engine/three-card.js';
import { createCaribbeanGame, startHand as startCbHand, decide as decideCb, CB_DECISION, CB_OUTCOME, CB_PHASE } from '../js/engine/caribbean.js';

let passed = 0;
let failed = 0;
function check(name, cond, extra = '') {
  if (cond) {
    passed++;
    console.log(`  ✓ ${name}`);
  } else {
    failed++;
    console.log(`  ✗ ${name} ${extra}`);
  }
}

console.log('\n--- Evaluator: 5-card hands ---');
{
  const royal = [card(14, 0), card(13, 0), card(12, 0), card(11, 0), card(10, 0)];
  const r = evaluate5(royal);
  check('Royal Flush category', r.category === CATEGORY.STRAIGHT_FLUSH);
  check('Royal Flush top=14', r.tiebreakers[0] === 14);
  check('Royal Flush name', r.name === 'Royal Flush');
}
{
  const wheel = [card(14, 1), card(2, 2), card(3, 3), card(4, 0), card(5, 1)];
  const r = evaluate5(wheel);
  check('Wheel straight category', r.category === CATEGORY.STRAIGHT);
  check('Wheel top=5', r.tiebreakers[0] === 5);
}
{
  const fh = [card(14, 0), card(14, 1), card(14, 2), card(13, 0), card(13, 1)];
  const r = evaluate5(fh);
  check('Full House A over K', r.category === CATEGORY.FULL_HOUSE);
  check('FH tiebreakers', r.tiebreakers[0] === 14 && r.tiebreakers[1] === 13);
}
{
  const tp = [card(14, 0), card(14, 1), card(13, 2), card(13, 3), card(7, 0)];
  const r = evaluate5(tp);
  check('Two Pair AK', r.category === CATEGORY.TWO_PAIR);
  check('Two Pair kicker=7', r.tiebreakers[2] === 7);
}
{
  const quad = [card(7, 0), card(7, 1), card(7, 2), card(7, 3), card(14, 0)];
  const r = evaluate5(quad);
  check('Four 7s', r.category === CATEGORY.FOUR_OF_A_KIND);
  check('Quads kicker=A', r.tiebreakers[1] === 14);
}
{
  const hc = [card(14, 0), card(11, 1), card(8, 2), card(5, 3), card(2, 0)];
  const r = evaluate5(hc);
  check('High Card A', r.category === CATEGORY.HIGH_CARD);
  check('HC tiebreakers first=14', r.tiebreakers[0] === 14);
}

console.log('\n--- Evaluator: compareHands ---');
{
  const a = evaluate5([card(10, 0), card(10, 1), card(5, 2), card(3, 3), card(2, 0)]);
  const b = evaluate5([card(9, 0), card(9, 1), card(14, 2), card(13, 3), card(2, 0)]);
  check('Pair of 10s beats pair of 9s', compareHands(a, b) > 0);
}
{
  const a = evaluate5([card(14, 0), card(14, 1), card(7, 2), card(5, 3), card(2, 0)]);
  const b = evaluate5([card(14, 2), card(14, 3), card(7, 0), card(5, 1), card(2, 1)]);
  check('Same hands tie', compareHands(a, b) === 0);
}

console.log('\n--- Evaluator: evaluateBest (7-card) ---');
{
  const hole = [card(14, 0), card(14, 1)];
  const community = [card(14, 2), card(14, 3), card(7, 0), card(5, 1), card(2, 1)];
  const r = evaluateBest(hole, community);
  check('Quads from 7 cards', r.category === CATEGORY.FOUR_OF_A_KIND);
  check('Quads tiebreaker A,kicker=7', r.tiebreakers[0] === 14 && r.tiebreakers[1] === 7);
}

console.log('\n--- Evaluator: 3-card ---');
{
  const sf = evaluate3([card(11, 0), card(10, 0), card(9, 0)]);
  check('3-card Straight Flush', sf.category === CATEGORY_3.STRAIGHT_FLUSH);
}
{
  const trips = evaluate3([card(7, 0), card(7, 1), card(7, 2)]);
  check('3-card Three of a Kind', trips.category === CATEGORY_3.THREE_OF_A_KIND);
}
{
  const straight = evaluate3([card(8, 0), card(7, 1), card(6, 2)]);
  check('3-card Straight', straight.category === CATEGORY_3.STRAIGHT);
}
{
  const wheel3 = evaluate3([card(14, 1), card(2, 2), card(3, 3)]);
  check('3-card Wheel A-2-3', wheel3.category === CATEGORY_3.STRAIGHT);
  check('3-card Wheel top=3', wheel3.tiebreakers[0] === 3);
}
{
  const flush = evaluate3([card(14, 0), card(7, 0), card(2, 0)]);
  check('3-card Flush', flush.category === CATEGORY_3.FLUSH);
}
{
  const pair = evaluate3([card(11, 0), card(11, 1), card(2, 2)]);
  check('3-card Pair of Jacks', pair.category === CATEGORY_3.PAIR);
}

console.log('\n--- Texas Hold\'em: full hand 1 human + 2 cautious bots ---');
{
  const rng = createRng(42);
  const cautiousA = createBot('cautious', { name: 'Vinny' });
  const cautiousB = createBot('cautious', { name: 'Mike' });
  const game = createTexasGame({
    players: [
      { name: 'You', chips: 1000, isHuman: true },
      { name: 'Vinny', chips: 1000, ai: cautiousA },
      { name: 'Mike', chips: 1000, ai: cautiousB }
    ],
    smallBlind: 10,
    bigBlind: 20,
    dealerSeat: 0,
    rng
  });

  startHand(game);
  check('After startHand: phase=preflop', game.phase === PHASE.PREFLOP);
  check('Hole cards distributed', game.players.every(p => p.holeCards.length === 2));
  check('Blinds posted (pot=30)', game.pot.total === 30);
  check('Active seat is after BB', game.activeSeat === 0);

  let safetyCounter = 0;
  while (game.phase !== PHASE.ENDED && safetyCounter < 200) {
    safetyCounter++;
    const seat = game.activeSeat;
    const player = game.players[seat];
    if (!player) break;

    let action;
    if (player.isHuman) {
      const valid = validActions(game, seat);
      if (valid.includes(ACTION.CHECK)) action = { type: ACTION.CHECK };
      else if (valid.includes(ACTION.CALL)) action = { type: ACTION.CALL };
      else action = { type: ACTION.FOLD };
    } else {
      action = player.ai.decide(game, seat);
    }
    try {
      performAction(game, seat, action);
    } catch (err) {
      console.log(`  ! Error at hand step ${safetyCounter}: ${err.message}`);
      break;
    }
  }

  check('Hand completed', game.phase === PHASE.ENDED);
  check('Has hand result', !!game.handResult);
  check('Total chips conserved',
    game.players.reduce((s, p) => s + p.chips, 0) === 3000,
    `actual=${game.players.reduce((s, p) => s + p.chips, 0)}`);
}

console.log('\n--- Three Card Poker: play and fold ---');
{
  const rng = createRng(7);
  const game = createThreeCardGame({ ante: 10, playerChips: 100, rng });
  startTcHand(game);
  check('After startHand: 3 cards each', game.playerHand.length === 3 && game.dealerHand.length === 3);
  check('Chips deducted by ante', game.playerChips === 90);
  decide(game, TC_DECISION.PLAY);
  check('Game resolved after play', game.phase === 'resolved');
  check('Outcome assigned', game.outcome !== null);
}
{
  const rng = createRng(7);
  const game = createThreeCardGame({ ante: 10, playerChips: 100, rng });
  startTcHand(game);
  decide(game, TC_DECISION.FOLD);
  check('Fold outcome', game.outcome === TC_OUTCOME.FOLD);
  check('Lost only ante', game.playerChips === 90);
}

console.log('\n--- Caribbean Poker: play with win, fold, dealer non-qualified ---');
{
  const rng = createRng(11);
  const game = createCaribbeanGame({ ante: 10, playerChips: 500, rng });
  startCbHand(game);
  check('Caribbean dealt 5+5 cards', game.playerHand.length === 5 && game.dealerHand.length === 5);
  check('Caribbean shows dealer up card', !!game.dealerUpCard && game.dealerUpCard === game.dealerHand[0]);
  check('Caribbean chips deducted by ante', game.playerChips === 490);
  decideCb(game, CB_DECISION.PLAY);
  check('Caribbean resolved after play', game.phase === CB_PHASE.RESOLVED);
  check('Caribbean outcome assigned', game.outcome !== null);
}
{
  const rng = createRng(11);
  const game = createCaribbeanGame({ ante: 10, playerChips: 500, rng });
  startCbHand(game);
  decideCb(game, CB_DECISION.FOLD);
  check('Caribbean fold outcome', game.outcome === CB_OUTCOME.FOLD);
  check('Caribbean fold only loses ante', game.playerChips === 490);
}

console.log('\n--- Summary ---');
console.log(`Passed: ${passed} / Failed: ${failed}`);
process.exit(failed > 0 ? 1 : 0);
