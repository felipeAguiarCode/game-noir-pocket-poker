import { el, clear } from '../ui/dom.js';
import { renderButton, renderIconButton } from '../ui/render-button.js';
import { createScreen } from './screen.js';
import { navigate } from '../core/router.js';

const MODES = [
  { id: 'texas-holdem', label: 'Texas Hold\'em', suit: '♠', hint: 'Mesa contra 2 oponentes' },
  { id: 'three-card', label: 'Three Card', suit: '♦', hint: '3 cartas contra o dealer' },
  { id: 'caribbean', label: 'Caribbean', suit: '♥', hint: '5 cartas contra o dealer' }
];

const CHIP_OPTIONS = [100, 500, 1000, 5000, 10000];

export function createFreeGameSetupScreen() {
  let root = null;
  const selection = {
    mode: 'texas-holdem',
    chips: 1000
  };

  function mount(target) {
    root = target;
    render();
  }

  function unmount() {
    root = null;
  }

  function render() {
    if (!root) return;
    clear(root);

    const screen = el('div', { class: 'screen screen-free screen--fade-in' }, [
      el('div', { class: 'screen-header' }, [
        renderIconButton({ icon: '←', label: 'Voltar', onClick: () => navigate('/menu') }),
        el('div', { class: 'screen-header__title' }, ['Modo Livre']),
        el('div', { style: { width: '44px' } })
      ]),

      el('div', { class: 'screen-free__intro cornered' }, [
        el('i', { class: 'corner corner--tl' }),
        el('i', { class: 'corner corner--tr' }),
        el('i', { class: 'corner corner--bl' }),
        el('i', { class: 'corner corner--br' }),
        el('div', { class: 'screen-free__intro-title' }, ['Sandbox']),
        el('div', { class: 'screen-free__intro-text' }, [
          'Escolha a modalidade e quantas fichas levar. Sem buy-in, sem progresso — só jogo.'
        ])
      ]),

      el('div', { class: 'screen-free__section-title' }, ['Modalidade']),
      el('div', { class: 'screen-free__mode-list' },
        MODES.map((m) => buildModeCard(m))
      ),

      el('div', { class: 'screen-free__section-title' }, ['Fichas iniciais']),
      el('div', { class: 'screen-free__chip-row' },
        CHIP_OPTIONS.map((c) => buildChipOption(c))
      ),

      el('div', { class: 'screen-free__start' }, [
        renderButton({
          label: 'Começar',
          size: 'lg',
          block: true,
          onClick: startGame
        })
      ])
    ]);

    root.appendChild(screen);
  }

  function buildModeCard(mode) {
    const isSelected = selection.mode === mode.id;
    return el('button', {
      type: 'button',
      class: 'screen-free__mode-card',
      dataset: { selected: isSelected ? 'true' : 'false' },
      onClick: () => { selection.mode = mode.id; render(); }
    }, [
      el('span', { class: 'screen-free__mode-suit' }, [mode.suit]),
      el('span', { class: 'screen-free__mode-text' }, [
        el('span', { class: 'screen-free__mode-label' }, [mode.label]),
        el('span', { class: 'screen-free__mode-hint' }, [mode.hint])
      ]),
      el('span', { class: 'screen-free__mode-mark' }, [isSelected ? '◆' : ''])
    ]);
  }

  function buildChipOption(chips) {
    const isSelected = selection.chips === chips;
    return el('button', {
      type: 'button',
      class: 'screen-free__chip-btn',
      dataset: { selected: isSelected ? 'true' : 'false' },
      onClick: () => { selection.chips = chips; render(); }
    }, [chips.toLocaleString('pt-BR')]);
  }

  function startGame() {
    navigate(`/free/play/${selection.mode}/${selection.chips}`);
  }

  return createScreen({ mount, unmount });
}
