import {randInt} from '../../engine/util/util.js';
import {StatSet} from './StatSet.js';

export class StatItem {
  readonly name: string;
  statSet: StatSet;

  constructor(name: string, statSet: StatSet) {
    this.name = name;
    this.statSet = statSet;
  }

  get lines(): string[] {
    return [this.name, ...this.statSet.lines];
  }

  merge(item: StatItem) {
    this.statSet = StatSet.merge(this.statSet, item.statSet);
    this.statSet.statTuples.forEach(([statId, value]) => {
      let r = randInt(100);
      if (r < 10)
        this.statSet.set(statId, Math.floor(value * r / 10));
      else if (r < 15)
        this.statSet.set(statId, 0);
      else if (r < 16)
        this.statSet.set(statId, -value);
    });
  }
}
