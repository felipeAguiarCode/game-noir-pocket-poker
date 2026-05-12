export const RANKS = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14];
export const SUITS = [0, 1, 2, 3];

export const SUIT_GLYPHS = ['♠', '♥', '♦', '♣'];
export const SUIT_NAMES = ['spades', 'hearts', 'diamonds', 'clubs'];
export const SUIT_COLORS = ['dark', 'red', 'red', 'dark'];

export const RANK_LABELS = {
  2: '2', 3: '3', 4: '4', 5: '5', 6: '6', 7: '7', 8: '8', 9: '9',
  10: '10', 11: 'J', 12: 'Q', 13: 'K', 14: 'A'
};

export function card(r, s) {
  return { r, s };
}

export function cardLabel(c) {
  return RANK_LABELS[c.r] + SUIT_GLYPHS[c.s];
}

export function cardId(c) {
  return c.r * 4 + c.s;
}

export function createDeck() {
  const deck = [];
  for (const r of RANKS) {
    for (const s of SUITS) {
      deck.push({ r, s });
    }
  }
  return deck;
}

export function shuffle(deck, rng) {
  const out = deck.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = out[i];
    out[i] = out[j];
    out[j] = tmp;
  }
  return out;
}

export function deal(deck, n) {
  return {
    drawn: deck.slice(0, n),
    remaining: deck.slice(n)
  };
}
