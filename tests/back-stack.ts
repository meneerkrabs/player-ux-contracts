import * as navigation from '../back-stack';

function check(ok: boolean): void {
  if (!ok) throw new Error('navigation contract');
}

const stack = navigation.createBackOwnerStack();
check(!stack.dispatch());
const calls: number[] = [];
const outer = () => { calls.push(1); return true; };
const release = stack.register(outer);
const inner = stack.register(() => { calls.push(2); return true; });
const duplicate = stack.register(outer);
duplicate();
duplicate();
stack.register(() => { throw new Error('unavailable'); });
stack.register(() => { calls.push(3); return false; });
check(stack.dispatch() && calls.join() === '3,2');
inner();
check(stack.dispatch() && calls.join() === '3,2,3,1');
release();
check(!stack.dispatch());

// A renamed export must fail the same runtime check as a missing one.
function matches(module: object): boolean {
  return typeof Reflect.get(module, 'createBackOwnerStack') === 'function';
}
check(matches(navigation));
check(!matches({ createStack: navigation.createBackOwnerStack }));
