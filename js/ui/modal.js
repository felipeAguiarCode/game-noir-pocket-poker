import { el, clear } from './dom.js';
import { renderButton } from './render-button.js';

const ROOT_ID = 'modal-root';

export function showModal({ title, body, actions = [] }) {
  const root = document.getElementById(ROOT_ID);
  if (!root) return null;
  clear(root);
  const inner = el('div', { class: 'frame', style: { maxWidth: '400px', width: '100%' } }, [
    el('i', { class: 'corner corner--tl' }),
    el('i', { class: 'corner corner--tr' }),
    el('i', { class: 'corner corner--bl' }),
    el('i', { class: 'corner corner--br' }),
    title ? el('div', { class: 'title-deco title-deco--lg', style: { textAlign: 'center', marginBottom: '8px' } }, [title]) : null,
    typeof body === 'string'
      ? el('p', { class: 'text-body', style: { color: 'var(--light-2)', textAlign: 'center' } }, [body])
      : body,
    el(
      'div',
      { style: { display: 'flex', gap: '8px', marginTop: '12px', justifyContent: 'flex-end' } },
      actions.map((a) =>
        renderButton({
          label: a.label,
          variant: a.variant || 'normal',
          onClick: () => {
            if (a.handler) a.handler();
            if (a.dismiss !== false) closeModal();
          }
        })
      )
    )
  ]);
  root.appendChild(inner);
  return inner;
}

export function closeModal() {
  const root = document.getElementById(ROOT_ID);
  if (root) clear(root);
}
