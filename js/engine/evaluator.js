import { RANK_LABELS } from './cards.js';

export const CATEGORY = {
  HIGH_CARD: 0,
  PAIR: 1,
  TWO_PAIR: 2,
  THREE_OF_A_KIND: 3,
  STRAIGHT: 4,
  FLUSH: 5,
  FULL_HOUSE: 6,
  FOUR_OF_A_KIND: 7,
  STRAIGHT_FLUSH: 8
};

const CATEGORY_NAMES = {
  0: 'High Card',
  1: 'Pair',
  2: 'Two Pair',
  3: 'Three of a Kind',
  4: 'Straight',
  5: 'Flush',
  6: 'Full House',
  7: 'Four of a Kind',
  8: 'Straight Flush'
};

function sortRanksDesc(cards) {
  return cards.map((c) => c.r).sort((a, b) => b - a);
}

function rankCounts(cards) {
  const counts = new Map();
  for (const c of cards) counts.set(c.r, (counts.get(c.r) || 0) + 1);
  return [...counts.entries()].sort((a, b) => (b[1] - a[1]) || (b[0] - a[0]));
}

function isFlush(cards) {
  const s = cards[0].s;
  return cards.every((c) => c.s === s);
}

function isStraightRanks(ranks) {
  const uniq = [...new Set(ranks)].sort((a, b) => b - a);
  if (uniq.length < 5) return { ok: false };
  for (let i = 0; i <= uniq.length - 5; i++) {
    if (uniq[i] - uniq[i + 4] === 4) {
      return { ok: true, top: uniq[i] };
    }
  }
  if (uniq.includes(14) && uniq.includes(2) && uniq.includes(3) && uniq.includes(4) && uniq.includes(5)) {
    return { ok: true, top: 5 };
  }
  return { ok: false };
}

export function evaluate5(cards) {
  if (!Array.isArray(cards) || cards.length !== 5) {
    throw new Error('evaluate5 requires exactly 5 cards');
  }

  const ranksDesc = sortRanksDesc(cards);
  const counts = rankCounts(cards);
  const flush = isFlush(cards);
  const straight = isStraightRanks(ranksDesc);

  if (flush && straight.ok) {
    const name = straight.top === 14 ? 'Royal Flush' : `Straight Flush, ${RANK_LABELS[straight.top]} High`;
    return makeResult(CATEGORY.STRAIGHT_FLUSH, [straight.top], name, cards);
  }

  if (counts[0][1] === 4) {
    const quadRank = counts[0][0];
    const kicker = counts[1][0];
    return makeResult(
      CATEGORY.FOUR_OF_A_KIND,
      [quadRank, kicker],
      `Four of a Kind, ${RANK_LABELS[quadRank]}s`,
      cards
    );
  }

  if (counts[0][1] === 3 && counts[1] && counts[1][1] === 2) {
    return makeResult(
      CATEGORY.FULL_HOUSE,
      [counts[0][0], counts[1][0]],
      `Full House, ${RANK_LABELS[counts[0][0]]}s over ${RANK_LABELS[counts[1][0]]}s`,
      cards
    );
  }

  if (flush) {
    return makeResult(
      CATEGORY.FLUSH,
      ranksDesc.slice(0, 5),
      `Flush, ${RANK_LABELS[ranksDesc[0]]} High`,
      cards
    );
  }

  if (straight.ok) {
    return makeResult(
      CATEGORY.STRAIGHT,
      [straight.top],
      `Straight, ${RANK_LABELS[straight.top]} High`,
      cards
    );
  }

  if (counts[0][1] === 3) {
    const tripRank = counts[0][0];
    const kickers = counts.slice(1).map((e) => e[0]).slice(0, 2);
    return makeResult(
      CATEGORY.THREE_OF_A_KIND,
      [tripRank, ...kickers],
      `Three of a Kind, ${RANK_LABELS[tripRank]}s`,
      cards
    );
  }

  if (counts[0][1] === 2 && counts[1] && counts[1][1] === 2) {
    const hi = counts[0][0];
    const lo = counts[1][0];
    const kicker = counts[2][0];
    return makeResult(
      CATEGORY.TWO_PAIR,
      [hi, lo, kicker],
      `Two Pair, ${RANK_LABELS[hi]}s and ${RANK_LABELS[lo]}s`,
      cards
    );
  }

  if (counts[0][1] === 2) {
    const pairRank = counts[0][0];
    const kickers = counts.slice(1).map((e) => e[0]).slice(0, 3);
    return makeResult(
      CATEGORY.PAIR,
      [pairRank, ...kickers],
      `Pair of ${RANK_LABELS[pairRank]}s`,
      cards
    );
  }

  return makeResult(
    CATEGORY.HIGH_CARD,
    ranksDesc.slice(0, 5),
    `High Card, ${RANK_LABELS[ranksDesc[0]]}`,
    cards
  );
}

