import { el } from './dom.js';

export function renderButton({ label, value, variant = 'normal', size = 'md', disabled = false, locked = false, block = false, onClick } = {}) {
  const classes = ['btn'];
  if (variant === 'dark') classes.push('btn--dark');
  else if (variant === 'ghost') classes.push('btn--ghost');
  if (size === 'lg') classes.push('btn--lg');
  else if (size === 'xl') classes.push('btn--xl');
  if (block) classes.push('btn--block');

  const attrs = {
    class: classes.join(' '),
    type: 'button'
  };
  if (disabled) attrs.disabled = true;
  if (locked) attrs.dataset = { locked: 'true' };
  if (onClick && !disabled) attrs.onClick = onClick;

  const children = [];
  if (label) children.push(el('span', {}, [label]));
  if (value != null) children.push(el('span', { class: 'btn__value' }, [String(value)]));
  return el('button', attrs, children);
}

export function renderIconButton({ icon, label, onClick } = {}) {
  const attrs = {
    class: 'icon-btn',
    type: 'button',
    'aria-label': label || icon
  };
  if (onClick) attrs.onClick = onClick;
  return el('button', attrs, [icon]);
}
