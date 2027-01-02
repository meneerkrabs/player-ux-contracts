import { RetryWindow } from '../retry-window';

function check(ok: boolean) { if (!ok) throw Error('contract'); }

function accepts(take: (tick: number) => boolean) {
  return take(2) && take(3) && !take(7) && take(8) && !take(8);
}
const windowed = new RetryWindow(2, 5);
check(accepts(t => windowed.take(t)));
// Drift: expire attempts at the exact boundary instead of after it.
const drift: number[] = [];
check(!accepts(t => {
  if (drift.filter(at => t - at < 5).length >= 2) return false;
  drift.push(t);
  return true;
}));

function rejects(fn: () => unknown) {
  try { fn(); } catch (e) { check(e instanceof RangeError); return; }
  throw Error('accepted invalid input');
}
for (const bad of [-1, NaN, Infinity, 1.5, Number.MAX_SAFE_INTEGER + 1]) {
  rejects(() => new RetryWindow(bad, 1));
  rejects(() => new RetryWindow(1, bad));
  rejects(() => windowed.take(bad));
}
rejects(() => windowed.take(7));
check(!windowed.take(8));
check(!new RetryWindow(0, 0).take(0));
const immediate = new RetryWindow(1, 0);
check(immediate.take(1) && !immediate.take(1) && immediate.take(2));
windowed.reset();
check(accepts(t => windowed.take(t)));
