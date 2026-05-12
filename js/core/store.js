import { createEventBus } from './events.js';

function deepClone(value) {
  if (value == null || typeof value !== 'object') return value;
  if (Array.isArray(value)) return value.map(deepClone);
  const out = {};
  for (const k in value) out[k] = deepClone(value[k]);
  return out;
}

export function createStore(initialState) {
  const eventBus = createEventBus();
  const subscribers = new Set();
  let state = wrap(deepClone(initialState), '', notify);

  function notify(path) {
    eventBus.emit('change', path);
    eventBus.emit(`change:${path}`, path);
    for (const sub of [...subscribers]) {
      try {
        if (!sub.path || path.startsWith(sub.path)) sub.cb(path);
      } catch (err) {
        console.error('[store] subscriber threw', err);
      }
    }
  }

  function wrap(target, basePath, onChange) {
    if (target == null || typeof target !== 'object') return target;
    if (Array.isArray(target)) {
      const proxied = target.map((v, i) => wrap(v, `${basePath}[${i}]`, onChange));
      return new Proxy(proxied, {
        set(obj, prop, value) {
          obj[prop] = wrap(value, `${basePath}[${prop}]`, onChange);
          onChange(basePath || prop);
          return true;
        },
        deleteProperty(obj, prop) {
          delete obj[prop];
          onChange(basePath || prop);
          return true;
        }
      });
    }
    const wrapped = {};
    for (const k in target) {
      wrapped[k] = wrap(target[k], basePath ? `${basePath}.${k}` : k, onChange);
    }
    return new Proxy(wrapped, {
      set(obj, prop, value) {
        const newPath = basePath ? `${basePath}.${prop}` : String(prop);
        obj[prop] = wrap(value, newPath, onChange);
        onChange(newPath);
        return true;
      },
      deleteProperty(obj, prop) {
        const newPath = basePath ? `${basePath}.${prop}` : String(prop);
        delete obj[prop];
        onChange(newPath);
        return true;
      }
    });
  }

  function subscribe(pathOrCb, maybeCb) {
    const sub = typeof pathOrCb === 'function'
      ? { path: '', cb: pathOrCb }
      : { path: pathOrCb, cb: maybeCb };
    subscribers.add(sub);
    return () => subscribers.delete(sub);
  }

  function dispatch(actionFn) {
    return actionFn(state);
  }

  function snapshot() {
    return deepClone(unwrap(state));
  }

  function unwrap(node) {
    if (node == null || typeof node !== 'object') return node;
    if (Array.isArray(node)) return node.map(unwrap);
    const out = {};
    for (const k in node) out[k] = unwrap(node[k]);
    return out;
  }

  function replace(newState) {
    state = wrap(deepClone(newState), '', notify);
    notify('*');
  }

  return {
    get state() { return state; },
    subscribe,
    dispatch,
    snapshot,
    replace,
    on: eventBus.on,
    off: eventBus.off,
    emit: eventBus.emit
  };
}
