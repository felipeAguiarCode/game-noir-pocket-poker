import { el } from './dom.js';

const DENOMINATIONS = [1, 5, 25, 100, 500, 1000];

export function renderChip(value, { size = 'md' } = {}) {
  const cls = ['chip'];
  if (size === 'sm') cls.push('chip--sm');
  else if (size === 'lg') cls.push('chip--lg');
  else cls.push('chip--md');
  const denom = nearestDenom(value);
  return el('div', {
    class: cls.join(' '),
    dataset: { denom: String(denom) },
    'aria-label': `${value} chips`
  }, [formatValue(value)]);
}

export function renderChipStack(amount, { size = 'sm', max = 4 } = {}) {
  if (amount <= 0) return el('div', { class: 'chip-stack' });
  const chips = [];
  let remaining = amount;
  for (let i = DENOMINATIONS.length - 1; i >= 0; i--) {
    const d = DENOMINATIONS[i];
    while (remaining >= d && chips.length < max) {
      chips.push(d);
      remaining -= d;
    }
    if (chips.length >= max) break;
  }
  return el(
    'div',
    { class: 'chip-stack' },
    chips.map((v) => renderChip(v, { size }))
  );
}

function nearestDenom(v) {
  if (v <= 0) return 1;
  let best = DENOMINATIONS[0];
  let bestDiff = Math.abs(v - best);
  for (const d of DENOMINATIONS) {
    if (v >= d) best = d;
    const diff = Math.abs(v - d);
    if (diff < bestDiff) {
      bestDiff = diff;
      best = d;
    }
  }
  for (let i = DENOMINATIONS.length - 1; i >= 0; i--) {
    if (v >= DENOMINATIONS[i]) return DENOMINATIONS[i];
  }
  return best;
}

function formatValue(v) {
  if (v >= 1000) {
    const k = v / 1000;
    return Number.isInteger(k) ? `${k}K` : `${k.toFixed(1)}K`;
  }
  return String(v);
}
