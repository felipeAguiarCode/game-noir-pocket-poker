import { el } from '../ui/dom.js';
import { renderButton, renderIconButton } from '../ui/render-button.js';
import { createScreen } from './screen.js';
import { navigate, back } from '../core/router.js';

export function createStubScreen({ title = 'Em breve', body = 'Esta tela será desenvolvida em breve.', backTo = '/menu' } = {}) {
  function mount(root) {
    root.innerHTML = '';
    const view = el('div', { class: 'screen screen--fade-in' }, [
      el('div', { class: 'screen-header' }, [
        renderIconButton({ icon: '←', label: 'Voltar', onClick: () => navigate(backTo) }),
        el('div', { class: 'screen-header__title' }, [title]),
        el('div', { style: { width: '44px' } })
      ]),
      el('div', { class: 'frame--inner', style: { marginTop: '24px', textAlign: 'center', padding: '32px 16px' } }, [
        el('p', { class: 'text-body', style: { color: 'var(--light-2)' } }, [body]),
        el('div', { style: { marginTop: '16px' } }, [
          renderButton({ label: 'Voltar ao menu', onClick: () => navigate(backTo) })
        ])
      ])
    ]);
    root.appendChild(view);
  }
  return createScreen({ mount });
}
