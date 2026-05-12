import { el, clear } from '../ui/dom.js';
import { renderIconButton, renderButton } from '../ui/render-button.js';
import { renderHudbox } from '../ui/render-hudbox.js';
import { createScreen } from './screen.js';
import { navigate } from '../core/router.js';
import { shopCosmetics } from '../data/cosmetics.js';
import { unlockCosmetic, deductChips } from '../state/actions.js';
import { showToast } from '../ui/toast.js';
import { showModal, closeModal } from '../ui/modal.js';

export function createShopScreen({ store }) {
  let root = null;
  let unsub = null;

  function mount(target) {
    root = target;
    render();
    unsub = store.subscribe('', () => render());
  }

  function unmount() {
    if (unsub) unsub();
    root = null;
  }

  function render() {
    if (!root) return;
    clear(root);
    const owned = new Set(store.state.unlocks.cosmetics);
    const chips = store.state.player.chips;

    const screen = el('div', { class: 'screen screen-shop screen--fade-in' }, [
      el('div', { class: 'screen-header' }, [
        renderIconButton({ icon: '←', label: 'Voltar', onClick: () => navigate('/menu') }),
        el('div', { class: 'screen-header__title' }, ['Loja']),
        el('div', { style: { width: '44px' } })
      ]),
      renderHudbox({ rows: [{ label: 'Suas fichas', value: chips, icon: 'chips' }] }),
      ...shopCosmetics().map((c) => buildItem(c, owned, chips))
    ]);
    root.appendChild(screen);
  }

  function buildItem(cosmetic, owned, chips) {
    const isOwned = owned.has(cosmetic.id);
    const canBuy = !isOwned && chips >= cosmetic.price;
    return el('div', { class: 'shop-item cornered' }, [
      el('i', { class: 'corner corner--tl' }),
      el('i', { class: 'corner corner--tr' }),
      el('i', { class: 'corner corner--bl' }),
      el('i', { class: 'corner corner--br' }),
      el('div', { class: 'shop-item__preview' }, [cosmetic.icon]),
      el('div', { class: 'shop-item__info' }, [
        el('span', { class: 'shop-item__name' }, [cosmetic.name]),
        el('span', { class: 'shop-item__desc' }, [cosmetic.description])
      ]),
      isOwned
        ? renderButton({ label: 'Possuído', variant: 'dark', disabled: true })
        : renderButton({
            label: 'Comprar',
            value: cosmetic.price,
            disabled: !canBuy,
            onClick: () => confirmBuy(cosmetic)
          })
    ]);
  }

  function confirmBuy(cosmetic) {
    showModal({
      title: cosmetic.name,
      body: `Comprar por ${cosmetic.price} fichas?`,
      actions: [
        { label: 'Cancelar', variant: 'dark' },
        {
          label: 'Comprar',
          handler: () => {
            if (store.state.player.chips < cosmetic.price) {
              showToast('Fichas insuficientes', 'warn');
              return;
            }
            deductChips(store, cosmetic.price, `shop:${cosmetic.id}`);
            unlockCosmetic(store, cosmetic.id);
            showToast(`Adquirido: ${cosmetic.name}`, 'reward');
          }
        }
      ]
    });
  }

  return createScreen({ mount, unmount });
}
