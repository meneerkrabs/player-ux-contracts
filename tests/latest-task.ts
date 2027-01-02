import { LatestTask } from '../latest-task';

function check(value: boolean) { if (!value) throw Error('contract'); }

function overlap(begin: () => () => void, busy: () => boolean) {
  const first = begin();
  const last = begin();
  first();
  if (!busy()) return false;
  last();
  return !busy();
}
const lane = new LatestTask();
check(overlap(() => lane.start().finish, () => lane.busy));
// Drift: allow an old callback to clear the newer task.
let active = false;
check(!overlap(() => { active = true; return () => { active = false; }; }, () => active));

const before = lane.observe();
const task = lane.start();
const during = lane.observe();
check(!before() && task.current() && during() && lane.busy);
task.finish();
task.finish();
check(!lane.busy && during() && task.current());
lane.cancel();
check(!during() && !task.current() && lane.observe()());
const next = lane.start();
check(next.current() && lane.busy);
lane.close();
lane.cancel();
next.finish();
check(!next.current() && !lane.observe()() && !lane.start().current() && !lane.busy);
