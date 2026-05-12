export function mulberry32(seed) {
  let s = seed >>> 0;
  return function rng() {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function randomSeed() {
  return (Math.random() * 0xffffffff) >>> 0;
}

export function createRng(seed = randomSeed()) {
  const fn = mulberry32(seed);
  fn.seed = seed;
  fn.int = (max) => Math.floor(fn() * max);
  fn.range = (min, max) => min + Math.floor(fn() * (max - min));
  fn.pick = (arr) => arr[fn.int(arr.length)];
  return fn;
}
