import { previewIndex } from '../seek-preview';

const frames = [{ start: 2, end: 12, sample: 8 }];
if (previewIndex(frames, 2, 12) !== 0) throw Error('inclusive start');

if (previewIndex(frames, 12, 15) !== -1 || previewIndex(frames, 3, 11) !== -1)
  throw Error('outside');
if (previewIndex(frames, 8, 12, 8) !== 0) throw Error('clock equality');
for (const clock of [null, 7, NaN, 7.5]) {
  if (previewIndex(frames, 3, 12, clock) !== -1) throw Error('future sample');
}
if (previewIndex(frames, 10, 12, 9) !== -1) throw Error('future cursor');
if (previewIndex([{...frames[0], sample: 12}], 3, 12) !== -1) throw Error('bad sample');
if (previewIndex([...frames, ...frames], 4, 12) !== 0) throw Error('first match');
function guarded(select: typeof previewIndex) { return select(frames, 4, 12, null) === -1; }
if (!guarded(previewIndex) || guarded(() => 0)) throw Error('unguarded drift');
