import { el, clear } from '../ui/dom.js';
import { renderIconButton, renderButton } from '../ui/render-button.js';
import { createScreen } from './screen.js';
import { navigate } from '../core/router.js';
import { COSMETICS, COSMETIC_KINDS, cosmeticsByKind } from '../data/cosmetics.js';
import { equipCosmetic } from '../state/actions.js';
import { showToast } from '../ui/toast.js';

const KIND_LABEL = {
  cardBack: 'Versos',
  frame: 'Molduras',
  portrait: 'Retratos'
};

export function createCollectionScreen({ store }) {
  let root = null;
  let unsub = null;
  let activeKind = 'cardBack';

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
    const owned = new Set(['cb_default', ...store.state.unlocks.cosmetics]);
    const equipped = store.state.collection.cosmetics.equipped;

    const screen = el('div', { class: 'screen screen-collection screen--fade-in' }, [
      el('div', { class: 'screen-header' }, [
        renderIconButton({ icon: '←', label: 'Voltar', onClick: () => navigate('/menu') }),
        el('div', { class: 'screen-header__title' }, ['Coleção']),
        el('div', { style: { width: '44px' } })
      ]),
      buildTabs(),
      buildGrid(activeKind, owned, equipped)
    ]);
    root.appendChild(screen);
  }

  function buildTabs() {
    const tabs = ['cardBack', 'frame', 'portrait'];
    return el('div', { class: 'tabs' }, tabs.map((k) =>
      el('button', {
        type: 'button',
        class: 'tab' + (activeKind === k ? ' tab--active' : ''),
        onClick: () => { activeKind = k; render(); }
      }, [KIND_LABEL[k]])
    ));
  }

  function buildGrid(kind, owned, equipped) {
    const items = cosmeticsByKind(kind);
    return el('div', { class: 'screen-collection__grid' }, items.map((c) => {
      const isOwned = owned.has(c.id);
      const isEquipped = equipped[c.kind] === c.id;
      const node = el('div', {
        class: 'collection-item cornered',
        dataset: { locked: isOwned ? 'false' : 'true' }
      }, [
        el('i', { class: 'corner corner--tl' }),
        el('i', { class: 'corner corner--tr' }),
        el('i', { class: 'corner corner--bl' }),
        el('i', { class: 'corner corner--br' }),
        el('div', { class: 'collection-item__preview' }, [c.icon]),
        el('div', { class: 'collection-item__name' }, [c.name]),
        el('div', { class: 'collection-item__rarity' }, [c.rarity]),
        isOwned
          ? renderButton({
              label: isEquipped ? 'Equipado' : 'Equipar',
              variant: isEquipped ? 'dark' : 'normal',
              size: 'md',
              disabled: isEquipped,
              onClick: () => {
                equipCosmetic(store, c.kind, c.id);
                showToast(`Equipado: ${c.name}`, 'success');
              }
            })
          : el('div', { class: 'collection-item__rarity' }, [c.source.startsWith('shop') ? 'Loja' : 'Bloqueado'])
      ]);
      return node;
    }));
  }

  return createScreen({ mount, unmount });
}
