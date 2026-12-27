export let BEAT = 0.52;
let hard = false;
export function setTempo(beat, tricky) { BEAT = beat; hard = tricky; }
export const TOTAL = 24;
const ORDER = [[0, 0, 0, 0, 0, 0], [0, 0, 1, 1, 1, 1], [1, 1, 1, 2, 2, 2], [1, 2, 2, 2, 2, 2]];
// Set rhythm patterns (D drum, B bell) on the music's beat, getting quicker in three parts.
const PARTS = [
  { at: [0, 2, 4, 6], length: 8, bars: ['DDBB', 'DBDB', 'DDDB', 'BDDB'] },
  { at: [0, 2, 4, 5.5], length: 8, bars: ['DBDD', 'BBDD', 'DDBB', 'DBBD'] },
  { at: [0, 1.5, 3, 4.5], length: 6, bars: ['DDBB', 'DBDB', 'BBDD', 'DDDB'] }
];
export function makeLevel(level = 0) {
  let start = 8;
  const parts = hard ? PARTS.map((p, i) => ({ ...p, at: [[0, 1.5, 3, 4], [0, 1, 2.5, 4], [0, 1, 2, 3.5]][i], length: 6 })) : PARTS;
  return ORDER[level].flatMap((part, n) => {
    const { at, length, bars } = parts[part], bar = bars[n % 4];
    const notes = at.map((beat, i) => ({ time: (start + beat) * BEAT, type: bar[i] === 'D' ? 'drum' : 'bell', result: null }));
    start += length;
    return notes;
  });
}
