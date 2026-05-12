import { el, clear, replace } from '../ui/dom.js';
import { renderCard } from '../ui/render-card.js';
import { renderButton, renderIconButton } from '../ui/render-button.js';
import { renderHudbox } from '../ui/render-hudbox.js';
import { renderPortrait } from '../ui/render-portrait.js';
import { renderDialog } from '../ui/render-dialog.js';
import { getCharacter, getDialogue, pickRandomCharacterByType } from '../data/sprites.js';
import { showToast } from '../ui/toast.js';
import { createScreen } from './screen.js';
import { createThreeCardGame, startHand, decide, TC_DECISION, TC_OUTCOME, TC_PHASE } from '../engine/three-card.js';
import { createRng } from '../core/rng.js';
import { bus, EVENTS } from '../core/events.js';
import { DURATION, wait, scaleDuration } from '../anim/timing.js';
import { shakeWin, darkenLose } from '../anim/feedback.js';

const OUTCOME_LABEL = {
  [TC_OUTCOME.WIN]: 'Vitória',
  [TC_OUTCOME.LOSE]: 'Derrota',
  [TC_OUTCOME.PUSH]: 'Empate',
  [TC_OUTCOME.FOLD]: 'Você desistiu',
  [TC_OUTCOME.DEALER_NOT_QUALIFIED]: 'Dealer não qualificou'
};

