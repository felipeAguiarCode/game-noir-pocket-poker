import { el, clear } from '../ui/dom.js';
import { renderButton, renderIconButton } from '../ui/render-button.js';
import { createScreen } from './screen.js';
import { navigate } from '../core/router.js';

export function createMenuScreen({ store }) {
  let unsub = null;
  let root = null;

  function mount(target) {
    root = target;
    render();
    unsub = store.subscribe('', () => render());
  }

  function unmount() {
    if (unsub) unsub();
    unsub = null;
    root = null;
  }

  function render() {
    if (!root) return;
    clear(root);

    const screen = el('div', { class: 'screen screen-menu screen--fade-in' }, [
      el('i', { class: 'corner corner--tl' }),
      el('i', { class: 'corner corner--tr' }),
      el('i', { class: 'corner corner--bl' }),
      el('i', { class: 'corner corner--br' }),

      el('div', { class: 'screen-menu__secondary' }, [
        renderIconButton({ icon: '⛀', label: 'Coleção', onClick: () => navigate('/collection') }),
        renderIconButton({ icon: '$', label: 'Loja', onClick: () => navigate('/shop') })
      ]),

      el('div', { class: 'screen-menu__top-band' }, [
        el('span', {}, ['♠ ♥']),
        el('span', {}, ['']),
        el('span', {}, ['♣ ♦'])
      ]),
      el('div', { class: 'screen-menu__crown' }, ['◆ ✦ ◆']),

      el('div', { class: 'screen-menu__hero' }, [
        el('span', { class: 'screen-menu__hero-sign' }, ['SPEAKEASY']),
        el('div', { class: 'screen-menu__door' }),
        el('div', { class: 'screen-menu__silhouette' }),
        el('div', { class: 'screen-menu__lamp screen-menu__lamp--l' }),
        el('div', { class: 'screen-menu__lamp screen-menu__lamp--r' })
      ]),

      el('div', { class: 'screen-menu__logo-frame' }, [
        el('div', { class: 'screen-menu__logo-flank' }, ['◤', '◣']),
        el('div', { class: 'screen-menu__logo' }, [
          el('span', {}, ['POKER']),
          el('span', {}, ['POCKET'])
        ]),
        el('div', { class: 'screen-menu__logo-flank' }, ['◥', '◢'])
      ]),
      el('div', { class: 'screen-menu__subtitle' }, ['◆ Speakeasy Edition ◆']),

      el('div', { class: 'screen-menu__menu-list' }, [
        renderButton({
          label: 'Modo Campanha',
          size: 'lg',
          block: true,
          onClick: () => navigate('/hood/beco')
        }),
        renderButton({
          label: 'Modo Livre',
          size: 'lg',
          block: true,
          onClick: () => navigate('/free')
        }),
        renderButton({
          label: 'Options',
          size: 'lg',
          variant: 'dark',
          block: true,
          onClick: () => navigate('/options')
        })
      ]),

      el('div', { class: 'screen-menu__car-scene' }),

      el('div', { class: 'screen-menu__footer-suits' }, [
        el('span', {}, ['♣']),
        el('span', {}, ['♠']),
        el('span', {}, ['♦']),
        el('span', {}, ['♥'])
      ])
    ]);
    root.appendChild(screen);
  }

  return createScreen({ mount, unmount });
}
