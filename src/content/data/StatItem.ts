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
    this.stats = [this.stats, item.stats]
      .flat()
      .map(stat => {
        let r = randInt(100);
        if (r > 15)
          return stat;
        if (r > 10)
          return undefined;
        if (r > 0) {
          let value = Math.floor(stat.value * r / 10);
          return value ? new Stat(stat.id, value) : undefined;
        }
        return new Stat(stat.id, -stat.value);
      })
      .filter(stat => stat) as Stat[];
  }
}
