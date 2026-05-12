import { el } from './dom.js';
import { getCharacter } from '../data/sprites.js';

export function renderDialog({ speaker, text, portrait = 'hat', character = null, narrator = false, typewriter = false } = {}) {
  const classes = ['dialog'];
  if (narrator) classes.push('dialog--narrator');

  const info = character ? getCharacter(character) : null;
  const resolvedStyle = info?.hatStyle || portrait;

  const faceClass = ['dialog__face'];
  if (resolvedStyle === 'hat') faceClass.push('dialog__face--hat');
  else if (resolvedStyle === 'bald') faceClass.push('dialog__face--bald');
  if (info) faceClass.push('dialog__face--asset');

  const face = narrator ? null : el('div', { class: faceClass.join(' ') });
  if (face && info) attachFaceAsset(face, info);

  const node = el('div', { class: classes.join(' ') }, [
    face,
    el('div', { class: 'dialog__body' }, [
      speaker ? el('span', { class: 'dialog__speaker' }, [speaker]) : null,
      el('span', { class: 'dialog__text' }, [typewriter ? '' : text])
    ]),
    narrator ? null : el('div', { class: 'dialog__caret' })
  ]);

  if (typewriter) {
    const textEl = node.querySelector('.dialog__text');
    runTypewriter(textEl, text);
  }

  return node;
}

function attachFaceAsset(container, info) {
  const emojiNode = el('span', { class: 'dialog__face-emoji', 'aria-hidden': 'true' }, [info.emoji || '👤']);
  if (info.sprite) {
    const img = document.createElement('img');
    img.className = 'dialog__face-sprite';
    img.alt = '';
    img.src = info.sprite;
    img.addEventListener('error', () => {
      if (img.parentNode) img.parentNode.replaceChild(emojiNode, img);
    }, { once: true });
    container.appendChild(img);
  } else {
    container.appendChild(emojiNode);
  }
}

function runTypewriter(target, text, speed = 30) {
  let i = 0;
  function tick() {
    if (!target.isConnected) return;
    target.textContent = text.substring(0, i);
    if (i < text.length) {
      i++;
      setTimeout(tick, speed);
    }
  }
  tick();
}
