const PT = {
  0: 'Carta Alta',
  1: 'Um Par',
  2: 'Dois Pares',
  3: 'Trinca',
  4: 'Sequência',
  5: 'Flush',
  6: 'Full House',
  7: 'Quadra',
  8: 'Straight Flush'
};

export function handNamePt(category) {
  return PT[category] ?? 'Mão';
}
