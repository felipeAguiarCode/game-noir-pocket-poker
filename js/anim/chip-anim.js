import { DURATION, scaleDuration, shouldReduceMotion } from './timing.js';

export function flyChipsToPot(fromEl, potEl, amount) {
  if (!fromEl || !potEl || shouldReduceMotion() || amount <= 0) return Promise.resolve();
  const fromRect = fromEl.getBoundingClientRect();
  const potRect = potEl.getBoundingClientRect();
  const startX = fromRect.left + fromRect.width / 2;
  const startY = fromRect.top + fromRect.height / 2;
  const endX = potRect.left + potRect.width / 2;
  const endY = potRect.top + potRect.height / 2;

  const ghost = document.createElement('div');
  ghost.className = 'chip chip--md chip-fly';
  ghost.textContent = formatChipValue(amount);
  ghost.style.left = `${startX}px`;
  ghost.style.top = `${startY}px`;
  document.body.appendChild(ghost);

  const anim = ghost.animate(
    [
      { transform: 'translate(-50%, -50%) scale(1)', opacity: 1 },
      { transform: `translate(calc(${endX - startX}px - 50%), calc(${endY - startY}px - 50%)) scale(0.6)`, opacity: 0.5 }
    ],
    { duration: scaleDuration(DURATION.CHIP_FLY), easing: 'cubic-bezier(0.55, 0.06, 0.68, 0.19)', fill: 'both' }
  );

  return anim.finished.then(() => {
    ghost.remove();
  });
}

export function flyChipsFromPot(potEl, targetEl, amount) {
  return flyChipsToPot(potEl, targetEl, amount);
}

function formatChipValue(amount) {
  if (amount >= 1000) return `${Math.floor(amount / 100) / 10}K`.replace('.0K', 'K');
  return String(amount);
}
