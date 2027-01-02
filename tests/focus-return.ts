import { restore } from '../focus-return';

const grid = new Map([['a', ['x','y']], ['b', ['y']], ['c', []]]);
function verify(resolve: typeof restore) {
  const cases: [Parameters<typeof restore>[1], string, string, number][] = [
    [null, 'a', 'x', 0],
    [{ row: 'b', item: 'y', column: 4 }, 'b', 'y', 0],
    [{ row: 'b', item: 'x', column: 0 }, 'a', 'x', 0],
    [{ row: 'c', item: 'y', column: 0 }, 'a', 'y', 1],
    [{ row: 'a', item: 'z', column: 8 }, 'a', 'y', 1],
    [{ row: 'a', item: 'z', column: -1 }, 'a', 'x', 0],
    [{ row: 'c', item: 'z', column: 1 }, 'a', 'x', 0],
  ];
  return cases.every(([saved, row, item, column]) => {
    const found = resolve(grid, saved);
    return found?.row === row && found.item === item && found.column === column;
  });
}
if (!verify(restore)) throw Error('selection');
if (verify((layout) => restore(layout, null))) throw Error('ignored selection drift');
if (restore(new Map([['a', []]]), null) !== null) throw Error('empty');
