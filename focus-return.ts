export interface Cursor {
  readonly row: string;
  readonly item: string;
  readonly column: number;
}

/** Select a new cursor without changing focus or mutating the layout. */
export function restore(
  layout: ReadonlyMap<string, readonly string[]>,
  saved: Cursor | null,
): Cursor | null {
  let first: Cursor | null = null;
  let moved: Cursor | null = null;
  let nearby: Cursor | null = null;
  for (const [row, items] of layout) {
    if (!items.length) continue;
    first ??= { row, item: items[0], column: 0 };
    if (!saved) break;
    const index = items.indexOf(saved.item);
    if (index >= 0) {
      const match = { row, item: saved.item, column: index };
      if (row === saved.row) return match;
      moved ??= match;
    } else if (row === saved.row) {
      const offset = Number.isFinite(saved.column) ? Math.trunc(saved.column) : 0;
      const column = Math.max(0, Math.min(offset, items.length - 1));
      nearby = { row, item: items[column], column };
    }
  }
  return moved ?? nearby ?? first;
}
