import { DURATION, scaleDuration, shouldReduceMotion } from './timing.js';

export function shakeWin(el) {
  if (!el || shouldReduceMotion()) return Promise.resolve();
  return el.animate(
    [
      { transform: 'translate(0,0)' },
      { transform: 'translate(-3px,-1px)' },
      { transform: 'translate(3px,2px)' },
      { transform: 'translate(-2px,0)' },
      { transform: 'translate(2px,-1px)' },
      { transform: 'translate(0,0)' }
    ],
    { duration: scaleDuration(DURATION.SLOW), easing: 'ease-out' }
  ).finished;
}

export function darkenLose(el) {
  if (!el || shouldReduceMotion()) {
    if (el) el.style.filter = 'brightness(0.55) saturate(0.6)';
    return Promise.resolve();
  }
  return el.animate(
    [{ filter: 'brightness(1) saturate(1)' }, { filter: 'brightness(0.55) saturate(0.6)' }],
    { duration: scaleDuration(600), easing: 'ease-out', fill: 'forwards' }
  ).finished;
}

export function raiseHighlight(el) {
  if (!el || shouldReduceMotion()) return Promise.resolve();
  el.classList.add('btn--raising');
  return new Promise((resolve) => {
    setTimeout(() => {
      el.classList.remove('btn--raising');
      resolve();
    }, scaleDuration(500));
  });
}

export function countUp(el, from, to, durationMs = 400) {
  if (!el) return;
  if (shouldReduceMotion()) {
    el.textContent = String(to);
    return;
  }
  const start = performance.now();
  function tick(now) {
    const t = Math.min(1, (now - start) / durationMs);
    const eased = 1 - Math.pow(1 - t, 3);
    const val = Math.round(from + (to - from) * eased);
    el.textContent = val.toLocaleString('pt-BR');
    if (t < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}
