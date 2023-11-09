import {toUiString} from '../../engine/util/util.js';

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

// Generic class used by techniques, traits, & equipment.
export class Stat {
  readonly id: StatId;
  readonly value: number;

  constructor(id: StatId, value: number) {
    this.id = id;
    this.value = value;
  }

  get descriptionText(): string {
    return toUiString(`${this.value >= 0 ? '+' : ''}${Math.round(this.value * 100)}% ${StatId[this.id]}`);
  }
}

export class StatItem {
  readonly name: string;
  readonly stats: Stat[];

  constructor(name: string, stats: Stat[]) {
    this.name = name;
    this.stats = stats;
  }
}

export class PlayerData {
  static readonly equippedSlots: number = 6;
  static readonly inventorySlots: number = 36;

  private readonly baseStats: Stat[] = [];
  private readonly equippedItems: StatItem[] = [];
  private readonly inventoryItems: StatItem[] = [];

  constructor() {
    this.baseStats.push(new Stat(StatId.LIFE, 100));
    this.baseStats.push(new Stat(StatId.ATTACK_DAMAGE, 10));
    this.baseStats.push(new Stat(StatId.ATTACK_DAMAGE_VELOCITY_SCALE, 1));
    this.baseStats.push(new Stat(StatId.ATTACK_RANGE, 4));
    this.baseStats.push(new Stat(StatId.ATTACK_RANGE_VELOCITY_SCALE, 1));
    this.baseStats.push(new Stat(StatId.HORIZ_ACC, .003));
    this.baseStats.push(new Stat(StatId.HORIZ_ACC_AIR, .0014));
    this.baseStats.push(new Stat(StatId.JUMP_COUNT, 3));
    this.baseStats.push(new Stat(StatId.JUMP_POWER, .0195));
    this.baseStats.push(new Stat(StatId.JUMP_HORIZONTAL_BOOST, 1.5));
    this.baseStats.push(new Stat(StatId.HOVER_POWER, .00135));
    this.baseStats.push(new Stat(StatId.DOWN_HOVER_POWER, .00135 * 3));
    this.baseStats.push(new Stat(StatId.HOOK_POWER, .0015));
    this.baseStats.push(new Stat(StatId.HOOK_PULLBACK, .15));
    this.baseStats.push(new Stat(StatId.HOOK_VELOCITY, .1));
  }

  private get stats(): Stat[] {
    return this.baseStats.concat(this.equippedItems.flatMap(item => item.stats));
  }

  get(id: StatId) {
    return this.stats
      .filter(stat => stat.id === id)
      .reduce((sum, stat) => sum + stat.value, 0);
  }
}
