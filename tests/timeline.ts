import { markerAt } from '../timeline';

const rows = [{ start: 5, end: 15 }, { start: 2, end: 9 }];
if (markerAt(rows, 5, 20)?.end !== 9) throw Error('priority');

if (rows[0].start !== 5 || markerAt(rows, 9, 20)?.end !== 15) throw Error('order');
if (markerAt([{start: 2, end: 10}, ...rows], 3, 20)?.end !== 9) throw Error('tie');
for (const end of [5, 20, 21, 8.5, NaN]) {
  if (markerAt([{start: 5, end}], 5, 20) !== null) throw Error('invalid end');
}
for (const at of [15, 2.2, Infinity]) {
  if (markerAt(rows, at, 20) !== null) throw Error('invalid position');
}
const tail = [{ start: 5, end: null }];
if (markerAt(tail, 19, 1020)?.end !== 20 || markerAt(tail, 20, 1020) !== null)
  throw Error('tail margin');

// Negative fixture: an inclusive upper bound must fail the same probe.
function boundary(select: typeof markerAt) { return select(rows, 15, 20) === null; }
if (!boundary(markerAt) || boundary(() => rows[0])) throw Error('boundary drift');
