import { DURATION, scaleDuration, shouldReduceMotion } from './timing.js';

export function flipCard(cardEl) {
  if (!cardEl || shouldReduceMotion()) return Promise.resolve();
  cardEl.classList.add('card--flipping');
  return new Promise((resolve) => {
    cardEl.addEventListener(
      'animationend',
      () => {
        cardEl.classList.remove('card--flipping');
        resolve();
      },
      { once: true }
    );
  });
}

export function dealCardTo(targetEl, originEl) {
  if (!targetEl || !originEl || shouldReduceMotion()) return Promise.resolve();
  const targetRect = targetEl.getBoundingClientRect();
  const originRect = originEl.getBoundingClientRect();
  const dx = originRect.left - targetRect.left;
  const dy = originRect.top - targetRect.top;
  const anim = targetEl.animate(
    [
      { transform: `translate(${dx}px, ${dy}px) scale(0.7)`, opacity: 0 },
      { transform: 'translate(0, 0) scale(1)', opacity: 1 }
    ],
    { duration: scaleDuration(DURATION.DEAL_CARD), easing: 'cubic-bezier(0.22, 0.61, 0.36, 1)', fill: 'both' }
  );
  return anim.finished;
}

export async function dealCards(cardEls, originEl) {
  if (shouldReduceMotion()) return;
  for (let i = 0; i < cardEls.length; i++) {
    dealCardTo(cardEls[i], originEl);
    await new Promise((r) => setTimeout(r, scaleDuration(DURATION.STAGGER)));
  }
}

export function flashCard(cardEl) {
  if (!cardEl || shouldReduceMotion()) return;
  const flash = document.createElement('span');
  flash.style.cssText = `
    position:absolute; inset:0; background:rgba(239,248,163,0.55);
    pointer-events:none; mix-blend-mode:screen;
    animation: flash 320ms ease-out forwards;
  `;
  cardEl.style.position = cardEl.style.position || 'relative';
  cardEl.appendChild(flash);
  setTimeout(() => flash.remove(), 360);
}
