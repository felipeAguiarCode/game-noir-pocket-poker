import { TUTORIAL_STEPS } from '../data/tutorial-steps.js';
import { markTutorialStep } from '../state/actions.js';
import { showTutorialStep } from '../screens/tutorial-overlay.js';
import { bus, EVENTS } from '../core/events.js';

let store = null;

export function attachTutorialSystem(s) {
  store = s;

  bus.on(EVENTS.ROUTE_CHANGED, ({ pattern }) => {
    if (!store) return;
    if (pattern === '/menu' && !isDone('first-launch')) {
      offer('first-launch');
    } else if (pattern === '/hood/:id' && !isDone('first-hood')) {
      offer('first-hood');
    } else if (pattern === '/table/:id' && !isDone('first-table')) {
      offer('first-table');
    }
  });

  bus.on(EVENTS.HAND_END, (result) => {
    if (!store) return;
    if (!isDone('first-win') && result?.winners?.includes(0)) {
      setTimeout(() => offer('first-win'), 1200);
    }
  });

  bus.on(EVENTS.PLAYER_ACTION, (action) => {
    if (!store) return;
    if (action.type === 'fold' && action.seat === 0 && !isDone('first-fold')) {
      setTimeout(() => offer('first-fold'), 600);
    }
  });
}

function isDone(stepId) {
  return store.state.tutorial.completed.includes(stepId);
}

function offer(stepId) {
  const step = TUTORIAL_STEPS[stepId];
  if (!step) return;
  if (isDone(stepId)) return;
  showTutorialStep(step, {
    onAdvance: () => markTutorialStep(store, stepId)
  });
}
