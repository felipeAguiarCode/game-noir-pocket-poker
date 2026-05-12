import { registerArchetype } from './archetype.js';

function theatricalFactory(personality = {}) {
  return {
    id: 'theatrical',
    name: personality.name || 'Dealer',
    decide() {
      return null;
    },
    react(eventName, payload) {
      return { eventName, payload };
    }
  };
}

registerArchetype('theatrical', theatricalFactory);
export { theatricalFactory };
