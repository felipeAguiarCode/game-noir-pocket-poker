import { SAVE_KEY, SAVE_BACKUP_KEY, SCHEMA_VERSION, DEBOUNCE_MS } from './config.js';

const migrations = {};

export function registerMigration(fromVersion, fn) {
  migrations[fromVersion] = fn;
}

export function save(state) {
  try {
    const payload = JSON.stringify({ ...state, schemaVersion: SCHEMA_VERSION });
    localStorage.setItem(SAVE_KEY, payload);
    return true;
  } catch (err) {
    console.warn('[persistence] save failed', err);
    return false;
  }
}

export function load() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw);
    return migrate(data);
  } catch (err) {
    console.warn('[persistence] load failed, ignoring corrupted save', err);
    backupCorrupted();
    return null;
  }
}

function migrate(data) {
  let v = data.schemaVersion || 0;
  let current = data;
  while (v < SCHEMA_VERSION) {
    const fn = migrations[v];
    if (!fn) {
      console.warn(`[persistence] no migration for v${v}, discarding save`);
      backupCorrupted();
      return null;
    }
    current = fn(current);
    v += 1;
  }
  current.schemaVersion = SCHEMA_VERSION;
  return current;
}

function backupCorrupted() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) localStorage.setItem(SAVE_BACKUP_KEY, raw);
  } catch {}
}

export function clear() {
  try {
    backupCorrupted();
    localStorage.removeItem(SAVE_KEY);
    return true;
  } catch (err) {
    return false;
  }
}

export function debounce(fn, ms = DEBOUNCE_MS) {
  let timer = null;
  let pending = false;
  const wrapped = (...args) => {
    pending = true;
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => {
      pending = false;
      timer = null;
      fn(...args);
    }, ms);
  };
  wrapped.flush = (...args) => {
    if (timer) clearTimeout(timer);
    if (pending) {
      pending = false;
      timer = null;
      fn(...args);
    }
  };
  return wrapped;
}

export function attachAutoSave(store) {
  const debounced = debounce(() => save(store.snapshot()), DEBOUNCE_MS);
  const unsubscribe = store.subscribe('', debounced);
  const onVisibility = () => {
    if (document.visibilityState === 'hidden') debounced.flush();
  };
  document.addEventListener('visibilitychange', onVisibility);
  window.addEventListener('pagehide', () => debounced.flush());
  return () => {
    unsubscribe();
    document.removeEventListener('visibilitychange', onVisibility);
  };
}
