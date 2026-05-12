export function createEventBus() {
  const listeners = new Map();

  function on(eventName, handler) {
    if (!listeners.has(eventName)) listeners.set(eventName, new Set());
    listeners.get(eventName).add(handler);
    return () => off(eventName, handler);
  }

  function once(eventName, handler) {
    const wrapper = (payload) => {
      off(eventName, wrapper);
      handler(payload);
    };
    return on(eventName, wrapper);
  }

  function off(eventName, handler) {
    const set = listeners.get(eventName);
    if (set) set.delete(handler);
  }

  function emit(eventName, payload) {
    const set = listeners.get(eventName);
    if (!set) return;
    for (const handler of [...set]) {
      try {
        handler(payload);
      } catch (err) {
        console.error(`[events] handler for "${eventName}" threw`, err);
      }
    }
  }

  function clear() {
    listeners.clear();
  }

  return { on, once, off, emit, clear };
}

export const bus = createEventBus();

export const EVENTS = {
  HAND_START: 'hand:start',
  HAND_END: 'hand:end',
  DEAL_HOLE: 'deal:hole',
  DEAL_FLOP: 'deal:flop',
  DEAL_TURN: 'deal:turn',
  DEAL_RIVER: 'deal:river',
  PLAYER_TURN: 'player:turn',
  PLAYER_ACTION: 'player:action',
  SHOWDOWN: 'showdown',
  POT_WON: 'pot:won',
  CHIPS_AWARDED: 'chips:awarded',
  CHIPS_DEDUCTED: 'chips:deducted',
  MISSION_PROGRESS: 'mission:progress',
  MISSION_COMPLETED: 'mission:completed',
  REPUTATION_GAINED: 'reputation:gained',
  LEVEL_UP: 'level:up',
  TABLE_UNLOCKED: 'table:unlocked',
  RIVAL_DEFEATED: 'rival:defeated',
  COSMETIC_UNLOCKED: 'cosmetic:unlocked',
  ROUTE_CHANGED: 'route:changed',
  STATE_LOADED: 'state:loaded',
  STATE_SAVED: 'state:saved'
};
