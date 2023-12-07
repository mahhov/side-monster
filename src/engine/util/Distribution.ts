import {randFade, round} from './util.js';

export class Distribution {
  private readonly min: number;
  private readonly max: number;
  private readonly integer: boolean;

  constructor(min: number, max: number, integer: boolean) {
    this.min = min;
    this.max = max;
    this.integer = integer;
  }

  run(): number {
    let r = randFade(this.min, this.max);
    return this.integer ? round(r) : r;
  }
}
