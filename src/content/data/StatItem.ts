import {Stat} from './Stat.js';

export class StatItem {
  readonly name: string;
  readonly stats: Stat[];

  constructor(name: string, stats: Stat[]) {
    this.name = name;
    this.stats = stats;
  }
}
