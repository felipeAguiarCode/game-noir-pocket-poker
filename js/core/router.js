import { bus, EVENTS } from './events.js';

const routes = [];
let appRoot = null;
let currentScreen = null;
let currentRouteName = null;

function compile(pattern) {
  const keys = [];
  const re = new RegExp(
    '^' +
      pattern
        .replace(/\//g, '\\/')
        .replace(/:([A-Za-z][A-Za-z0-9_]*)/g, (m, k) => {
          keys.push(k);
          return '([^/]+)';
        }) +
      '$'
  );
  return { re, keys };
}

export function defineRoute(pattern, screenFactory) {
  routes.push({ pattern, factory: screenFactory, ...compile(pattern) });
}

export function startRouter({ root, fallback = '/menu' }) {
  appRoot = root;
  window.addEventListener('hashchange', handleHash);
  if (!window.location.hash) {
    window.location.hash = `#${fallback}`;
  } else {
    handleHash();
  }
}

function handleHash() {
  const hash = window.location.hash.startsWith('#') ? window.location.hash.substring(1) : window.location.hash;
  const path = hash || '/menu';
  for (const r of routes) {
    const m = r.re.exec(path);
    if (m) {
      const params = {};
      r.keys.forEach((k, i) => (params[k] = decodeURIComponent(m[i + 1])));
      mountRoute(r, params, path);
      return;
    }
  }
  console.warn('[router] no route for', path);
}

function mountRoute(route, params, path) {
  if (currentScreen?.unmount) currentScreen.unmount();
  if (appRoot) appRoot.innerHTML = '';
  const factory = route.factory;
  currentScreen = factory({ params, path });
  currentRouteName = route.pattern;
  if (currentScreen?.mount) currentScreen.mount(appRoot, params);
  bus.emit(EVENTS.ROUTE_CHANGED, { path, params, pattern: route.pattern });
}

export function navigate(path) {
  if (!path.startsWith('/')) path = `/${path}`;
  window.location.hash = `#${path}`;
}

export function back() {
  window.history.back();
}

export function currentRoute() {
  return { pattern: currentRouteName };
}