function makeResult(category, tiebreakers, name, cardsUsed) {
  return { category, tiebreakers, name, cardsUsed };
}

function combinations(arr, k) {
  const out = [];
  const n = arr.length;
  const idx = Array(k).fill(0).map((_, i) => i);
  while (true) {
    out.push(idx.map((i) => arr[i]));
    let i = k - 1;
    while (i >= 0 && idx[i] === n - k + i) i--;
    if (i < 0) break;
    idx[i]++;
    for (let j = i + 1; j < k; j++) idx[j] = idx[j - 1] + 1;
  }
  return out;
}

export function evaluateBest(holeCards, community) {
  const pool = [...holeCards, ...community];
  if (pool.length === 5) return evaluate5(pool);
  if (pool.length < 5) throw new Error('Need at least 5 cards total');
  let best = null;
  for (const combo of combinations(pool, 5)) {
    const result = evaluate5(combo);
    if (!best || compareResults(result, best) > 0) best = result;
  }
  return best;
}

export function compareResults(a, b) {
  if (a.category !== b.category) return a.category - b.category;
  for (let i = 0; i < Math.max(a.tiebreakers.length, b.tiebreakers.length); i++) {
    const av = a.tiebreakers[i] ?? 0;
    const bv = b.tiebreakers[i] ?? 0;
    if (av !== bv) return av - bv;
  }
  return 0;
}

export const CATEGORY_3 = {
  HIGH_CARD: 0,
  PAIR: 1,
  FLUSH: 2,
  STRAIGHT: 3,
  THREE_OF_A_KIND: 4,
  STRAIGHT_FLUSH: 5
};

const CATEGORY_3_NAMES = {
  0: 'High Card',
  1: 'Pair',
  2: 'Flush',
  3: 'Straight',
  4: 'Three of a Kind',
  5: 'Straight Flush'
};

export function evaluate3(cards) {
  if (!Array.isArray(cards) || cards.length !== 3) {
    throw new Error('evaluate3 requires exactly 3 cards');
  }
  const ranksDesc = [...cards].map((c) => c.r).sort((a, b) => b - a);
  const counts = rankCounts(cards);
  const flush = cards[0].s === cards[1].s && cards[1].s === cards[2].s;
  const uniq = [...new Set(ranksDesc)];
  const isWheel = ranksDesc.join(',') === '14,3,2';
  const straight =
    (uniq.length === 3 && uniq[0] - uniq[2] === 2) || isWheel;
  const top = isWheel ? 3 : ranksDesc[0];

  if (flush && straight) {
    return {
      category: CATEGORY_3.STRAIGHT_FLUSH,
      tiebreakers: [top],
      name: `Straight Flush, ${RANK_LABELS[top]} High`,
      cardsUsed: cards
    };
  }
  if (counts[0][1] === 3) {
    return {
      category: CATEGORY_3.THREE_OF_A_KIND,
      tiebreakers: [counts[0][0]],
      name: `Three of a Kind, ${RANK_LABELS[counts[0][0]]}s`,
      cardsUsed: cards
    };
  }
  if (straight) {
    return {
      category: CATEGORY_3.STRAIGHT,
      tiebreakers: [top],
      name: `Straight, ${RANK_LABELS[top]} High`,
      cardsUsed: cards
    };
  }
  if (flush) {
    return {
      category: CATEGORY_3.FLUSH,
      tiebreakers: ranksDesc,
      name: `Flush, ${RANK_LABELS[ranksDesc[0]]} High`,
      cardsUsed: cards
    };
  }
  if (counts[0][1] === 2) {
    const pairRank = counts[0][0];
    const kicker = counts[1][0];
    return {
      category: CATEGORY_3.PAIR,
      tiebreakers: [pairRank, kicker],
      name: `Pair of ${RANK_LABELS[pairRank]}s`,
      cardsUsed: cards
    };
  }
  return {
    category: CATEGORY_3.HIGH_CARD,
    tiebreakers: ranksDesc,
    name: `High Card, ${RANK_LABELS[ranksDesc[0]]}`,
    cardsUsed: cards
  };
}

export function categoryName(cat) {
  return CATEGORY_NAMES[cat] ?? 'Unknown';
}
export function categoryName3(cat) {
  return CATEGORY_3_NAMES[cat] ?? 'Unknown';
}
