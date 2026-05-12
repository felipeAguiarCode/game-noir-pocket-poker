export const DURATION = {
  FAST: 150,
  MEDIUM: 250,
  SLOW: 400,
  DEAL_CARD: 220,
  CHIP_FLY: 550,
  STAGGER: 90,
  AI_THINK: 700,
  BANNER_HOLD: 1400,
  HAND_SETTLE: 900
};

export function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function shouldReduceMotion() {
  if (typeof document === 'undefined') return false;
  if (document.body.classList.contains('reduced-motion')) return true;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return true;
  return false;
}

export function scaleDuration(ms) {
  return shouldReduceMotion() ? 0 : ms;
}
