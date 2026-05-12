import { el } from './dom.js';
import { getCharacter } from '../data/sprites.js';

export function renderPortrait({ character = null, style = null, size = 'md', cigar = false } = {}) {
  const info = character ? getCharacter(character) : null;
  const resolvedStyle = style || info?.hatStyle || 'hat';

  const classes = ['portrait'];
  if (size === 'lg') classes.push('portrait--lg');
  else if (size === 'xl') classes.push('portrait--xl');
  else if (size === 'sm') classes.push('portrait--sm');
  if (resolvedStyle === 'hat') classes.push('portrait--hat');
  else if (resolvedStyle === 'bald') classes.push('portrait--bald');
  if (cigar) classes.push('portrait--cigar');
  if (info) classes.push('portrait--asset');

  const node = el('div', { class: classes.join(' '), 'aria-hidden': 'true' });
  if (info) attachAssetLayers(node, info);
  return node;
}

export function renderPortraitFrame({ name, portrait = {}, badge = null } = {}) {
  return el('div', { class: 'portrait-frame' }, [
    renderPortrait(portrait),
    name ? el('span', { class: 'portrait-frame__name' }, [name]) : null,
    badge
  ]);
}

export function renderPtag({
  name,
  chips,
  portrait = { style: 'hat' },
  active = false,
  folded = false,
  status = null,
  dealer = false,
  cards = null,
  betAmount = 0,
  variant = 'dark'
} = {}) {
  const classes = ['ptag'];
  if (active) classes.push('ptag--active');
  if (folded) classes.push('ptag--folded');
  if (status === 'winner') classes.push('ptag--winner');
  else if (status === 'loser') classes.push('ptag--loser');

  const info = portrait.character ? getCharacter(portrait.character) : null;
  const resolvedStyle = portrait.style || info?.hatStyle || 'hat';

  const avatarClasses = ['ptag__avatar'];
  if (resolvedStyle === 'hat') avatarClasses.push('ptag__avatar--hat');
  else if (resolvedStyle === 'bald') avatarClasses.push('ptag__avatar--bald');
  if (info) avatarClasses.push('ptag__avatar--asset');

  const plateClasses = ['ptag__plate'];
  if (variant === 'light') plateClasses.push('ptag__plate--light');

  const avatar = el('div', { class: avatarClasses.join(' ') }, [
    cards
      ? el('div', { class: 'ptag__cards-mini', style: { top: '-26px', left: '50%', transform: 'translateX(-50%)' } }, cards)
      : null
  ]);
  if (info) attachAssetLayers(avatar, info);

  return el('div', { class: classes.join(' ') }, [
    avatar,
    el('div', { class: plateClasses.join(' ') }, [
      el('span', { class: 'ptag__plate-name' }, [name]),
      el('span', { class: 'ptag__plate-chips' }, [String(chips ?? 0)])
    ]),
    dealer ? el('span', { class: 'ptag__dealer-pip' }, ['D']) : null
  ]);
}

function attachAssetLayers(container, info) {
  const emojiNode = el('span', { class: 'portrait__emoji', 'aria-hidden': 'true' }, [info.emoji || '👤']);
  if (info.sprite) {
    const img = document.createElement('img');
    img.className = 'portrait__sprite';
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
