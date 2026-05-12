import { el, clear } from '../ui/dom.js';
import { renderIconButton, renderButton } from '../ui/render-button.js';
import { renderHudbox } from '../ui/render-hudbox.js';
import { renderDialog } from '../ui/render-dialog.js';
import { createScreen } from './screen.js';
import { navigate } from '../core/router.js';
import { getNeighborhood } from '../data/neighborhoods.js';
import { tablesForNeighborhood } from '../data/tables.js';
import { rivalsForNeighborhood } from '../data/rivals.js';
import { MISSIONS } from '../data/missions.js';
import { isTableAccessible } from '../systems/unlocks-system.js';

const SUITS_BY_MODE = {
  'texas-holdem': '♠',
  'three-card': '♦',
  caribbean: '♥'
};

export function createNeighborhoodScreen({ store, params }) {
  let unsub = null;
  let root = null;
  const hoodId = params.id;

  function mount(target) {
    root = target;
    render();
    unsub = store.subscribe('', () => render());
  }

  function unmount() {
    if (unsub) unsub();
    root = null;
  }

  function render() {
    if (!root) return;
    clear(root);
    const hood = getNeighborhood(hoodId);
    if (!hood) {
      root.appendChild(el('div', { class: 'screen' }, [`Bairro desconhecido: ${hoodId}`]));
      return;
    }
    const tables = tablesForNeighborhood(hoodId);
    const rivals = rivalsForNeighborhood(hoodId);
    const activeMissionIds = store.state.missions.active.filter((mid) => hood.missions.includes(mid));

    const screen = el('div', { class: 'screen screen-hood screen--fade-in' }, [
      el('div', { class: 'screen-header' }, [
        renderIconButton({ icon: '←', label: 'Voltar', onClick: () => navigate('/menu') }),
        el('div', { class: 'screen-header__title' }, [hood.name]),
        el('div', { style: { width: '44px' } })
      ]),
      el('div', { class: 'screen-hood__banner cornered' }, [
        el('i', { class: 'corner corner--tl' }),
        el('i', { class: 'corner corner--tr' }),
        el('i', { class: 'corner corner--bl' }),
        el('i', { class: 'corner corner--br' }),
        el('div', { class: 'screen-hood__title' }, [hood.name.toUpperCase()]),
        el('div', { class: 'screen-hood__subtitle' }, [hood.tagline])
      ]),
      el('div', { class: 'hud hud--two' }, [
        renderHudbox({ rows: [{ label: 'CHIPS', value: store.state.player.chips, icon: 'chips' }] }),
        renderHudbox({
          rows: [{ label: `Nv ${store.state.player.reputation.level}`, value: store.state.player.reputation.title }],
          variant: 'dark'
        })
      ]),
      buildTablesSection(tables),
      rivals.length > 0 ? buildRivalsSection(rivals) : null,
      activeMissionIds.length > 0 ? buildMissionsSection(activeMissionIds) : null
    ]);
    root.appendChild(screen);
  }

  function buildTablesSection(tables) {
    return el('div', { class: 'stack', style: { '--stack-gap': '8px' } }, [
      el('div', { class: 'screen-hood__section-title' }, ['Mesas disponíveis']),
      ...tables.map((t) => {
        const accessible = isTableAccessible(store.state, t.id);
        const node = el('div', {
          class: 'hood-table-card',
          dataset: { locked: accessible ? 'false' : 'true' }
        }, [
          el('div', {}, [
            el('div', { class: 'hood-table-card__name' }, [
              el('span', { class: 'hood-table-card__suit' }, [SUITS_BY_MODE[t.mode] || '◆']),
              t.name
            ]),
            el('div', { class: 'hood-table-card__meta' }, [
              `${labelMode(t.mode)} · Buy-in ${t.buyIn} · ${t.mode === 'texas-holdem' ? `Blinds ${t.smallBlind}/${t.bigBlind}` : `Ante ${t.ante}`}`
            ]),
            t.rivalId
              ? el('div', { class: 'hood-table-card__rival-tag' }, [`Rival: ${t.rivalId}`])
              : null
          ]),
          renderButton({
            label: accessible ? 'Sentar' : `Nv ${t.minLevel}`,
            variant: accessible ? 'normal' : 'dark',
            disabled: !accessible,
            onClick: accessible ? () => navigate(`/table/${t.id}`) : null
          })
        ]);
        return node;
      })
    ]);
  }

  function buildRivalsSection(rivals) {
    return el('div', { class: 'stack', style: { '--stack-gap': '8px' } }, [
      el('div', { class: 'screen-hood__section-title' }, ['Rivais do bairro']),
      ...rivals.map((r) => renderDialog({ speaker: r.name, text: r.intro, portrait: 'hat' }))
    ]);
  }

  function buildMissionsSection(missionIds) {
    return el('div', { class: 'hood-missions cornered' }, [
      el('i', { class: 'corner corner--tl' }),
      el('i', { class: 'corner corner--tr' }),
      el('i', { class: 'corner corner--bl' }),
      el('i', { class: 'corner corner--br' }),
      el('div', { class: 'hood-missions__title' }, ['Missões']),
      ...missionIds.map((mid) => {
        const m = MISSIONS[mid];
        const progress = store.state.missions.progress[mid] || 0;
        const completed = store.state.missions.completed.includes(mid);
        return el('div', {
          class: 'hood-mission',
          dataset: { completed: completed ? 'true' : 'false' }
        }, [
          el('div', {}, [
            el('div', { class: 'hood-mission__name' }, [m.name]),
            el('div', { class: 'hood-mission__progress' }, [m.description])
          ]),
          el('div', { class: 'hood-mission__progress', style: { textAlign: 'right', alignSelf: 'center' } }, [
            completed ? '✓' : `${progress}/${m.target}`
          ])
        ]);
      })
    ]);
  }

  function labelMode(mode) {
    if (mode === 'texas-holdem') return 'Texas Hold\'em';
    if (mode === 'three-card') return 'Three Card';
    if (mode === 'caribbean') return 'Caribbean';
    return mode;
  }

  return createScreen({ mount, unmount });
}
