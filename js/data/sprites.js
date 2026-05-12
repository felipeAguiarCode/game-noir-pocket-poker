const FALLBACK = { sprite: null, emoji: '👤', displayName: '', hatStyle: 'hat' };

let manifest = { version: 0, fallbackEmoji: '👤', characters: {} };
let loaded = false;

export async function loadSprites(url = './assets/sprites.json') {
  try {
    const res = await fetch(url, { cache: 'no-cache' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    if (data && typeof data === 'object') {
      manifest = {
        version: data.version || 1,
        fallbackEmoji: data.fallbackEmoji || '👤',
        characters: data.characters || {}
      };
    }
    loaded = true;
  } catch (err) {
    console.warn('[sprites] manifest load failed, falling back to default emoji', err);
    loaded = false;
  }
  return manifest;
}

export function getCharacter(id) {
  if (!id) return { ...FALLBACK, emoji: manifest.fallbackEmoji || FALLBACK.emoji };
  const entry = manifest.characters[id];
  if (!entry) return { ...FALLBACK, emoji: manifest.fallbackEmoji || FALLBACK.emoji };
  return {
    sprite: entry.sprite || null,
    emoji: entry.emoji || manifest.fallbackEmoji || FALLBACK.emoji,
    displayName: entry.displayName || '',
    hatStyle: entry.hatStyle || 'hat'
  };
}

export function getSprite(id) {
  return getCharacter(id).sprite;
}

export function getEmoji(id) {
  return getCharacter(id).emoji;
}

export function getHatStyle(id) {
  return getCharacter(id).hatStyle;
}

export function getDialogue(id) {
  const entry = manifest.characters[id];
  return (entry && entry.dialogue) || {};
}

export function pickRandomCharacterByType(type, rng = Math.random) {
  const ids = Object.entries(manifest.characters)
    .filter(([, c]) => c.type === type)
    .map(([id]) => id);
  if (!ids.length) return null;
  return ids[Math.floor(rng() * ids.length)];
}

export function pickRandomBots(count, { include = [], exclude = [], rng = Math.random } = {}) {
  const all = Object.entries(manifest.characters)
    .filter(([id, c]) => c.type === 'bot' && id !== 'you')
    .map(([id]) => id);
  const includeSet = new Set(include);
  const excludeSet = new Set(exclude);
  const pool = all.filter((id) => !includeSet.has(id) && !excludeSet.has(id));
  const shuffled = [...pool];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  const need = Math.max(0, count - include.length);
  return [...include, ...shuffled.slice(0, need)].slice(0, count);
}

export function isSpritesLoaded() {
  return loaded;
}
