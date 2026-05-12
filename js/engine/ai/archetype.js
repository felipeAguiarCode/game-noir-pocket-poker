const registry = new Map();

export function registerArchetype(id, factory) {
  registry.set(id, factory);
}

export function createBot(archetypeId, personality = {}) {
  const factory = registry.get(archetypeId);
  if (!factory) throw new Error(`Unknown AI archetype: ${archetypeId}`);
  return factory(personality);
}

export function listArchetypes() {
  return [...registry.keys()];
}
