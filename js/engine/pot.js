export function createPot() {
  return {
    contributions: new Map(),
    total: 0
  };
}

export function contribute(pot, seat, amount) {
  if (amount <= 0) return;
  pot.contributions.set(seat, (pot.contributions.get(seat) || 0) + amount);
  pot.total += amount;
}

export function getContribution(pot, seat) {
  return pot.contributions.get(seat) || 0;
}

export function calculateSidePots(pot, eligibleSeats) {
  const eligible = new Set(eligibleSeats);
  const entries = [...pot.contributions.entries()]
    .filter(([seat, amt]) => amt > 0)
    .sort((a, b) => a[1] - b[1]);

  if (entries.length === 0) return [];

  const sidePots = [];
  let previousLevel = 0;

  for (let i = 0; i < entries.length; i++) {
    const [, currentLevel] = entries[i];
    if (currentLevel === previousLevel) continue;

    const contributorsAtThisLevel = entries.slice(i).map(([seat]) => seat);
    const layerAmount = currentLevel - previousLevel;
    const potSize = layerAmount * contributorsAtThisLevel.length;

    const eligibleWinners = contributorsAtThisLevel.filter((s) => eligible.has(s));

    sidePots.push({
      amount: potSize,
      eligibleSeats: eligibleWinners.length > 0 ? eligibleWinners : contributorsAtThisLevel
    });

    previousLevel = currentLevel;
  }

  return sidePots;
}

export function distributeToWinners(amount, winnerSeats) {
  if (winnerSeats.length === 0) return {};
  const share = Math.floor(amount / winnerSeats.length);
  const remainder = amount - share * winnerSeats.length;
  const result = {};
  for (let i = 0; i < winnerSeats.length; i++) {
    result[winnerSeats[i]] = share + (i < remainder ? 1 : 0);
  }
  return result;
}
