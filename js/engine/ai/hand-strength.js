import { createDeck, shuffle, deal } from '../cards.js';
import { evaluateBest } from '../evaluator.js';
import { compareResults } from '../evaluator.js';

const PREFLOP_TABLE = (() => {
  const t = new Map();
  for (let r1 = 2; r1 <= 14; r1++) {
    for (let r2 = 2; r2 <= 14; r2++) {
      const hi = Math.max(r1, r2);
      const lo = Math.min(r1, r2);
      const isPair = hi === lo;
      let score = 0;
      if (isPair) {
        if (hi >= 13) score = 0.95;
        else if (hi >= 11) score = 0.85;
        else if (hi >= 9) score = 0.75;
        else if (hi >= 7) score = 0.6;
        else score = 0.5;
      } else {
        const gap = hi - lo;
        score = 0.20 + (hi - 2) * 0.025 + (lo - 2) * 0.012;
        if (gap === 1) score += 0.05;
        else if (gap === 2) score += 0.02;
        else if (gap > 4) score -= 0.05;
        if (hi === 14) score += 0.10;
        if (hi === 13) score += 0.05;
      }
      t.set(`${hi}-${lo}-off`, Math.min(0.99, Math.max(0.05, score)));
      t.set(`${hi}-${lo}-suited`, Math.min(0.99, Math.max(0.05, score + 0.06)));
    }
  }
  return t;
})();

export function preflopStrength(holeCards) {
  const [a, b] = holeCards;
  const hi = Math.max(a.r, b.r);
  const lo = Math.min(a.r, b.r);
  const suited = a.s === b.s;
  const key = `${hi}-${lo}-${suited ? 'suited' : 'off'}`;
  return PREFLOP_TABLE.get(key) || 0.30;
}

export function postflopStrength(holeCards, community, numOpponents, rng, iterations = 80) {
  const known = new Set();
  for (const c of holeCards) known.add(c.r * 4 + c.s);
  for (const c of community) known.add(c.r * 4 + c.s);

  const remaining = createDeck().filter((c) => !known.has(c.r * 4 + c.s));
  let wins = 0;
  let ties = 0;

  for (let i = 0; i < iterations; i++) {
    const shuffled = shuffle(remaining, rng);
    let cursor = 0;

    const oppHoles = [];
    for (let p = 0; p < numOpponents; p++) {
      oppHoles.push(shuffled.slice(cursor, cursor + 2));
      cursor += 2;
    }

    const need = 5 - community.length;
    const extraCommunity = shuffled.slice(cursor, cursor + need);
    cursor += need;

    const finalCommunity = [...community, ...extraCommunity];

    const myEval = evaluateBest(holeCards, finalCommunity);
    let bestOpp = null;
    for (const oh of oppHoles) {
      const oppEval = evaluateBest(oh, finalCommunity);
      if (!bestOpp || compareResults(oppEval, bestOpp) > 0) bestOpp = oppEval;
    }

    const cmp = compareResults(myEval, bestOpp);
    if (cmp > 0) wins++;
    else if (cmp === 0) ties++;
  }

  return (wins + ties * 0.5) / iterations;
}

export function estimateStrength(holeCards, community, numOpponents, rng) {
  if (community.length === 0) return preflopStrength(holeCards);
  const opp = Math.max(1, numOpponents);
  const iter = community.length >= 4 ? 120 : 80;
  return postflopStrength(holeCards, community, opp, rng, iter);
}
