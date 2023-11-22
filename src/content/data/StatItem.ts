import {randInt} from '../../engine/util/util.js';
import {Stat} from './Stat.js';

export class StatItem {
  readonly name: string;
  stats: Stat[];

  constructor(name: string, stats: Stat[]) {
    this.name = name;
    this.stats = stats;
  }

  get lines(): string[] {
    return [this.name, ...this.stats.map(stat => stat.string)];
  }

  merge(item: StatItem) {
    this.stats = Stat.add(this.stats, item.stats)
      .map(stat => {
        let r = randInt(100);
        if (r < 10)
          stat.value = Math.floor(stat.value * r / 10);
        else if (stat.value < 15)
          stat.value = 0;
        else if (stat.value < 16)
          stat.value *= -1;
        return stat;
      })
      .filter(stat => stat.value);
  }
}
