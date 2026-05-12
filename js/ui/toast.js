import { el } from './dom.js';

const ROOT_ID = 'toast-root';

export function showToast(text, kind = 'info') {
  const root = document.getElementById(ROOT_ID);
  if (!root) return;
  const cls = ['toast'];
  if (kind === 'success') cls.push('toast--success');
  else if (kind === 'warn') cls.push('toast--warn');
  else if (kind === 'reward') cls.push('toast--reward');
  const node = el('div', { class: cls.join(' '), role: 'status' }, [text]);
  root.appendChild(node);
  setTimeout(() => {
    if (node.parentNode) node.parentNode.removeChild(node);
  }, 3000);
  return node;
}

export function clearToasts() {
  const root = document.getElementById(ROOT_ID);
  if (root) root.innerHTML = '';
}
