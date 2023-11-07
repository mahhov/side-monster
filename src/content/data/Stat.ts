import {toUiString} from '../../engine/util/util.js';

enum StatId {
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

// Generic class used by techniques, traits, & equipment.
export class Stat {
  private readonly id: StatId;
  private readonly value: number;

  constructor(id: StatId, value: number) {
    this.id = id;
    this.value = value;
  }

  get descriptionText(): string {
    return toUiString(`${this.value >= 0 ? '+' : ''}${Math.round(this.value * 100)}% ${StatId[this.id]}`);
  }
}

export class StatItem {
  private readonly name: string;
  private readonly stats: Stat[];

  constructor(name: string, stats: Stat[]) {
    this.name = name;
    this.stats = stats;
  }
}

export class PlayerData {
  private readonly base: Stat[] = [];
  private readonly equippedItems: StatItem[] = [];
  private readonly inventoryItems: StatItem[] = [];

  constructor() {
    this.base.push(new Stat(StatId.LIFE, 100));
    this.base.push(new Stat(StatId.ATTACK_DAMAGE, 10));
    this.base.push(new Stat(StatId.ATTACK_DAMAGE_VELOCITY_SCALE, 1));
    this.base.push(new Stat(StatId.ATTACK_RANGE, 4));
    this.base.push(new Stat(StatId.ATTACK_RANGE_VELOCITY_SCALE, 1));
    this.base.push(new Stat(StatId.HORIZ_ACC, .003));
    this.base.push(new Stat(StatId.HORIZ_ACC_AIR, .0014));
    this.base.push(new Stat(StatId.JUMP_COUNT, 3));
    this.base.push(new Stat(StatId.JUMP_POWER, .0195));
    this.base.push(new Stat(StatId.JUMP_HORIZONTAL_BOOST, 1.5));
    this.base.push(new Stat(StatId.HOVER_POWER, .00135));
    this.base.push(new Stat(StatId.DOWN_HOVER_POWER, .00135 * 3));
    this.base.push(new Stat(StatId.HOOK_POWER, .0015));
    this.base.push(new Stat(StatId.HOOK_PULLBACK, .15));
    this.base.push(new Stat(StatId.HOOK_VELOCITY, .1));
  }
}
