import {StatItemGenerator} from '../generators/StatItemGenerator.js';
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

  get statCount(): number {
    return this.statSet.statTuples.length;
  }

  empower() {
    let statSet = StatItemGenerator.StatSetGenerator.generate(1);
    this.statSet.add(...statSet.statTuples[0]);
  }
}
