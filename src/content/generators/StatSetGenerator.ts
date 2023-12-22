import {Distribution} from '../../engine/util/Distribution.js';
import {randWeightedPick} from '../../engine/util/util.js';
import {StatId} from '../data/StatId.js';
import {StatSet} from '../data/StatSet.js';

export class StatMetadata {
  readonly statId: StatId;
  readonly distribution: Distribution;
  readonly weight: number;

  constructor(statId: StatId, distribution: Distribution, weight: number) {
    this.statId = statId;
    this.distribution = distribution;
    this.weight = weight;
  }
}

export class StatSetGenerator {
  static readonly commonWeight = 1;
  static readonly uncommonWeight = .6;
  static readonly rareWeight = .1;

  readonly statMetadatas: StatMetadata[];

  constructor(statMetadatas: StatMetadata[]) {
    this.statMetadatas = statMetadatas;
  }

  generate(count: number): StatSet {
    let statSet = new StatSet();
    [...new Array(count)].forEach(_ => {
      let metadata = randWeightedPick(
        this.statMetadatas,
        this.statMetadatas.map(metadata => metadata.weight));
      statSet.add(metadata.statId, metadata.distribution.run());
    });
    return statSet;
  }
}
