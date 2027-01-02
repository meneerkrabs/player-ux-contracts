// SPDX-License-Identifier: MIT
export class RetryWindow {
  private last = 0;

  constructor(private readonly limit: number, private readonly span: number) {
    if (![limit, span].every(n => Number.isSafeInteger(n) && n >= 0)) {
      throw new RangeError('expected nonnegative integers');
    }
  }

  reset(): void {
    this.slots.length = 0;
    this.oldest = this.last = 0;
  }

  private readonly slots: number[] = [];
  private oldest = 0;

  take(tick: number): boolean {
    if (!Number.isSafeInteger(tick) || tick < this.last) {
      throw new RangeError('invalid or decreasing tick');
    }
    this.last = tick;
    if (!this.limit) return false;
    if (this.slots.length < this.limit) {
      this.slots.push(tick);
      return true;
    }
    if (tick - this.slots[this.oldest] <= this.span) return false;
    this.slots[this.oldest] = tick;
    this.oldest = (this.oldest + 1) % this.limit;
    return true;
  }
}
