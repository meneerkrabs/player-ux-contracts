export type Segment = Readonly<{ start: number; end: number | null }>;

/** Milliseconds. A null end explicitly requests a tail with a one-second margin. */
export function markerAt(rows: readonly Segment[], at: number, duration: number) {
  if (!Number.isSafeInteger(at) || !Number.isSafeInteger(duration)) return null;
  let best: { start: number; end: number } | null = null;
  for (const row of rows) {
    const { start } = row;
    const end = row.end === null ? duration - 1000 : row.end;
    if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end)) continue;
    if (start < 0 || at < start || at >= end || end >= duration) continue;
    if (!best || start < best.start || (start === best.start && end < best.end)) {
      best = { start, end };
    }
  }
  return best;
}
