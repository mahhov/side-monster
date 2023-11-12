import {enumEntries} from '../../engine/util/util.js';

export enum StatId {
  LIFE,
  LIFE_REGEN_OVER_TIME,
  LIFE_REGEN_PER_BLOOD,
  ARMOR,

  ATTACK_DAMAGE,
  ATTACK_DAMAGE_VELOCITY_SCALE,
  ATTACK_RANGE,
  ATTACK_RANGE_VELOCITY_SCALE,

  HORIZ_ACC,
  HORIZ_ACC_AIR,
  JUMP_COUNT,
  JUMP_POWER,
  JUMP_HORIZONTAL_BOOST,
  HOVER_POWER,
  DOWN_HOVER_POWER,
  HOOK_POWER,
  HOOK_PULLBACK,
  HOOK_VELOCITY,
}

export const statIdEntries = enumEntries<StatId>(StatId);

export class Stat {
  readonly id: StatId;
  readonly value: number;

  constructor(id: StatId, value: number) {
    this.id = id;
    this.value = value;
  }

  get string() {
    return `${StatId[this.id]}: ${this.value}`;
  }
}
