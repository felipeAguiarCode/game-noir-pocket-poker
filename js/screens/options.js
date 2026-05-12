import { el, clear } from '../ui/dom.js';
import { renderIconButton, renderButton } from '../ui/render-button.js';
import { createScreen } from './screen.js';
import { navigate } from '../core/router.js';
import { setSetting, resetSave } from '../state/actions.js';
import { makeInitialState } from '../state/initial-state.js';
import { recomputeReputation } from '../state/derived.js';
import { showModal } from '../ui/modal.js';
import { showToast } from '../ui/toast.js';
import { clear as clearSave } from '../core/persistence.js';

export function createOptionsScreen({ store }) {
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
    const s = store.state.settings;

    const screen = el('div', { class: 'screen screen-options screen--fade-in' }, [
      el('div', { class: 'screen-header' }, [
        renderIconButton({ icon: '←', label: 'Voltar', onClick: () => navigate('/menu') }),
        el('div', { class: 'screen-header__title' }, ['Opções']),
        el('div', { style: { width: '44px' } })
      ]),
      el('div', { class: 'option-row cornered' }, [
        el('i', { class: 'corner corner--tl' }),
        el('i', { class: 'corner corner--tr' }),
        el('i', { class: 'corner corner--bl' }),
        el('i', { class: 'corner corner--br' }),
        el('div', {}, [
          el('div', { class: 'option-row__label' }, ['Movimento reduzido']),
          el('div', { class: 'option-row__hint' }, ['Reduz animações e efeitos CRT'])
        ]),
        renderButton({
          label: s.reducedMotion ? 'Ligado' : 'Desligado',
          variant: s.reducedMotion ? 'normal' : 'dark',
          onClick: () => setSetting(store, 'reducedMotion', !s.reducedMotion)
        })
      ]),
      el('div', { class: 'option-row option-row--danger cornered' }, [
        el('i', { class: 'corner corner--tl' }),
        el('i', { class: 'corner corner--tr' }),
        el('i', { class: 'corner corner--bl' }),
        el('i', { class: 'corner corner--br' }),
        el('div', {}, [
          el('div', { class: 'option-row__label' }, ['Resetar progresso']),
          el('div', { class: 'option-row__hint' }, ['Apaga fichas, reputação, missões e cosméticos'])
        ]),
        renderButton({
          label: 'Resetar',
          variant: 'dark',
          onClick: confirmReset
        })
      ]),
      el('div', { class: 'option-row cornered' }, [
        el('i', { class: 'corner corner--tl' }),
        el('i', { class: 'corner corner--tr' }),
        el('i', { class: 'corner corner--bl' }),
        el('i', { class: 'corner corner--br' }),
        el('div', {}, [
          el('div', { class: 'option-row__label' }, ['Sobre']),
          el('div', { class: 'option-row__hint' }, ['Poker Pocket · Speakeasy Edition'])
        ])
      ]),
      el('div', { class: 'option-row cornered' }, [
        el('i', { class: 'corner corner--tl' }),
        el('i', { class: 'corner corner--tr' }),
        el('i', { class: 'corner corner--bl' }),
        el('i', { class: 'corner corner--br' }),
        el('div', {}, [
          el('div', { class: 'option-row__label' }, ['Sobre o criador']),
          el('div', { class: 'option-row__hint' }, ['Quem fez este jogo'])
        ]),
        renderButton({
          label: 'Ver',
          variant: 'dark',
          onClick: showAboutCreator
        })
      ])
    ]);
    root.appendChild(screen);
  }

  function showAboutCreator() {
    const body = el('div', { class: 'about-creator' }, [
      el('div', { class: 'about-creator__name' }, ['Felipe Aguiar']),
      el('div', { class: 'about-creator__role' }, ['Desenvolvedor & designer']),
      el('div', { class: 'about-creator__links' }, [
        el('a', {
          href: 'https://www.linkedin.com/in/felipeaguiar-exe/',
          target: '_blank',
          rel: 'noopener noreferrer',
          class: 'about-creator__link'
        }, ['LinkedIn ↗']),
        el('a', {
          href: 'https://github.com/felipeAguiarCode',
          target: '_blank',
          rel: 'noopener noreferrer',
          class: 'about-creator__link'
        }, ['GitHub ↗'])
      ])
    ]);
    showModal({
      title: 'Sobre o criador',
      body,
      actions: [{ label: 'Fechar', variant: 'dark' }]
    });
  }

  function confirmReset() {
    showModal({
      title: 'Resetar progresso?',
      body: 'Você perderá fichas, reputação, missões e cosméticos. Não há volta.',
      actions: [
        { label: 'Cancelar', variant: 'dark' },
        {
          label: 'Resetar',
          handler: () => {
            const fresh = makeInitialState();
            fresh.meta.firstLaunchAt = Date.now();
            recomputeReputation(fresh);
            clearSave();
            resetSave(store, fresh);
            showToast('Progresso resetado', 'success');
            setTimeout(() => navigate('/menu'), 200);
          }
        }
      ]
    });
  }

  return createScreen({ mount, unmount });
}
