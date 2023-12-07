import {Distribution} from '../../engine/util/Distribution.js';
import {randInt} from '../../engine/util/util.js';
import {StatId} from './StatId.js';
import {StatItem} from './StatItem.js';
import {StatMetadata, StatMetadataSet} from './StatMetadataSet.js';
import {StatSet} from './StatSet.js';

export class StatItemGenerator {
  static readonly statMetadataSet = new StatMetadataSet([
    new StatMetadata(StatId.LIFE, new Distribution(0, 150, false), StatMetadataSet.commonWeight),
    new StatMetadata(StatId.LIFE_REGEN_OVER_TIME, new Distribution(0, 100, false), StatMetadataSet.uncommonWeight),
    new StatMetadata(StatId.LIFE_REGEN_PER_BLOOD, new Distribution(0, 10, false), StatMetadataSet.uncommonWeight),
    new StatMetadata(StatId.ARMOR, new Distribution(0, 1, false), StatMetadataSet.uncommonWeight),
    new StatMetadata(StatId.ATTACK_DAMAGE, new Distribution(0, 1, false), StatMetadataSet.commonWeight),
    new StatMetadata(StatId.ATTACK_DAMAGE_VELOCITY_SCALE, new Distribution(0, .005, false), StatMetadataSet.uncommonWeight),
    new StatMetadata(StatId.ATTACK_RANGE, new Distribution(0, .25, false), StatMetadataSet.uncommonWeight),
    new StatMetadata(StatId.ATTACK_RANGE_VELOCITY_SCALE, new Distribution(0, .005, false), StatMetadataSet.uncommonWeight),
    new StatMetadata(StatId.HORIZ_ACC, new Distribution(0, .001, false), StatMetadataSet.uncommonWeight),
    new StatMetadata(StatId.HORIZ_ACC_AIR, new Distribution(0, .0014, false), StatMetadataSet.uncommonWeight),
    new StatMetadata(StatId.JUMP_COUNT, new Distribution(0, 1, false), StatMetadataSet.rareWeight),
    new StatMetadata(StatId.JUMP_POWER, new Distribution(0, .0195, false), StatMetadataSet.rareWeight),
    new StatMetadata(StatId.JUMP_HORIZONTAL_BOOST, new Distribution(0, .02, false), StatMetadataSet.uncommonWeight),
    new StatMetadata(StatId.HOVER_POWER, new Distribution(0, .0002, false), StatMetadataSet.rareWeight),
    new StatMetadata(StatId.DOWN_HOVER_POWER, new Distribution(0, .0006, false), StatMetadataSet.rareWeight),
    new StatMetadata(StatId.HOOK_POWER, new Distribution(0, .0001, false), StatMetadataSet.rareWeight),
    new StatMetadata(StatId.HOOK_VELOCITY, new Distribution(0, .03, false), StatMetadataSet.rareWeight),
  ]);

  static generateItem(baseStatSet: StatSet, additionalCount: number): StatItem {
    return new StatItem(`item ${randInt(9)}`, StatSet.merge(baseStatSet, StatItemGenerator.statMetadataSet.generate(randInt(1, 1 + additionalCount))));
  }
}
