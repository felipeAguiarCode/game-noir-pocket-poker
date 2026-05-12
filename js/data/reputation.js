export const REPUTATION_LEVELS = [
  { level: 1,  title: 'Novato do Beco',       xpRequired: 0,    unlocks: ['table:fundo-do-bar', 'three-card:starter'] },
  { level: 2,  title: 'Apostador de Fundo',   xpRequired: 60,   unlocks: ['table:mesa-do-vinny'] },
  { level: 3,  title: 'Rosto Conhecido',      xpRequired: 160,  unlocks: ['rival:vinny'] },
  { level: 4,  title: 'Mão Fria',             xpRequired: 320,  unlocks: ['mode:caribbean'] },
  { level: 5,  title: 'Cliente VIP',          xpRequired: 540,  unlocks: ['hood:fumaca-azul'] },
  { level: 6,  title: 'Nome na Lista',        xpRequired: 820,  unlocks: ['event:noite-jazz'] },
  { level: 7,  title: 'Tubarão de Mesa',      xpRequired: 1160, unlocks: ['tournament:beco'] },
  { level: 8,  title: 'Sombra do Cassino',    xpRequired: 1560, unlocks: ['hood:lanternas'] },
  { level: 9,  title: 'Lenda Clandestina',    xpRequired: 2020, unlocks: ['rival:augustus'] },
  { level: 10, title: 'Rei do Bolso',         xpRequired: 2540, unlocks: ['hood:black-spade'] }
];

export function levelFromXp(xp) {
  let last = REPUTATION_LEVELS[0];
  for (const lvl of REPUTATION_LEVELS) {
    if (xp >= lvl.xpRequired) last = lvl;
    else break;
  }
  return last;
}

export function xpToNextLevel(xp) {
  const current = levelFromXp(xp);
  const next = REPUTATION_LEVELS.find((l) => l.level === current.level + 1);
  if (!next) return { isMax: true, current, needed: 0, progress: 1 };
  const range = next.xpRequired - current.xpRequired;
  const inLevel = xp - current.xpRequired;
  return {
    isMax: false,
    current,
    next,
    needed: next.xpRequired - xp,
    progress: range === 0 ? 1 : inLevel / range
  };
}
