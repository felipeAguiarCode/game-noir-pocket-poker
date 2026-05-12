import { DURATION, scaleDuration, shouldReduceMotion } from './timing.js';

export function fadeIn(el) {
  if (!el) return Promise.resolve();
  if (shouldReduceMotion()) {
    el.style.opacity = '1';
    return Promise.resolve();
  }
  const anim = el.animate(
    [
      { opacity: 0, transform: 'translateY(6px)' },
      { opacity: 1, transform: 'translateY(0)' }
    ],
    { duration: scaleDuration(DURATION.MEDIUM), easing: 'ease-out', fill: 'both' }
  );
  return anim.finished;
}

export function fadeOut(el) {
  if (!el) return Promise.resolve();
  if (shouldReduceMotion()) {
    el.style.opacity = '0';
    return Promise.resolve();
  }
  const anim = el.animate(
    [
      { opacity: 1, transform: 'translateY(0)' },
      { opacity: 0, transform: 'translateY(-6px)' }
    ],
    { duration: scaleDuration(DURATION.FAST), easing: 'ease-in', fill: 'both' }
  );
  return anim.finished;
}

export async function transitionTo(container, newScreenEl) {
  if (container.firstChild) {
    await fadeOut(container.firstChild);
    container.innerHTML = '';
  }
  container.appendChild(newScreenEl);
  await fadeIn(newScreenEl);
}
