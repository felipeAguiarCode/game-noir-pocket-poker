import { el } from './dom.js';
import { RANK_LABELS, SUIT_GLYPHS, SUIT_COLORS } from '../engine/cards.js';

export function renderCard(card, opts = {}) {
  const { faceDown = false, size = 'md', highlight = false, dimmed = false, flipping = false, winner = false, ariaLabel } = opts;

  const classes = ['card'];
  if (size === 'sm') classes.push('card--small');
  else if (size === 'lg') classes.push('card--large');
  else if (size === 'xl') classes.push('card--xl');
  else if (size === '2xl') classes.push('card--2xl');
  if (faceDown) classes.push('card--back');
  if (highlight) classes.push('card--highlight');
  if (winner) classes.push('card--winner');
  if (dimmed) classes.push('card--dimmed');
  if (flipping) classes.push('card--flipping');

  if (!faceDown && card) {
    const color = SUIT_COLORS[card.s];
    classes.push(color === 'red' ? 'card--red' : 'card--dark');
  }

  const attrs = { class: classes.join(' '), 'aria-label': ariaLabel || (faceDown ? 'hidden card' : `${RANK_LABELS[card.r]} of ${SUIT_GLYPHS[card.s]}`) };

  if (faceDown || !card) {
    return el('div', attrs, ['?']);
  }

  return el('div', attrs, [
    el('span', { class: 'card__rank' }, [RANK_LABELS[card.r]]),
    el('span', { class: 'card__suit' }, [SUIT_GLYPHS[card.s]])
  ]);
}

export function renderCardsRow(cards, opts = {}) {
  const { tight = false, size = 'md', faceDown = false, highlightSet = null } = opts;
  const rowClass = tight ? 'cards-row cards-row--tight' : 'cards-row';
  return el(
    'div',
    { class: rowClass },
    cards.map((c) =>
      renderCard(c, {
        size,
        faceDown,
        highlight: highlightSet ? highlightSet.has(`${c.r}-${c.s}`) : false
      })
    )
  );
}
