import { createStore } from './core/store.js';
import { load, save, attachAutoSave } from './core/persistence.js';
import { defineRoute, startRouter, navigate } from './core/router.js';
import { makeInitialState } from './state/initial-state.js';
import { recomputeReputation } from './state/derived.js';
import { attachEconomySystem, applyBuyIn, settleAbsolute, canAfford } from './systems/economy-system.js';
import { attachMissionsSystem, reportHandEnd, reportFold } from './systems/missions-system.js';
import { attachReputationSystem, awardForHandWon } from './systems/reputation-system.js';
import { attachUnlocksSystem } from './systems/unlocks-system.js';
import { awardChips, unlockCosmetic, recordHandPlayed } from './state/actions.js';
import { createMenuScreen } from './screens/menu.js';
import { createNeighborhoodScreen } from './screens/neighborhood.js';
import { createTexasTableScreen } from './screens/table-texas.js';
import { createThreeCardTableScreen } from './screens/table-three-card.js';
import { createCaribbeanTableScreen } from './screens/table-caribbean.js';
import { createCollectionScreen } from './screens/collection.js';
import { createShopScreen } from './screens/shop.js';
import { createOptionsScreen } from './screens/options.js';
import { createFreeGameSetupScreen } from './screens/free-game-setup.js';
import { createStubScreen } from './screens/stub.js';
import { attachTutorialSystem } from './systems/tutorial-system.js';
import { attachCosmeticsSystem } from './systems/cosmetics-system.js';
import { bus, EVENTS } from './core/events.js';
import { showToast } from './ui/toast.js';
import { getTable } from './data/tables.js';
import { getRival } from './data/rivals.js';
import { loadSprites, pickRandomBots, getCharacter } from './data/sprites.js';

const appRoot = document.getElementById('app');

async function bootstrap() {
  await loadSprites();
  const initial = makeInitialState();
  const loaded = load();
  const seedState = loaded || initial;
  if (!loaded) seedState.meta.firstLaunchAt = Date.now();
  recomputeReputation(seedState);
  if (seedState.settings?.reducedMotion) {
    document.body.classList.add('reduced-motion');
  }

  const store = createStore(seedState);
  attachAutoSave(store);
  attachEconomySystem(store);
  attachMissionsSystem(store);
  attachReputationSystem(store);
  attachUnlocksSystem(store);
  attachTutorialSystem(store);
  attachCosmeticsSystem(store);

  bus.on(EVENTS.TABLE_UNLOCKED, ({ id }) => showToast(`Mesa desbloqueada: ${id}`, 'reward'));
  bus.on(EVENTS.LEVEL_UP, ({ level }) => showToast(`Reputação: ${level.title}`, 'reward'));

  defineRoute('/menu', () => createMenuScreen({ store }));
  defineRoute('/hood/:id', ({ params }) => createNeighborhoodScreen({ store, params }));
  defineRoute('/collection', () => createCollectionScreen({ store }));
  defineRoute('/shop', () => createShopScreen({ store }));
  defineRoute('/options', () => createOptionsScreen({ store }));
  defineRoute('/free', () => createFreeGameSetupScreen());
  defineRoute('/free/play/:mode/:chips', ({ params }) => buildFreeGameRoute(params));

  defineRoute('/table/:id', ({ params }) => {
    const table = getTable(params.id);
    if (!table) {
      setTimeout(() => navigate('/menu'), 50);
      return createStubScreen({ title: 'Mesa desconhecida', body: 'Voltando ao menu...' });
    }
    if (!canAfford(table.buyIn)) {
      showToast('Fichas insuficientes para o buy-in', 'warn');
      setTimeout(() => navigate(`/hood/${table.neighborhood}`), 50);
      return createStubScreen({ title: 'Sem fichas', body: 'Volte e tente uma mesa mais barata.' });
    }
    if (table.mode === 'three-card') return buildThreeCardRoute(store, table);
    if (table.mode === 'caribbean') return buildCaribbeanRoute(store, table);
    return buildTexasRoute(store, table);
  });

  startRouter({ root: appRoot, fallback: '/menu' });
}

