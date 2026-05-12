import { el, clear, replace } from '../ui/dom.js';
import { renderCard } from '../ui/render-card.js';
import { renderButton, renderIconButton } from '../ui/render-button.js';
import { renderPortrait, renderPtag } from '../ui/render-portrait.js';
import { renderDialog } from '../ui/render-dialog.js';
import { showToast } from '../ui/toast.js';
import { showModal, closeModal } from '../ui/modal.js';
import { createScreen } from './screen.js';
import { createTexasGame, startHand, performAction, rotateDealer, PHASE } from '../engine/texas.js';
import { ACTION, validActions, callAmount, minRaiseAmount } from '../engine/betting.js';
import { createBot } from '../engine/ai/archetype.js';
import { evaluateBest } from '../engine/evaluator.js';
import { createRng } from '../core/rng.js';
import { bus, EVENTS } from '../core/events.js';
import { DURATION, wait, scaleDuration } from '../anim/timing.js';
import { flyChipsToPot } from '../anim/chip-anim.js';
import { shakeWin } from '../anim/feedback.js';
import { getCharacter, getDialogue, pickRandomCharacterByType } from '../data/sprites.js';
import { handNamePt } from '../ui/hand-name-pt.js';
import '../engine/ai/cautious.js';
import '../engine/ai/aggressive.js';
import '../engine/ai/calculating.js';
import '../engine/ai/trickster.js';

const HUMAN_SEAT = 0;

const SEAT_POSITIONS_BY_COUNT = {
  1: ['top'],
  2: ['left', 'right'],
  3: ['top', 'left', 'right']
};

