import {enumEntries} from '../../engine/util/util.js';

export enum StatId {
  LIFE,
  LIFE_REGEN_OVER_TIME,
  LIFE_REGEN_PER_BLOOD,
  ARMOR,

  HORIZ_ACC,
  HORIZ_ACC_AIR,
  JUMP_COUNT,
  JUMP_POWER,
  JUMP_HORIZONTAL_BOOST,
  HOVER_POWER,
  DOWN_HOVER_POWER,

  ABILITY_POWER,
  ABILITY_RANGE,
  ABILITY_DURATION,
  ABILITY_COOLDOWN,
}

export const statIdEntries = enumEntries<StatId>(StatId);
