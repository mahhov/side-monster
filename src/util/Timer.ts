import {clamp} from './util.js';

export class Timer {
  private readonly min: number;
  private readonly max: number;
  private readonly delta: number;
  value: number;

  constructor(min: number, max: number, delta: number, initial: number) {
    this.min = min;
    this.max = max;
    this.delta = delta;
    this.value = initial;
  }

  update(delta = this.delta) {
    this.value = clamp(this.value + delta, this.min, this.max);
  }
}
