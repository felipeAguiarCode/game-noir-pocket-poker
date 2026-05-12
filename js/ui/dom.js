export function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  for (const key in attrs) {
    if (key === 'class' || key === 'className') {
      node.className = attrs[key];
    } else if (key === 'style' && typeof attrs[key] === 'object') {
      Object.assign(node.style, attrs[key]);
    } else if (key === 'dataset' && typeof attrs[key] === 'object') {
      for (const dk in attrs[key]) node.dataset[dk] = attrs[key][dk];
    } else if (key.startsWith('on') && typeof attrs[key] === 'function') {
      node.addEventListener(key.substring(2).toLowerCase(), attrs[key]);
    } else if (key === 'html') {
      node.innerHTML = attrs[key];
    } else if (key === 'text') {
      node.textContent = attrs[key];
    } else if (attrs[key] === false || attrs[key] == null) {
      // skip
    } else if (attrs[key] === true) {
      node.setAttribute(key, '');
    } else {
      node.setAttribute(key, attrs[key]);
    }
  }
  const list = Array.isArray(children) ? children : [children];
  for (const child of list) {
    if (child == null || child === false) continue;
    if (typeof child === 'string' || typeof child === 'number') {
      node.appendChild(document.createTextNode(String(child)));
    } else if (child instanceof Node) {
      node.appendChild(child);
    }
  }
  return node;
}

export function clear(node) {
  while (node.firstChild) node.removeChild(node.firstChild);
  return node;
}

export function replace(node, newContent) {
  clear(node);
  if (Array.isArray(newContent)) {
    for (const c of newContent) if (c) node.appendChild(c);
  } else if (newContent) {
    node.appendChild(newContent);
  }
}

export function on(target, event, handler, options) {
  target.addEventListener(event, handler, options);
  return () => target.removeEventListener(event, handler, options);
}

export function delegate(root, selector, event, handler) {
  return on(root, event, (e) => {
    const match = e.target.closest(selector);
    if (match && root.contains(match)) handler(e, match);
  });
}

export function frag(...children) {
  const f = document.createDocumentFragment();
  for (const c of children) {
    if (c == null || c === false) continue;
    if (typeof c === 'string' || typeof c === 'number') {
      f.appendChild(document.createTextNode(String(c)));
    } else if (c instanceof Node) {
      f.appendChild(c);
    }
  }
  return f;
}