function buildTexasRoute(store, table) {
  const buyIn = table.buyIn;
  applyBuyIn(buyIn);
  const rivalConfig = table.rivalId ? getRival(table.rivalId) : null;

  const include = rivalConfig ? [table.rivalId] : [];
  const opponentIds = pickRandomBots(3, { include });
  const opponents = opponentIds.map((spriteId) => {
    const c = getCharacter(spriteId);
    return {
      name: c.displayName || spriteId,
      chips: buyIn,
      archetype: 'cautious',
      portrait: spriteId,
      isRival: spriteId === table.rivalId
    };
  });

  return createTexasTableScreen({
    tableName: table.name,
    smallBlind: table.smallBlind,
    bigBlind: table.bigBlind,
    playerChips: buyIn,
    opponents,
    rivalConfig,
    onFold: () => reportFold(),
    onHandEnd: (result, game, ctx) => {
      recordHandPlayed(store, ctx.mySummary ? { bestCategory: ctx.mySummary.category, bestName: ctx.mySummary.name } : {});
      const youWon = result.winners.includes(0);
      if (youWon) awardForHandWon({ table, rivalDefeated: ctx.rivalDefeated });
      reportHandEnd({ game, result, humanSeat: 0, mySummary: ctx.mySummary, rivalDefeated: ctx.rivalDefeated });
      if (ctx.rivalDefeated && rivalConfig) {
        awardChips(store, rivalConfig.rewardChips || 0, 'rival-defeat');
        if (rivalConfig.rewardCosmetic) unlockCosmetic(store, rivalConfig.rewardCosmetic);
        showToast(`${rivalConfig.defeatLine}`, 'reward');
      }
    },
    onExit: ({ game }) => {
      const me = game.players[0];
      const finalChips = me.chips;
      settleAbsolute(finalChips);
      if (finalChips > buyIn) showToast(`Saiu com ${finalChips} fichas (+${finalChips - buyIn})`, 'success');
      else if (finalChips < buyIn) showToast(`Saiu com ${finalChips} fichas (${finalChips - buyIn})`, 'warn');
      navigate(`/hood/${table.neighborhood}`);
    }
  });
}

function buildThreeCardRoute(store, table) {
  const buyIn = table.buyIn;
  applyBuyIn(buyIn);
  return createThreeCardTableScreen({
    tableName: table.name,
    ante: table.ante || 5,
    playerChips: buyIn,
    onHandEnd: (payload, game) => {
      recordHandPlayed(store, {});
      if (payload.net > 0) {
        awardForHandWon({ table, rivalDefeated: null });
      }
    },
    onExit: ({ game }) => {
      const finalChips = game.playerChips;
      settleAbsolute(finalChips);
      if (finalChips > buyIn) showToast(`Saiu com ${finalChips} fichas (+${finalChips - buyIn})`, 'success');
      else if (finalChips < buyIn) showToast(`Saiu com ${finalChips} fichas (${finalChips - buyIn})`, 'warn');
      navigate(`/hood/${table.neighborhood}`);
    }
  });
}

function buildCaribbeanRoute(store, table) {
  const buyIn = table.buyIn;
  applyBuyIn(buyIn);
  return createCaribbeanTableScreen({
    tableName: table.name,
    ante: table.ante || 10,
    playerChips: buyIn,
    onHandEnd: (payload) => {
      recordHandPlayed(store, {});
      if (payload.net > 0) awardForHandWon({ table, rivalDefeated: null });
    },
    onExit: ({ game }) => {
      const finalChips = game.playerChips;
      settleAbsolute(finalChips);
      if (finalChips > buyIn) showToast(`Saiu com ${finalChips} fichas (+${finalChips - buyIn})`, 'success');
      else if (finalChips < buyIn) showToast(`Saiu com ${finalChips} fichas (${finalChips - buyIn})`, 'warn');
      navigate(`/hood/${table.neighborhood}`);
    }
  });
}

const FREE_MODES = new Set(['texas-holdem', 'three-card', 'caribbean']);

function buildFreeGameRoute(params) {
  const mode = params.mode;
  const chips = Math.max(1, parseInt(params.chips, 10) || 0);
  if (!FREE_MODES.has(mode) || chips <= 0) {
    setTimeout(() => navigate('/free'), 50);
    return createStubScreen({ title: 'Configuração inválida', body: 'Voltando ao setup...' });
  }
  if (mode === 'three-card') return buildFreeThreeCard(chips);
  if (mode === 'caribbean') return buildFreeCaribbean(chips);
  return buildFreeTexas(chips);
}

function buildFreeTexas(chips) {
  const smallBlind = Math.max(1, Math.floor(chips / 100));
  const bigBlind = smallBlind * 2;
  const opponentIds = pickRandomBots(2);
  const opponents = opponentIds.map((spriteId) => {
    const c = getCharacter(spriteId);
    return {
      name: c.displayName || spriteId,
      chips,
      archetype: 'cautious',
      portrait: spriteId,
      isRival: false
    };
  });
  return createTexasTableScreen({
    tableName: 'Modo Livre · Texas',
    smallBlind,
    bigBlind,
    playerChips: chips,
    opponents,
    rivalConfig: null,
    onFold: () => {},
    onHandEnd: () => {},
    onExit: () => navigate('/free')
  });
}

function buildFreeThreeCard(chips) {
  const ante = Math.max(1, Math.floor(chips / 20));
  return createThreeCardTableScreen({
    tableName: 'Modo Livre · Three Card',
    ante,
    playerChips: chips,
    dealer: { name: 'Croupier', portrait: 'croupier-bald' },
    onHandEnd: () => {},
    onExit: () => navigate('/free')
  });
}

function buildFreeCaribbean(chips) {
  const ante = Math.max(1, Math.floor(chips / 20));
  return createCaribbeanTableScreen({
    tableName: 'Modo Livre · Caribbean',
    ante,
    playerChips: chips,
    dealer: { name: 'Croupier', portrait: 'croupier-hat' },
    onHandEnd: () => {},
    onExit: () => navigate('/free')
  });
}

bootstrap().catch((err) => console.error('Bootstrap failed', err));
