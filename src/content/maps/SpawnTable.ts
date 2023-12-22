import {randWeightedPick} from '../../engine/util/util.js';
import {Villager} from '../entities/Villager.js';

export class SpawnTable {
  private readonly weights: [typeof Villager, number][];

  constructor(weights: [typeof Villager, number][]) {
    this.weights = weights;
  }

  pick(): typeof Villager {
    return randWeightedPick(this.weights, this.weights.map(v => v[1]))[0];
  }
}
