/** One Enter is one intentional read. Repeated codes are deliberately never deduplicated. */
export class BarcodeReadQueue {
  private readonly waiting: string[] = [];
  private running = false;
  private closed = false;
  private readonly idleWaiters: (() => void)[] = [];
  constructor(
    private readonly process: (code: string) => Promise<void>,
    private readonly pending: (count: number) => void,
    private readonly failed: (code: string) => void,
    private readonly capacity = 100,
  ) {}
  enqueue(code: string): boolean {
    if (this.closed || this.waiting.length + Number(this.running) >= this.capacity) return false;
    this.waiting.push(code);
    this.pending(this.waiting.length + Number(this.running));
    if (!this.running) void this.drain();
    return true;
  }
  whenIdle(): Promise<void> {
    if (!this.running && !this.waiting.length) return Promise.resolve();
    return new Promise((resolve) => this.idleWaiters.push(resolve));
  }
  close() {
    this.closed = true;
    this.waiting.length = 0;
  }
  private async drain() {
    this.running = true;
    try {
      while (!this.closed && this.waiting.length) {
        const code = this.waiting.shift()!;
        try {
          await this.process(code);
        } catch {
          if (!this.closed) this.failed(code);
        }
        if (!this.closed) this.pending(this.waiting.length);
      }
    } finally {
      this.running = false;
      for (const resolve of this.idleWaiters.splice(0)) resolve();
    }
  }
}
