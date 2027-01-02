import { resumePoint } from '../resume-point';

function check(ok: boolean) { if (!ok) throw Error('contract'); }
function boundary(pick: (at: number) => number | null) {
  return pick(3) === null && pick(4) === 4 && pick(17) === 17 && pick(18) === null;
}
check(boundary(at => resumePoint(at, 20, 4, 3)));
// Drift: reject the exact remaining-time boundary.
check(!boundary(at => at >= 4 && at < 17 ? at : null));

check(resumePoint(5, null, 4, 9) === 5);
check(resumePoint(0, 0, 0, 0) === 0);
check(resumePoint(8, 7, 0, 0) === null);
for (const bad of [NaN, Infinity, -1, 1.5, Number.MAX_SAFE_INTEGER + 1]) {
  check(resumePoint(bad, null, 0, 0) === null);
  check(resumePoint(5, bad, 1, 0) === null);
  check(resumePoint(5, 9, bad, 0) === null);
  check(resumePoint(5, 9, 1, bad) === null);
}
