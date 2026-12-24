/**
 * A spring that lands without bouncing. It can be sent somewhere else at any moment and carries on from where it is,
 * at the speed it has: that is what makes a move safe to interrupt.
 */
export class Spring {
  value: number;
  goal: number;
  velocity = 0; // per ms
  /** About how long an arrival takes, in ms. */
  response: number;

  constructor(value: number, response = 500) {
    this.value = value;
    this.goal = value;
    this.response = response;
  }

  /** Moves on by `ms`, exactly, however long that is. */
  step(ms: number) {
    const w = (Math.PI * 2) / this.response;
    const from = this.value - this.goal;
    const b = this.velocity + w * from;
    const fade = Math.exp(-w * ms);
    this.value = this.goal + (from + b * ms) * fade;
    this.velocity = (b - w * (from + b * ms)) * fade;
  }

  /** Whether it is within `near` of its goal and as good as still. */
  done(near: number) {
    return Math.abs(this.value - this.goal) < near && Math.abs(this.velocity) * 16 < near;
  }
}
