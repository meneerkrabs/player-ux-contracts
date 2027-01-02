/** One detector per continuous playback attempt. All times are milliseconds. */
export class FrameStall {
  private anchor?: { time: number; frames: number; position: number };
  private lastTime = 0;
  private lastPosition = 0;
  private fired = false;

  constructor(private readonly windowMs: number, private readonly advanceMs: number) {
    if (![windowMs, advanceMs].every(n => Number.isSafeInteger(n) && n > 0)) {
      throw new RangeError('positive integer thresholds required');
    }
  }

  sample(time: number, frames: number, position: number): boolean {
    if (this.fired) return false;
    if (![time, frames, position].every(n => Number.isSafeInteger(n) && n >= 0)) {
      this.anchor = undefined;
      return false;
    }
    const rewound = time < this.lastTime || position < this.lastPosition;
    this.lastTime = time;
    this.lastPosition = position;
    const start = this.anchor;
    if (rewound || !start || frames !== start.frames) {
      this.anchor = { time, frames, position };
      return false;
    }
    this.fired = time - start.time >= this.windowMs && position - start.position >= this.advanceMs;
    return this.fired;
  }
}
