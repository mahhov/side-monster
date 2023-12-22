import {Distribution} from '../../engine/util/Distribution.js';
import {randInt} from '../../engine/util/util.js';
import {StatId} from '../data/StatId.js';
import {StatItem} from '../data/StatItem.js';
import {StatSet} from '../data/StatSet.js';
import {StatMetadata, StatSetGenerator} from './StatSetGenerator.js';

export class StatItemGenerator {
  static readonly StatSetGenerator = new StatSetGenerator([
    new StatMetadata(StatId.LIFE, new Distribution(0, 150, false), StatSetGenerator.commonWeight),
    new StatMetadata(StatId.LIFE_REGEN_OVER_TIME, new Distribution(0, 100, false), StatSetGenerator.uncommonWeight),
    new StatMetadata(StatId.LIFE_REGEN_PER_BLOOD, new Distribution(0, 10, false), StatSetGenerator.uncommonWeight),
    new StatMetadata(StatId.ARMOR, new Distribution(0, 1, false), StatSetGenerator.uncommonWeight),
    new StatMetadata(StatId.ATTACK_DAMAGE, new Distribution(0, 1, false), StatSetGenerator.commonWeight),
    new StatMetadata(StatId.ATTACK_RANGE, new Distribution(0, .25, false), StatSetGenerator.uncommonWeight),
    new StatMetadata(StatId.JUMP_COUNT, new Distribution(0, 1, false), StatSetGenerator.rareWeight),
    new StatMetadata(StatId.JUMP_POWER, new Distribution(0, .0195, false), StatSetGenerator.rareWeight),
    new StatMetadata(StatId.HOVER_POWER, new Distribution(0, .0002, false), StatSetGenerator.rareWeight),
    new StatMetadata(StatId.HOOK_VELOCITY, new Distribution(0, .03, false), StatSetGenerator.rareWeight),
  ]);

  static generate(baseStatSet: StatSet, additionalCount: number): StatItem {
    return new StatItem(`item ${randInt(9)}`, StatSet.merge(baseStatSet, StatItemGenerator.StatSetGenerator.generate(randInt(1, 1 + additionalCount))));
  }
}
