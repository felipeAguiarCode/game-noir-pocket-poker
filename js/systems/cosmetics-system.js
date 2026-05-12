import { COSMETICS } from '../data/cosmetics.js';

const ALL_BODY_CLASSES = Object.values(COSMETICS).map((c) => c.bodyClass).filter(Boolean);

let store = null;
let unsub = null;

export function attachCosmeticsSystem(s) {
  store = s;
  applyFromState();
  if (unsub) unsub();
  unsub = store.subscribe('collection.cosmetics.equipped', () => applyFromState());
}

function applyFromState() {
  if (!store) return;
  const equipped = store.state.collection.cosmetics.equipped;
  for (const cls of ALL_BODY_CLASSES) {
    document.body.classList.remove(cls);
  }
  for (const slot of Object.keys(equipped)) {
    const id = equipped[slot];
    const cosmetic = COSMETICS[id];
    if (cosmetic && cosmetic.bodyClass) {
      document.body.classList.add(cosmetic.bodyClass);
    }
  }
}
