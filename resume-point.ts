/** Return the saved tick or null to start over. Both limits are inclusive. */
export function resumePoint(
  at: number, total: number | null, minimum: number, remaining: number,
): number | null {
  const valid = (n: number) => Number.isSafeInteger(n) && n >= 0;
  if (![at, minimum, remaining].every(valid)) return null;
  if (total !== null && !valid(total)) return null;
  if (at < minimum) return null;
  return total === null || total - at >= remaining ? at : null;
}
