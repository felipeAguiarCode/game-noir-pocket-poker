import { el } from './dom.js';

export function renderHudbox({ rows = [], variant = 'light', pulse = false, compact = false } = {}) {
  const classes = ['hudbox'];
  if (variant === 'dark') classes.push('hudbox--dark');
  if (pulse) classes.push('hudbox--pulse');
  if (compact) classes.push('hudbox--compact');

  const rowsArray = Array.isArray(rows) ? rows : [rows];
  const children = rowsArray.filter(Boolean).map((r) => renderRow(r));
  return el('div', { class: classes.join(' ') }, children);
}

function renderRow({ label, value, sub, icon } = {}) {
  const children = [];
  if (label) {
    children.push(el('span', { class: 'hudbox__label' }, [label]));
  }
  if (icon) {
    children.push(renderIcon(icon));
  }
  children.push(el('span', { class: 'hudbox__value' }, [formatValue(value)]));
  if (sub) {
    children.push(el('span', { class: 'hudbox__sub' }, [String(sub)]));
  }
  const attrs = { class: 'hudbox__row' };
  if (label) attrs.dataset = { row: String(label) };
  return el('div', attrs, children);
}

function renderIcon(kind) {
  if (kind === 'chips') {
    return el('span', { class: 'hudbox__icon hudbox__icon--chips', 'aria-hidden': 'true' });
  }
  return el('span', { class: 'hudbox__icon', 'aria-hidden': 'true' });
}

function formatValue(v) {
  if (v == null) return '';
  if (typeof v === 'number') return v.toLocaleString('pt-BR');
  return String(v);
}
