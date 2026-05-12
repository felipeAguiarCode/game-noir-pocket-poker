import { el, clear, replace } from '../ui/dom.js';
import { renderCard } from '../ui/render-card.js';
import { renderButton, renderIconButton } from '../ui/render-button.js';
import { renderHudbox } from '../ui/render-hudbox.js';
import { renderPortrait } from '../ui/render-portrait.js';
import { renderDialog } from '../ui/render-dialog.js';
import { getCharacter, getDialogue, pickRandomCharacterByType } from '../data/sprites.js';
import { showToast } from '../ui/toast.js';
import { createScreen } from './screen.js';
import { createCaribbeanGame, startHand, decide, CB_DECISION, CB_OUTCOME, CB_PHASE } from '../engine/caribbean.js';
import { createRng } from '../core/rng.js';
import { bus, EVENTS } from '../core/events.js';
import { shakeWin, darkenLose } from '../anim/feedback.js';

const OUTCOME_LABEL = {
  [CB_OUTCOME.WIN]: 'Vitória',
  [CB_OUTCOME.LOSE]: 'Derrota',
  [CB_OUTCOME.PUSH]: 'Empate',
  [CB_OUTCOME.FOLD]: 'Você desistiu',
  [CB_OUTCOME.DEALER_NOT_QUALIFIED]: 'Dealer não qualificou'
};

