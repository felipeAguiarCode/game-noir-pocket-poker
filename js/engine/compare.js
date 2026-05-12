import { compareResults } from './evaluator.js';

export function compareHands(a, b) {
  return compareResults(a, b);
}

export function findWinners(handResults) {
  if (handResults.length === 0) return [];
  let bestIdx = [0];
  let best = handResults[0];
  for (let i = 1; i < handResults.length; i++) {
    const cmp = compareResults(handResults[i], best);
    if (cmp > 0) {
      best = handResults[i];
      bestIdx = [i];
    } else if (cmp === 0) {
      bestIdx.push(i);
    }
  }
  return bestIdx;
}
