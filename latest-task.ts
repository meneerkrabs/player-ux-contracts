/** A single lane for asynchronous work. Closing the lane is permanent. */
export class LatestTask {
  private slot: { busy: boolean } | null = { busy: false };

  get busy(): boolean {
    return this.slot?.busy ?? false;
  }

  observe(): () => boolean {
    const snapshot = this.slot;
    return () => snapshot !== null && snapshot === this.slot;
  }

  start() {
    const work = { busy: true };
    if (this.slot !== null) this.slot = work;
    return {
      current: this.observe(),
      // Each callback can only mutate its own slot.
      finish: () => { work.busy = false; },
    };
  }

  cancel(): void {
    if (this.slot !== null) this.slot = { busy: false };
  }

  close(): void {
    this.slot = null;
  }
}
