import { SCHEMA_VERSION } from '../core/config.js';

export function makeInitialState() {
  return {
    schemaVersion: SCHEMA_VERSION,
    player: {
      chips: 500,
      reputation: { xp: 0, level: 1, title: 'Novato do Beco' },
      currentNeighborhood: 'beco',
      portrait: 'hat'
    },
    unlocks: {
      neighborhoods: ['beco'],
      tables: ['fundo-do-bar'],
      modes: ['texas-holdem', 'three-card', 'caribbean'],
      rivals: [],
      cosmetics: []
    },
    missions: {
      active: ['m_first_win', 'm_three_with_pair'],
      completed: [],
      progress: {}
    },
    collection: {
      cards: [],
      cosmetics: { equipped: { cardBack: 'default', frame: 'default' } }
    },
    tutorial: { completed: [], current: 'first-launch' },
    settings: { reducedMotion: false, autoNext: false },
    meta: {
      firstLaunchAt: null,
      lastSaveAt: null,
      handsPlayed: 0,
      bestHand: null
    }
  };
}
