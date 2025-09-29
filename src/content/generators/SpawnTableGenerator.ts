import {randWeightedPick} from '../../engine/util/util.js';
import {Archer} from '../entities/Archer.js';
import {JumpyVillager} from '../entities/JumpyVillager.js';
import {Rifle} from '../entities/Rifle.js';
import {Spearman} from '../entities/Spearman.js';
import {Turret} from '../entities/Turret.js';
import {Villager} from '../entities/Villager.js';
import {SpawnTable} from '../maps/SpawnTable.js';

export class SpawnTableGenerator {
  static generate(): SpawnTable {
    let weights: [typeof Villager, number][] = [
      [JumpyVillager, 1],
      [Spearman, 1],
      [Archer, 1],
      [Rifle, 1],
      [Turret, 1],
    ];
    return new SpawnTable([
      [Spearman, 1],
      // [randWeightedPick(weights, weights.map(v => v[1]))[0], 3],
      // [randWeightedPick(weights, weights.map(v => v[1]))[0], 1],
      // [randWeightedPick(weights, weights.map(v => v[1]))[0], 1],
    ]);
  }
}
