import {clamp} from './util.js';

export class Tick {
  readonly min: number;
  readonly max: number;
  readonly delta: number;
  value: number;

  constructor(min: number, max: number, delta: number, initial: number) {
    this.min = min;
    this.max = max;
    this.delta = delta;
    this.value = initial;
  }

  get ratio(): number {
    return this.value / this.max;
  }

  static countdown(amount: number) {
    return new Tick(0, amount, -1, amount);
  }

  update(delta = this.delta) {
    this.value = clamp(this.value + delta, this.min, this.max);
  }
}
