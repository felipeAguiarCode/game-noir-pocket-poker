export const TUTORIAL_STEPS = {
  'first-launch': {
    id: 'first-launch',
    title: 'Bem-vindo ao Beco',
    body: 'Você é novato. Comece numa mesa barata, ganhe fichas, suba na hierarquia. Toque em "Continuar" para entrar no Beco do Trevo.',
    placement: 'center'
  },
  'first-hood': {
    id: 'first-hood',
    title: 'O Bairro',
    body: 'Cada bairro tem mesas com buy-ins diferentes. Comece pelo Fundo do Bar — risco baixo, fichas pequenas.',
    placement: 'top'
  },
  'first-table': {
    id: 'first-table',
    title: 'Sua vez',
    body: 'Fold abandona a mão. Call paga para continuar. Raise aumenta a aposta. Suas cartas estão no rodapé.',
    placement: 'bottom'
  },
  'first-fold': {
    id: 'first-fold',
    title: 'Fold é estratégia',
    body: 'Desistir de mãos ruins economiza fichas. Não é fraqueza — é cabeça fria.',
    placement: 'center'
  },
  'first-win': {
    id: 'first-win',
    title: 'Primeira vitória',
    body: 'Cada vitória dá fichas e reputação. Suba de nível para liberar mesas, rivais e bairros.',
    placement: 'center'
  }
};

export function getTutorialStep(id) {
  return TUTORIAL_STEPS[id] || null;
}