export function createTexasTableScreen({
  tableName = 'Mesa',
  smallBlind = 10,
  bigBlind = 20,
  playerChips = 1000,
  opponents = [],
  rivalConfig = null,
  onExit = null,
  onHandEnd = null,
  onFold = null,
  rngSeed = null
} = {}) {
  const state = {
    root: null,
    refs: {},
    unsubscribers: [],
    game: null,
    handsPlayed: 0,
    raiseAmount: bigBlind * 2,
    busy: false,
    seatPositions: {},
    revealedCards: new Set(),
    winnerCardSet: new Set(),
    revealDelayBySeat: new Map(),
    dealerId: 'croupier-hat'
  };

  function cardKey(c) {
    return c ? `${c.r}-${c.s}` : null;
  }

  function shouldFlip(c) {
    const k = cardKey(c);
    if (!k || state.revealedCards.has(k)) return false;
    state.revealedCards.add(k);
    return true;
  }

  function isWinnerCard(c) {
    const k = cardKey(c);
    return k ? state.winnerCardSet.has(k) : false;
  }

  function buildWinnerCardSet(result) {
    const set = new Set();
    if (!result?.results) return set;
    const winners = new Set(result.winners);
    for (const r of result.results) {
      if (!winners.has(r.seat)) continue;
      const used = r.result?.cardsUsed || [];
      for (const c of used) set.add(`${c.r}-${c.s}`);
    }
    return set;
  }

  function buildRevealDelayMap(result) {
    const map = new Map();
    if (!result?.results) return map;
    const sorted = [...result.results].sort((a, b) => a.seat - b.seat);
    let idx = 0;
    for (const r of sorted) {
      if (r.seat === HUMAN_SEAT) continue;
      map.set(r.seat, idx * 180);
      idx += 1;
    }
    return map;
  }

  function pickTaunt(winnerSeat, result) {
    if (winnerSeat === HUMAN_SEAT) return null;
    const player = state.game.players[winnerSeat];
    if (!player) return null;
    const arr = getDialogue(player.portrait).taunt;
    if (arr?.length) return arr[Math.floor(Math.random() * arr.length)];
    return null;
  }

  function getWinningHandResult(result) {
    if (!result?.results) return null;
    const winnerSet = new Set(result.winners);
    const match = result.results.find((r) => winnerSet.has(r.seat));
    return match?.result || null;
  }

  function buildGame() {
    const rng = createRng(rngSeed || undefined);
    const opponentsConfig = opponents.map((opp) => ({
      name: opp.name,
      chips: opp.chips,
      ai: createBot(opp.archetype || 'cautious', { name: opp.name }),
      portrait: opp.portrait || 'hat',
      isRival: !!opp.isRival
    }));
    const players = [
      { name: 'You', chips: playerChips, isHuman: true, portrait: 'you' },
      ...opponentsConfig
    ];
    return createTexasGame({
      players,
      smallBlind,
      bigBlind,
      dealerSeat: 0,
      rng
    });
  }

  function mount(root) {
    state.root = root;
    state.dealerId = pickRandomCharacterByType('croupier') || 'croupier-hat';
    state.game = buildGame();
    assignSeatPositions();
    renderShell();
    subscribeEvents();
    requestAnimationFrame(() => {
      startHand(state.game);
      render();
      if (rivalConfig?.intro) {
        updateDialog({ speaker: rivalConfig.name, text: rivalConfig.intro, character: rivalConfig.portrait });
      }
    });
  }

  function assignSeatPositions() {
    const opCount = state.game.players.length - 1;
    const positions = SEAT_POSITIONS_BY_COUNT[Math.min(opCount, 3)] || ['top'];
    state.seatPositions = {};
    for (let i = 1; i <= opCount; i++) {
      state.seatPositions[i] = positions[i - 1] || 'top';
    }
  }

  function unmount() {
    state.unsubscribers.forEach((u) => u());
    state.unsubscribers = [];
    state.busy = false;
    if (state.bannerTimeout) {
      clearTimeout(state.bannerTimeout);
      state.bannerTimeout = null;
    }
    closeModal();
  }

  function subscribeEvents() {
    state.unsubscribers.push(
      bus.on(EVENTS.HAND_START, () => {
        state.revealedCards.clear();
        if (state.bannerTimeout) {
          clearTimeout(state.bannerTimeout);
          state.bannerTimeout = null;
        }
        if (state.refs.banner) clear(state.refs.banner);
      }),
      bus.on(EVENTS.PLAYER_TURN, async ({ seat }) => {
        await wait(scaleDuration(DURATION.STAGGER));
        render();
        if (seat !== HUMAN_SEAT) await playBotTurn(seat);
      }),
      bus.on(EVENTS.PLAYER_ACTION, async (action) => {
        animateAction(action);
        if (action.type === ACTION.FOLD && action.seat === HUMAN_SEAT && onFold) onFold();
        if (action.seat !== HUMAN_SEAT) maybeShowBotDialog(action.seat, action);
        render();
      }),
      bus.on(EVENTS.DEAL_FLOP, () => render()),
      bus.on(EVENTS.DEAL_TURN, () => render()),
      bus.on(EVENTS.DEAL_RIVER, () => render()),
      bus.on(EVENTS.HAND_END, (result) => {
        state.handsPlayed += 1;
        state.winnerCardSet = buildWinnerCardSet(result);
        state.revealDelayBySeat = buildRevealDelayMap(result);
        render();
        const ctx = buildHandEndContext(result);
        showHandEndBanner(result, ctx);
        if (onHandEnd) onHandEnd(result, state.game, ctx);
      })
    );
  }

  function buildHandEndContext(result) {
    const me = state.game.players[HUMAN_SEAT];
    let mySummary = null;
    if (!me.folded && state.game.community.length === 5) {
      const myEval = evaluateBest(me.holeCards, state.game.community);
      mySummary = { category: myEval.category, name: myEval.name };
    }
    let rivalDefeated = null;
    if (rivalConfig) {
      const rivalSeat = state.game.players.findIndex((p) => p.name === rivalConfig.name);
      if (rivalSeat > 0) {
        const rivalPlayer = state.game.players[rivalSeat];
        if (rivalPlayer.chips <= 0) rivalDefeated = rivalConfig.id;
      }
    }
    return { mySummary, rivalDefeated };
  }

  async function playBotTurn(seat) {
    if (state.busy) return;
    state.busy = true;
    try {
      await wait(scaleDuration(DURATION.AI_THINK));
      if (state.game.phase === PHASE.ENDED) return;
      if (state.game.activeSeat !== seat) return;
      const player = state.game.players[seat];
      if (!player || !player.ai) return;
      const action = player.ai.decide(state.game, seat);
      performAction(state.game, seat, action);
    } catch (err) {
      console.error('Bot turn error', err);
    } finally {
      state.busy = false;
    }
  }

  function maybeShowBotDialog(seat, action) {
    const player = state.game.players[seat];
    const lines = getDialogue(player.portrait);
    if (!lines || !Object.keys(lines).length) return;
    const key = action.type === ACTION.RAISE || action.type === ACTION.ALL_IN
      ? 'raise'
      : action.type === ACTION.FOLD
        ? 'fold'
        : 'call';
    const line = lines[key];
    const botCharacter = opponents[seat - 1]?.portrait;
    if (line) updateDialog({ speaker: player.name, text: line, character: botCharacter });
  }

  function animateAction(action) {
    const { amount } = action;
    if (!amount || amount <= 0) return;
    const fromEl =
      action.seat === HUMAN_SEAT
        ? state.refs.youHandSlot
        : state.refs.opponentSeats?.get(action.seat);
    const potEl = state.refs.potBox || state.refs.community;
    if (fromEl && potEl) flyChipsToPot(fromEl, potEl, amount);
    if (action.seat !== HUMAN_SEAT) pulseRivalSprite(action.seat);
  }

  function pulseRivalSprite(seat) {
    const seatEl = state.refs.opponentSeats?.get(seat);
    if (!seatEl) return;
    const avatar = seatEl.querySelector('.ptag__avatar');
    if (!avatar) return;
    avatar.classList.remove('ptag__avatar--bet-pulse');
    void avatar.offsetWidth;
    avatar.classList.add('ptag__avatar--bet-pulse');
    setTimeout(() => avatar.classList.remove('ptag__avatar--bet-pulse'), 360);
  }

  function showHandEndBanner(result, ctx) {
    const youWon = result.winners.includes(HUMAN_SEAT);
    const youDistribution = result.distribution?.[HUMAN_SEAT] || 0;
    if (youWon) {
      const slot = state.refs.youHandSlot;
      if (slot) shakeWin(slot);
      showToast(`+${youDistribution} fichas`, 'success');
    } else {
      const me = state.game.players[HUMAN_SEAT];
      if (!me.folded) showToast('Mão perdida', 'warn');
    }
    renderHandResultBanner(result, ctx);
  }

  function renderHandResultBanner(result, ctx) {
    const banner = state.refs.banner;
    if (!banner) return;
    clear(banner);
    const youWon = result.winners.includes(HUMAN_SEAT);
    const verdict = youWon ? 'VITÓRIA' : (state.game.players[HUMAN_SEAT].folded ? 'FOLD' : 'MÃO PERDIDA');
    const detail = result.results
      ? result.results
          .map((r) => `${state.game.players[r.seat].name}: ${r.result.name}`)
          .join(' • ')
      : `${result.winners.map((s) => state.game.players[s].name).join(', ')} levou o pote`;

    const winningHand = getWinningHandResult(result);
    const primaryWinnerSeat = result.winners[0];
    const winnerPlayer = state.game.players[primaryWinnerSeat];
    const winnerCharId = winnerPlayer?.portrait || null;
    const taunt = pickTaunt(primaryWinnerSeat, result);

    const dealerLines = getDialogue(state.dealerId);
    const dealerText = youWon ? dealerLines.handWon : dealerLines.handLost;
    const winnerInfo = winnerCharId ? getCharacter(winnerCharId) : null;
    const spritePath = winnerInfo?.sprite || null;
    let winnerSpriteNode;
    if (spritePath) {
      const img = document.createElement('img');
      img.className = 'hand-result-banner__sprite';
      img.alt = '';
      img.src = spritePath;
      img.addEventListener('error', () => {
        const fallback = el('span', { class: 'hand-result-banner__sprite-emoji' }, [winnerInfo?.emoji || '👤']);
        if (img.parentNode) img.parentNode.replaceChild(fallback, img);
      }, { once: true });
      winnerSpriteNode = img;
    } else {
      winnerSpriteNode = el('span', { class: 'hand-result-banner__sprite-emoji' }, [winnerInfo?.emoji || '👤']);
    }

    const children = [];
    children.push(
      el('div', { class: 'hand-result-banner__portrait' }, [
        winnerSpriteNode,
        el('span', { class: 'hand-result-banner__winner-name' }, [winnerPlayer?.name || ''])
      ])
    );
    if (winningHand) {
      children.push(el('span', { class: 'hand-result-banner__handname' }, [handNamePt(winningHand.category)]));
    }
    children.push(verdict);
    if (taunt) {
      children.push(el('span', { class: 'hand-result-banner__taunt' }, [taunt]));
    }
    children.push(el('span', { class: 'hand-result-banner__detail' }, [detail]));
    if (dealerText) {
      children.push(
        el('div', { class: 'hand-result-banner__dialog' }, [
          renderDialog({ speaker: 'Dealer', text: dealerText, character: state.dealerId })
        ])
      );
    }

    banner.appendChild(el('div', { class: 'hand-result-banner' }, children));

    if (state.bannerTimeout) clearTimeout(state.bannerTimeout);
    state.bannerTimeout = setTimeout(() => {
      if (state.refs.banner) clear(state.refs.banner);
      state.bannerTimeout = null;
    }, 30000);
    const actions = state.refs.actions;
    clear(actions);
    const me = state.game.players[HUMAN_SEAT];
    const canContinue = me.chips > 0;
    const rivalGone = ctx?.rivalDefeated;
    actions.appendChild(
      el('div', { class: 'screen-table__actions' }, [
        renderButton({
          label: rivalGone ? 'Coletar prêmio' : 'Sair',
          variant: 'dark',
          onClick: () => onExit && onExit({ result, game: state.game, ctx })
        }),
        renderButton({
          label: 'Próxima mão',
          disabled: !canContinue || rivalGone,
          onClick: nextHand
        })
      ])
    );
  }

  function nextHand() {
    if (state.game.phase !== PHASE.ENDED) return;
    state.winnerCardSet = new Set();
    state.revealDelayBySeat = new Map();
    rotateDealer(state.game);
    startHand(state.game);
    render();
  }

  function renderShell() {
    clear(state.root);
    const screen = el('div', { class: 'screen screen-table screen--fade-in' }, []);
    state.refs.headerChipsValue = el('span', { class: 'screen-header__chips-value' }, [
      String(playerChips.toLocaleString('pt-BR'))
    ]);
    state.refs.headerChips = el('div', { class: 'screen-header__title screen-header__title--chips' }, [
      el('span', { class: 'screen-header__chips-icon', 'aria-hidden': 'true' }),
      state.refs.headerChipsValue
    ]);
    const header = el('div', { class: 'screen-header' }, [
      renderIconButton({ icon: '←', label: 'Voltar', onClick: () => confirmExit() }),
      state.refs.headerChips,
      el('div', { style: { width: '44px' } })
    ]);
    screen.appendChild(header);

    state.refs.dealerArea = el('div', { class: 'screen-table__dealer-area' }, [
      renderPortrait({ character: state.dealerId, size: 'lg' }),
      el('div', { class: 'nameplate nameplate--banner' }, ['Dealer'])
    ]);
    screen.appendChild(state.refs.dealerArea);

    state.refs.potBox = el('div', { class: 'screen-table__pot-text' }, [
      el('span', { class: 'screen-table__pot-text-cell' }, [
        el('span', { class: 'screen-table__pot-text-label' }, ['POT ']),
        el('span', { class: 'screen-table__pot-text-value', 'data-pot-value': '' }, ['0'])
      ]),
      el('span', { class: 'screen-table__pot-text-sep' }, [' · ']),
      el('span', { class: 'screen-table__pot-text-cell' }, [
        el('span', { class: 'screen-table__pot-text-label' }, ['BLIND ']),
        el('span', { class: 'screen-table__pot-text-value' }, [`${smallBlind}/${bigBlind}`])
      ])
    ]);

    state.refs.tableWrap = el('div', { class: 'screen-table__table-wrap' }, []);
    state.refs.table = el('div', { class: 'poker-table' }, []);
    state.refs.community = el('div', { class: 'poker-table__community' }, []);
    state.refs.opponentSeats = new Map();
    state.refs.blindChips = new Map();

    state.refs.table.appendChild(state.refs.potBox);
    state.refs.table.appendChild(state.refs.community);

    state.refs.youHand = el('div', { class: 'poker-table__you-hand-cards' }, []);
    state.refs.youHandSlot = el('div', { class: 'poker-table__you-hand' }, [
      state.refs.youHand
    ]);
    state.refs.table.appendChild(state.refs.youHandSlot);

    state.refs.banner = el('div', { class: 'screen-table__banner-overlay' }, []);
    state.refs.table.appendChild(state.refs.banner);

    state.refs.tableWrap.appendChild(state.refs.table);
    screen.appendChild(state.refs.tableWrap);

    state.refs.actions = el('div', {}, []);
    screen.appendChild(state.refs.actions);

    state.root.appendChild(screen);
  }

  function confirmExit() {
    if (state.game.phase === PHASE.ENDED) {
      onExit && onExit({ aborted: false, game: state.game });
      return;
    }
    showModal({
      title: 'Sair da mesa?',
      body: 'Você perderá as fichas apostadas na mão atual.',
      actions: [
        { label: 'Cancelar', variant: 'dark' },
        {
          label: 'Sair',
          handler: () => onExit && onExit({ aborted: true, game: state.game })
        }
      ]
    });
  }

  function render() {
    if (!state.game) return;
    const game = state.game;
    const me = game.players[HUMAN_SEAT];

    state.refs.headerChipsValue.textContent = me.chips.toLocaleString('pt-BR');
    state.refs.potBox.querySelector('[data-pot-value]').textContent = game.pot.total.toLocaleString('pt-BR');


    renderSeats();
    renderCommunity();
    renderYouHand();
    renderActions();
  }

  function renderSeats() {
    const game = state.game;
    const table = state.refs.table;

    // Limpa seats antigos
    for (const seatEl of state.refs.opponentSeats.values()) seatEl.remove();
    state.refs.opponentSeats.clear();
    for (const chipEl of state.refs.blindChips.values()) chipEl.remove();
    state.refs.blindChips.clear();
    // Oponentes
    for (let i = 1; i < game.players.length; i++) {
      const p = game.players[i];
      const pos = state.seatPositions[i] || 'top';
      const isActive = game.activeSeat === i && game.phase !== PHASE.ENDED;
      const isDealer = game.dealerSeat === i;
      const folded = p.folded;
      const winner = game.handResult && game.handResult.winners.includes(i);

      const showCards = game.phase === PHASE.ENDED && !folded;
      const delayMs = state.revealDelayBySeat.get(i) || 0;
      let miniCards = null;
      if (showCards) {
        miniCards = [
          renderCard(p.holeCards[0], { size: 'sm', flipping: shouldFlip(p.holeCards[0]), winner: winner && isWinnerCard(p.holeCards[0]) }),
          renderCard(p.holeCards[1], { size: 'sm', flipping: shouldFlip(p.holeCards[1]), winner: winner && isWinnerCard(p.holeCards[1]) })
        ];
        if (delayMs > 0) {
          for (const c of miniCards) c.style.animationDelay = `${delayMs}ms`;
        }
      } else if (!folded) {
        miniCards = [
          renderCard(null, { size: 'sm', faceDown: true }),
          renderCard(null, { size: 'sm', faceDown: true })
        ];
      }

      const ptag = renderPtag({
        name: p.name,
        chips: p.chips,
        portrait: { character: opponents[i - 1]?.portrait },
        active: isActive,
        folded,
        status: winner ? 'winner' : null,
        dealer: isDealer,
        cards: miniCards
      });

      const seatEl = el('div', { class: `poker-table__seat poker-table__seat--${pos}` }, [ptag]);
      table.appendChild(seatEl);
      state.refs.opponentSeats.set(i, seatEl);

      if (p.currentBet > 0) {
        const chip = el('div', { class: `poker-table__blind-chip poker-table__blind-chip--${pos}` }, [String(p.currentBet)]);
        seatEl.appendChild(chip);
        state.refs.blindChips.set(i, chip);
      }
    }

    // Human blind-chip (current-round bet) — YOU seat removed
    const me = game.players[HUMAN_SEAT];
    if (me.currentBet > 0) {
      const chip = el('div', { class: 'poker-table__blind-chip poker-table__blind-chip--bottom' }, [String(me.currentBet)]);
      state.refs.table.appendChild(chip);
      state.refs.blindChips.set(0, chip);
    }
  }

  function renderCommunity() {
    const community = state.game.community;
    const cards = [];
    for (let i = 0; i < 5; i++) {
      if (i < community.length) {
        cards.push(renderCard(community[i], { size: 'md', flipping: shouldFlip(community[i]), winner: isWinnerCard(community[i]) }));
      } else {
        cards.push(renderCard(null, { faceDown: true, size: 'md' }));
      }
    }
    replace(state.refs.community, cards);
  }

  function renderYouHand() {
    const me = state.game.players[HUMAN_SEAT];
    const youWon = state.game.handResult && state.game.handResult.winners.includes(HUMAN_SEAT);
    const cards = me.holeCards.map((c) =>
      renderCard(c, { size: 'lg', flipping: shouldFlip(c), winner: !!youWon && isWinnerCard(c) })
    );
    replace(state.refs.youHand, cards);
    state.refs.youHandSlot.classList.toggle('poker-table__you-hand--folded', me.folded);
  }

  function renderActions() {
    const actionsRoot = state.refs.actions;
    if (state.game.phase === PHASE.ENDED) return;
    clear(actionsRoot);

    if (state.game.activeSeat !== HUMAN_SEAT) {
      const p = state.game.players[state.game.activeSeat];
      actionsRoot.appendChild(
        el('div', { class: 'screen-table--debug-banner' }, [
          `Aguardando ${p?.name || 'oponente'}...`
        ])
      );
      return;
    }

    const valid = validActions(state.game, HUMAN_SEAT);
    const toCall = callAmount(state.game, HUMAN_SEAT);
    const minR = minRaiseAmount(state.game);
    const me = state.game.players[HUMAN_SEAT];
    const minRaiseTo = state.game.currentBet + minR;
    const maxRaiseTo = me.chips + me.currentBet;
    state.raiseAmount = Math.max(minRaiseTo, Math.min(state.raiseAmount, maxRaiseTo));

    const actionsRow = el('div', { class: 'screen-table__actions' }, [
      renderButton({
        label: 'Fold',
        variant: 'dark',
        disabled: !valid.includes(ACTION.FOLD),
        onClick: () => submitAction({ type: ACTION.FOLD })
      }),
      valid.includes(ACTION.CHECK)
        ? renderButton({ label: 'Check', onClick: () => submitAction({ type: ACTION.CHECK }) })
        : renderButton({
            label: 'Call',
            value: toCall,
            disabled: !valid.includes(ACTION.CALL),
            onClick: () => submitAction({ type: ACTION.CALL })
          }),
      renderButton({
        label: 'Raise',
        value: state.raiseAmount,
        disabled: !valid.includes(ACTION.RAISE),
        onClick: openRaiseModal
      })
    ]);
    actionsRoot.appendChild(actionsRow);
  }

  function openRaiseModal() {
    const me = state.game.players[HUMAN_SEAT];
    const minR = minRaiseAmount(state.game);
    const minRaiseTo = state.game.currentBet + minR;
    const maxRaiseTo = me.chips + me.currentBet;
    let value = Math.max(minRaiseTo, Math.min(state.raiseAmount, maxRaiseTo));

    let display;
    const adjust = (delta) => {
      value = Math.max(minRaiseTo, Math.min(maxRaiseTo, value + delta));
      display.textContent = String(value);
    };

    const body = el('div', {}, [
      el('p', { class: 'text-body', style: { color: 'var(--light-2)', textAlign: 'center', margin: '0 0 8px' } }, [
        `Min: ${minRaiseTo} | Max (all-in): ${maxRaiseTo}`
      ]),
      el('div', { class: 'screen-table__raise-controls' }, [
        el('button', { type: 'button', onClick: () => adjust(-minR) }, ['−']),
        (display = el('div', { style: { textAlign: 'center', fontSize: '22px', fontWeight: '900', color: 'var(--light-1)' } }, [String(value)])),
        el('button', { type: 'button', onClick: () => adjust(minR) }, ['+'])
      ]),
      el('div', { style: { display: 'flex', gap: '6px', marginTop: '8px' } }, [
        renderButton({ label: '½ Pot', variant: 'ghost', onClick: () => { value = Math.max(minRaiseTo, Math.min(maxRaiseTo, state.game.currentBet + Math.floor(state.game.pot.total * 0.5))); display.textContent = String(value); } }),
        renderButton({ label: 'Pot', variant: 'ghost', onClick: () => { value = Math.max(minRaiseTo, Math.min(maxRaiseTo, state.game.currentBet + state.game.pot.total)); display.textContent = String(value); } }),
        renderButton({ label: 'All-in', variant: 'ghost', onClick: () => { value = maxRaiseTo; display.textContent = String(value); } })
      ])
    ]);

    showModal({
      title: 'Aumentar',
      body,
      actions: [
        { label: 'Cancelar', variant: 'dark', handler: () => {} },
        {
          label: 'Confirmar',
          handler: () => {
            state.raiseAmount = value;
            submitAction({ type: ACTION.RAISE, amount: value });
          }
        }
      ]
    });
  }

  function submitAction(action) {
    closeModal();
    if (state.game.phase === PHASE.ENDED) return;
    try {
      performAction(state.game, HUMAN_SEAT, action);
    } catch (err) {
      showToast(err.message, 'warn');
    }
  }

  function updateDialog({ speaker, text, portrait = 'hat', character = null }) {
    if (!state.refs.dialog) return;
    clear(state.refs.dialog);
    state.refs.dialog.appendChild(renderDialog({ speaker, text, portrait, character }));
  }

  return createScreen({ mount, unmount });
}
