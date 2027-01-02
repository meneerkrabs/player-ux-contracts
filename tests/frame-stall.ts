import { FrameStall } from '../frame-stall';

function check(ok: boolean) { if (!ok) throw Error('contract'); }
const detector = new FrameStall(8, 4);
check(!detector.sample(1, 5, 2));
check(!detector.sample(8, 5, 5));
check(!detector.sample(9, 5, 5));
check(detector.sample(10, 5, 6));
check(!detector.sample(20, 5, 16));

for (const bad of [-1, NaN, Infinity, 0.5, Number.MAX_SAFE_INTEGER + 1]) {
  const d = new FrameStall(4, 1);
  d.sample(0, 0, 0);
  check(!d.sample(2, bad, 2));
  check(!d.sample(4, 0, 4));
  for (const pair of [[bad, 1], [1, bad], [0, 1], [1, 0]]) {
    let rejected = false;
    try { new FrameStall(pair[0], pair[1]); } catch (e) { rejected = e instanceof RangeError; }
    check(rejected);
  }
}

// Counter changes and backward jumps establish new baselines.
for (const [time, frames, position] of [[8, 2, 8], [4, 1, 8], [8, 1, 4]]) {
  const d = new FrameStall(6, 3);
  d.sample(5, 1, 5);
  d.sample(7, 1, 7);
  check(!d.sample(time, frames, position));
  check(!d.sample(time + 5, frames, position + 5));
  check(d.sample(time + 6, frames, position + 6));
}

function boundary(sample: FrameStall['sample']) {
  return !sample(0, 0, 0) && !sample(5, 0, 1) && sample(6, 0, 2);
}
const exact = new FrameStall(5, 2);
check(boundary(exact.sample.bind(exact)));
check(!boundary(time => time >= 5)); // drift: clock alone triggers a stall
