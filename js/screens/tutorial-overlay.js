import { el, clear } from '../ui/dom.js';
import { renderButton } from '../ui/render-button.js';

const ROOT_ID = 'modal-root';

export function showTutorialStep(step, { onAdvance, onSkip } = {}) {
  const root = document.getElementById(ROOT_ID);
  if (!root) return;
  clear(root);
  const placement = step.placement === 'top' ? 'tutorial-overlay--top'
                  : step.placement === 'center' ? 'tutorial-overlay--center'
                  : '';
  const overlay = el('div', { class: `tutorial-overlay ${placement}` }, [
    el('div', { class: 'tutorial-box cornered' }, [
      el('i', { class: 'corner corner--tl' }),
      el('i', { class: 'corner corner--tr' }),
      el('i', { class: 'corner corner--bl' }),
      el('i', { class: 'corner corner--br' }),
      el('div', { class: 'tutorial-box__title' }, [step.title]),
      el('div', { class: 'tutorial-box__body' }, [step.body]),
      el('div', { class: 'tutorial-box__actions' }, [
        renderButton({
          label: 'Entendi',
          onClick: () => {
            clear(root);
            if (onAdvance) onAdvance();
          }
        })
      ])
    ])
  ]);
  root.appendChild(overlay);
}

export function hideTutorial() {
  const root = document.getElementById(ROOT_ID);
  if (root) clear(root);
}
