import {rand, randFade, randInt, round} from '../../engine/util/util.js';
import {StatId} from './StatId.js';
import {StatItem} from './StatItem.js';
import {StatSet} from './StatSet.js';

class Distribution {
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

export class StatItemGenerator {
  private static readonly commonWeight = 1;
  private static readonly uncommonWeight = .6;
  private static readonly rareWeight = .1;

  private static readonly statMetadata: [StatId, Distribution, number][] = [
    [StatId.LIFE, new Distribution(0, 1000, false), StatItemGenerator.commonWeight],
    [StatId.LIFE_REGEN_OVER_TIME, new Distribution(0, 100, false), StatItemGenerator.uncommonWeight],
    [StatId.LIFE_REGEN_PER_BLOOD, new Distribution(0, 10, false), StatItemGenerator.uncommonWeight],
    [StatId.ARMOR, new Distribution(0, 5, false), StatItemGenerator.uncommonWeight],
    [StatId.ATTACK_DAMAGE, new Distribution(0, 100, false), StatItemGenerator.commonWeight],
    [StatId.ATTACK_DAMAGE_VELOCITY_SCALE, new Distribution(0, 100, false), StatItemGenerator.uncommonWeight],
    [StatId.ATTACK_RANGE, new Distribution(0, 4, false), StatItemGenerator.uncommonWeight],
    [StatId.ATTACK_RANGE_VELOCITY_SCALE, new Distribution(0, 4, false), StatItemGenerator.uncommonWeight],
    [StatId.HORIZ_ACC, new Distribution(0, .003, false), StatItemGenerator.uncommonWeight],
    [StatId.HORIZ_ACC_AIR, new Distribution(0, .0014, false), StatItemGenerator.uncommonWeight],
    [StatId.JUMP_COUNT, new Distribution(0, 2, false), StatItemGenerator.rareWeight],
    [StatId.JUMP_POWER, new Distribution(0, .0195, false), StatItemGenerator.rareWeight],
    [StatId.JUMP_HORIZONTAL_BOOST, new Distribution(0, 1.5, false), StatItemGenerator.uncommonWeight],
    [StatId.HOVER_POWER, new Distribution(0, .00135, false), StatItemGenerator.rareWeight],
    [StatId.DOWN_HOVER_POWER, new Distribution(0, .00135 * 3, false), StatItemGenerator.rareWeight],
    [StatId.HOOK_POWER, new Distribution(0, .0015, false), StatItemGenerator.rareWeight],
    [StatId.HOOK_PULLBACK, new Distribution(0, .15, false), StatItemGenerator.rareWeight],
    [StatId.HOOK_VELOCITY, new Distribution(0, .1, false), StatItemGenerator.rareWeight],
  ];

  private static readonly totalWeight = StatItemGenerator.statMetadata.reduce((total, metadata) => total + metadata[2], 0);

  static generateItem(baseStatSet: StatSet, additionalCount: number): StatItem {
    let statSet = baseStatSet.copy;
    [...new Array(randInt(1, 1 + additionalCount))].forEach(_ => {
      let weightRand = rand(StatItemGenerator.totalWeight);
      let metadata = StatItemGenerator.statMetadata.find(metadata => {
        weightRand -= metadata[2];
        return weightRand < 0;
      })!;
      statSet.add(metadata[0], metadata[1].run());
    });
    return new StatItem(`item ${randInt(9)}`, statSet);
  }
}
