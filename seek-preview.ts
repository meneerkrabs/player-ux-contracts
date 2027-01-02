export type Cue = Readonly<{ start: number; end: number; sample: number }>;

/** Milliseconds. Omit clock for unrestricted previews; null means guarded but unknown. */
export function previewIndex(
  cues: readonly Cue[], at: number, duration: number, clock?: number | null,
): number {
  if (!Number.isSafeInteger(at) || !Number.isSafeInteger(duration)) return -1;
  const index = cues.findIndex(c => c.start <= at && at < c.end);
  if (index < 0) return -1;
  const { start, end, sample } = cues[index];
  if (![start, end, sample].every(Number.isSafeInteger)) return -1;
  if (start < 0 || end > duration || sample < start || sample >= end) return -1;
  if (clock === undefined) return index;
  return clock !== null && Number.isSafeInteger(clock) && clock >= Math.max(at, sample)
    ? index : -1;
}