export function createThreeCardTableScreen({
  tableName = 'Three Card Poker',
  ante = 5,
  playerChips = 100,
  dealer = { name: 'Croupier', portrait: 'croupier-bald' },
  onExit = null,
  onHandEnd = null
} = {}) {
  const state = {
    root: null,
    refs: {},
    unsubscribers: [],
    game: null,
    handsPlayed: 0,
    dealerId: 'croupier-bald',
    dealerName: 'Croupier'
  };

  function mount(root) {
    state.root = root;
    state.dealerId = pickRandomCharacterByType('croupier') || 'croupier-bald';
    state.dealerName = getCharacter(state.dealerId).displayName || 'Croupier';
    state.game = createThreeCardGame({ ante, playerChips, rng: createRng() });
    renderShell();
    subscribe();
    requestAnimationFrame(() => {
      startHand(state.game);
      render();
    });
  }

  function unmount() {
    state.unsubscribers.forEach((u) => u());
    state.unsubscribers = [];
  }

  function subscribe() {
    state.unsubscribers.push(
      bus.on(EVENTS.HAND_END, (payload) => {
        state.handsPlayed += 1;
        showOutcome(payload);
        if (onHandEnd) onHandEnd(payload, state.game);
      })
    );
  }

  function renderShell() {
    clear(state.root);
    const screen = el('div', { class: 'screen screen-tc screen--fade-in' }, []);

    const header = el('div', { class: 'screen-header' }, [
      renderIconButton({ icon: '←', label: 'Voltar', onClick: () => onExit && onExit({ aborted: true, game: state.game }) }),
      el('div', { class: 'screen-header__title' }, [tableName]),
      el('div', { style: { width: '44px' } })
    ]);
    screen.appendChild(header);

    state.refs.hud = renderHudbox({
      rows: [
        { label: 'CHIPS', value: state.game.playerChips, icon: 'chips' },
        { label: 'ANTE', value: ante }
      ]
    });
    state.refs.chipsHud = state.refs.hud;
    state.refs.anteHud = state.refs.hud;
    screen.appendChild(state.refs.hud);

    state.refs.dealerArea = el('div', { class: 'screen-tc__dealer-area cornered' }, [
      el('i', { class: 'corner corner--tl' }),
      el('i', { class: 'corner corner--tr' }),
      el('i', { class: 'corner corner--bl' }),
      el('i', { class: 'corner corner--br' }),
      renderPortrait({ character: state.dealerId, size: 'lg' }),
      el('div', { class: 'nameplate nameplate--banner' }, ['Dealer']),
      (state.refs.dealerCards = el('div', { class: 'screen-tc__dealer-cards' }, []))
    ]);
    screen.appendChild(state.refs.dealerArea);

    state.refs.playerArea = el('div', { class: 'screen-tc__player-area cornered' }, [
      el('i', { class: 'corner corner--tl' }),
      el('i', { class: 'corner corner--tr' }),
      el('i', { class: 'corner corner--bl' }),
      el('i', { class: 'corner corner--br' }),
      el('div', { class: 'nameplate nameplate--banner' }, ['Your Hand']),
      (state.refs.playerCards = el('div', { class: 'screen-tc__player-cards' }, [])),
      (state.refs.result = el('div', { class: 'screen-tc__result' }, ['—']))
    ]);
    screen.appendChild(state.refs.playerArea);

    state.refs.dialog = el('div', { class: 'screen-table__dialog' }, [
      renderDialog({
        speaker: state.dealerName,
        text: getDialogue(state.dealerId).idle || 'Place your bet and press PLAY.',
        character: state.dealerId
      })
    ]);
    screen.appendChild(state.refs.dialog);

    state.refs.actions = el('div', {}, []);
    screen.appendChild(state.refs.actions);

    state.root.appendChild(screen);
  }

  function render() {
    if (!state.game) return;
    state.refs.hud.querySelector('[data-row="CHIPS"] .hudbox__value').textContent = state.game.playerChips.toLocaleString('pt-BR');
    renderDealerCards();
    renderPlayerCards();
    renderResult();
    renderActions();
  }

  function renderDealerCards() {
    const cards = [];
    for (let i = 0; i < 3; i++) {
      if (state.game.phase === TC_PHASE.RESOLVED && state.game.outcome !== TC_OUTCOME.FOLD) {
        cards.push(renderCard(state.game.dealerHand[i], { size: 'md' }));
      } else {
        cards.push(renderCard(null, { faceDown: true, size: 'md' }));
      }
    }
    replace(state.refs.dealerCards, cards);
  }

  function renderPlayerCards() {
    const cards = state.game.playerHand.map((c) => renderCard(c, { size: 'lg' }));
    replace(state.refs.playerCards, cards);
  }

  function renderResult() {
    if (state.game.playerEval) {
      state.refs.result.textContent = state.game.playerEval.name.toUpperCase();
    } else {
      state.refs.result.textContent = '—';
    }
  }

  function renderActions() {
    clear(state.refs.actions);
    if (state.game.phase === TC_PHASE.WAITING_DECISION) {
      const betline = el('div', { class: 'screen-tc__betline' }, [
        renderHudbox({ rows: [{ label: 'ANTE', value: ante }], compact: true }),
        el('button', {
          type: 'button',
          class: 'screen-tc__play-btn',
          disabled: state.game.playerChips < ante,
          onClick: () => playerDecide(TC_DECISION.PLAY)
        }, ['PLAY']),
        renderHudbox({ rows: [{ label: 'PLAY', value: ante }], variant: 'dark', compact: true })
      ]);
      state.refs.actions.appendChild(betline);
      state.refs.actions.appendChild(
        el('div', { class: 'screen-tc__actions' }, [
          renderButton({
            label: 'Fold',
            value: `−${ante}`,
            variant: 'dark',
            onClick: () => playerDecide(TC_DECISION.FOLD)
          }),
          renderButton({
            label: 'Sair da mesa',
            variant: 'ghost',
            onClick: () => onExit && onExit({ aborted: true, game: state.game })
          })
        ])
      );
    } else if (state.game.phase === TC_PHASE.RESOLVED) {
      const canContinue = state.game.playerChips >= ante;
      state.refs.actions.appendChild(
        el('div', { class: 'screen-tc__actions' }, [
          renderButton({
            label: 'Sair',
            variant: 'dark',
            onClick: () => onExit && onExit({ result: state.game, game: state.game })
          }),
          renderButton({
            label: 'Próxima',
            disabled: !canContinue,
            onClick: () => nextHand()
          })
        ])
      );
    }
  }

  function playerDecide(decision) {
    try {
      decide(state.game, decision);
      render();
    } catch (err) {
      showToast(err.message, 'warn');
    }
  }

  function showOutcome(payload) {
    const outcomeLabel = OUTCOME_LABEL[state.game.outcome] || 'Resultado';
    const netStr = payload.net > 0 ? `+${payload.net} fichas` : `${payload.net} fichas`;
    let dialogText = '';
    if (state.game.outcome === TC_OUTCOME.WIN) {
      shakeWin(state.refs.playerArea);
      dialogText = 'Casa pagou. Boa.';
    } else if (state.game.outcome === TC_OUTCOME.DEALER_NOT_QUALIFIED) {
      dialogText = 'Não qualifiquei. Ante paga 1:1.';
      shakeWin(state.refs.playerArea);
    } else if (state.game.outcome === TC_OUTCOME.PUSH) {
      dialogText = 'Empate. Casa devolve.';
    } else if (state.game.outcome === TC_OUTCOME.FOLD) {
      dialogText = 'Desistiu, ante na casa.';
      darkenLose(state.refs.playerArea);
    } else {
      dialogText = 'A casa leva essa.';
      darkenLose(state.refs.playerArea);
    }
    updateDialog({ speaker: state.dealerName, text: dialogText, character: state.dealerId });
    showToast(`${outcomeLabel} · ${netStr}`, payload.net >= 0 ? 'success' : 'warn');
    render();
  }

  function nextHand() {
    if (state.game.playerChips < ante) {
      showToast('Sem fichas suficientes para nova ante', 'warn');
      return;
    }
    state.game.playerEval = null;
    state.game.dealerEval = null;
    state.game.outcome = null;
    state.game.playerHand = [];
    state.game.dealerHand = [];
    state.game.payout = 0;
    state.game.bonusPayout = 0;
    state.game.playBet = 0;
    state.refs.playerArea.style.filter = '';
    startHand(state.game);
    render();
    updateDialog({ speaker: state.dealerName, text: getDialogue(state.dealerId).idle || 'Outra mão. Pensa rápido.', character: state.dealerId });
  }

  function updateDialog({ speaker, text, portrait = 'hat', character = null }) {
    if (!state.refs.dialog) return;
    clear(state.refs.dialog);
    state.refs.dialog.appendChild(renderDialog({ speaker, text, portrait, character }));
  }

  return createScreen({ mount, unmount });
}
