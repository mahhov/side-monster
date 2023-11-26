import {round} from '../../engine/util/util.js';
import {Writable} from '../../engine/util/Writable.js';
import {StatId} from './StatId.js';

export class StatSet extends Writable<StatSet> {
  readonly stats: Partial<Record<StatId, number>> = {};

  constructor() {
    super(['stats']);
  }

  get copy() {
    return StatSet.merge(this);
  }

  get lines() {
    return Object.entries(this.stats).map(([statId, value]) => `${StatId[Number(statId)]}: ${round(value, 2)}`);
  }

  get statTuples(): [StatId, number][] {
    return Object.entries(this.stats).map(([statId, value]) => [Number(statId), value]);
  }

  static merge(...statSets: StatSet[]): StatSet {
    let statSet = new StatSet();
    statSets
      .flatMap(ss => ss.statTuples)
      .forEach(([statId, value]) => statSet.add(Number(statId), value));
    return statSet;
  }

  get(statId: StatId) {
    return this.stats[statId] || 0;
  }

  set(statId: StatId, value: number) {
    this.stats[statId] = value;
    this.deleteIf0(statId);
  }

  add(statId: StatId, value: number) {
    this.stats[statId] ||= 0;
    this.stats[statId]! += value;
    this.deleteIf0(statId);
  }

  private deleteIf0(statId: StatId) {
    if (!this.stats[statId])
      delete this.stats[statId];
  }
}