export function createCaribbeanTableScreen({
  tableName = 'Caribbean Poker',
  ante = 5,
  playerChips = 200,
  dealer = { name: 'Croupier', portrait: 'croupier-hat' },
  onExit = null,
  onHandEnd = null
} = {}) {
  const state = {
    root: null,
    refs: {},
    unsubscribers: [],
    game: null,
    handsPlayed: 0,
    dealerId: 'croupier-hat',
    dealerName: 'Croupier'
  };

  function mount(root) {
    state.root = root;
    state.dealerId = pickRandomCharacterByType('croupier') || 'croupier-hat';
    state.dealerName = getCharacter(state.dealerId).displayName || 'Croupier';
    state.game = createCaribbeanGame({ ante, playerChips, rng: createRng() });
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
    const screen = el('div', { class: 'screen screen-cb screen--fade-in' }, []);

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

    state.refs.dealerArea = el('div', { class: 'screen-cb__dealer-area cornered' }, [
      el('i', { class: 'corner corner--tl' }),
      el('i', { class: 'corner corner--tr' }),
      el('i', { class: 'corner corner--bl' }),
      el('i', { class: 'corner corner--br' }),
      renderPortrait({ character: state.dealerId, size: 'lg' }),
      el('div', { class: 'nameplate nameplate--banner' }, ['Dealer']),
      (state.refs.dealerCards = el('div', { class: 'screen-cb__dealer-card-row' }, []))
    ]);
    screen.appendChild(state.refs.dealerArea);

    state.refs.playerArea = el('div', { class: 'screen-cb__player-area' }, [
      el('div', { class: 'nameplate nameplate--banner' }, ['Your Hand']),
      (state.refs.playerCards = el('div', { class: 'screen-cb__player-cards' }, [])),
      (state.refs.result = el('div', { class: 'screen-cb__result' }, ['—']))
    ]);
    screen.appendChild(state.refs.playerArea);

    state.refs.dialog = el('div', { class: 'screen-table__dialog' }, [
      renderDialog({
        speaker: state.dealerName,
        text: getDialogue(state.dealerId).idle || 'Nice hand! Make your bet.',
        character: state.dealerId
      })
    ]);
    screen.appendChild(state.refs.dialog);

    state.refs.actions = el('div', {}, []);
    screen.appendChild(state.refs.actions);

    state.refs.paytable = el('div', { class: 'screen-cb__paytable' }, [
      'PAY · Par 1:1 · Trinca 3:1 · Straight 4:1 · Flush 5:1 · Full 7:1 · Quad 20:1 · SF 50:1 · Royal 100:1'
    ]);
    screen.appendChild(state.refs.paytable);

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
    for (let i = 0; i < 5; i++) {
      if (state.game.phase === CB_PHASE.RESOLVED && state.game.outcome !== CB_OUTCOME.FOLD) {
        cards.push(renderCard(state.game.dealerHand[i], { size: 'sm' }));
      } else if (i === 0 && state.game.dealerUpCard) {
        cards.push(renderCard(state.game.dealerUpCard, { size: 'sm' }));
      } else {
        cards.push(renderCard(null, { faceDown: true, size: 'sm' }));
      }
    }
    replace(state.refs.dealerCards, cards);
  }

  function renderPlayerCards() {
    const cards = state.game.playerHand.map((c) => renderCard(c, { size: 'md' }));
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
    if (state.game.phase === CB_PHASE.WAITING_DECISION) {
      const playCost = ante * 2;
      state.refs.actions.appendChild(
        el('div', { class: 'screen-cb__betline' }, [
          renderHudbox({ rows: [{ label: 'ANTE', value: ante }], compact: true }),
          el('div', { class: 'nameplate nameplate--narrow' }, ['Vs']),
          renderHudbox({ rows: [{ label: 'PLAY', value: playCost }], variant: 'dark', compact: true })
        ])
      );
      state.refs.actions.appendChild(
        el('div', { class: 'screen-cb__actions' }, [
          renderButton({
            label: 'Fold',
            value: `−${ante}`,
            variant: 'dark',
            onClick: () => playerDecide(CB_DECISION.FOLD)
          }),
          renderButton({
            label: 'Play',
            value: playCost,
            disabled: state.game.playerChips < playCost,
            onClick: () => playerDecide(CB_DECISION.PLAY)
          })
        ])
      );
    } else if (state.game.phase === CB_PHASE.RESOLVED) {
      const canContinue = state.game.playerChips >= ante;
      state.refs.actions.appendChild(
        el('div', { class: 'screen-cb__actions' }, [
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
    if (state.game.outcome === CB_OUTCOME.WIN) {
      shakeWin(state.refs.playerArea);
      dialogText = 'Mão limpa. Casa paga.';
    } else if (state.game.outcome === CB_OUTCOME.DEALER_NOT_QUALIFIED) {
      dialogText = 'Não qualifiquei. Só ante.';
      shakeWin(state.refs.playerArea);
    } else if (state.game.outcome === CB_OUTCOME.PUSH) {
      dialogText = 'Empate. Devolvo o que tá na mesa.';
    } else if (state.game.outcome === CB_OUTCOME.FOLD) {
      dialogText = 'Tava feio mesmo. Próxima.';
      darkenLose(state.refs.playerArea);
    } else {
      dialogText = 'A casa leva. Apertou.';
      darkenLose(state.refs.playerArea);
    }
    updateDialog({ speaker: state.dealerName, text: dialogText, character: state.dealerId });
    showToast(`${outcomeLabel} · ${netStr}`, payload.net >= 0 ? 'success' : 'warn');
    render();
  }

  function nextHand() {
    if (state.game.playerChips < ante) {
      showToast('Sem fichas para nova ante', 'warn');
      return;
    }
    state.game.playerEval = null;
    state.game.dealerEval = null;
    state.game.outcome = null;
    state.game.playerHand = [];
    state.game.dealerHand = [];
    state.game.dealerUpCard = null;
    state.game.payout = 0;
    state.game.playBet = 0;
    state.refs.playerArea.style.filter = '';
    startHand(state.game);
    render();
    updateDialog({ speaker: state.dealerName, text: getDialogue(state.dealerId).idle || 'Mais uma. Olhe a carta exposta.', character: state.dealerId });
  }

  function updateDialog({ speaker, text, portrait = 'hat', character = null }) {
    if (!state.refs.dialog) return;
    clear(state.refs.dialog);
    state.refs.dialog.appendChild(renderDialog({ speaker, text, portrait, character }));
  }

  return createScreen({ mount, unmount });
}
