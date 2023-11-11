import {randInt} from '../../engine/util/util.js';
import {Stat, StatId, statIdEntries} from './Stat.js';
import {StatItem} from './StatItem.js';

export class PlayerData {
  static readonly equippedSlots: number = 6;
  static readonly inventorySlots: number = 36;

  private readonly baseStats: Stat[] = [];
  readonly equippedItems: (StatItem | undefined)[] = [];
  readonly inventoryItems: (StatItem | undefined)[] = [];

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

    this.equippedItems.length = PlayerData.equippedSlots;
    this.inventoryItems.length = PlayerData.inventorySlots;

    for (let i = 0; i < 5; i++) {
      let stats = [...new Array(randInt(4) + 1)].map(_ => new Stat(statIdEntries[randInt(statIdEntries.length)][1], randInt(100)));
      let statItem = new StatItem(`item ${randInt(9)}`, stats);
      this.addInventoryItem(statItem);
    }
  }

  private get stats(): Stat[] {
    return this.baseStats.concat(this.equippedItems
      .filter(item => item)
      .flatMap(item => item!.stats));
  }

  addInventoryItem(statItem: StatItem) {
    let index = this.inventoryItems.findIndex(item => !item);
    if (index === -1)
      index = this.inventoryItems.length;
    this.inventoryItems[index] = statItem;
  }

  get(id: StatId) {
    return this.stats
      .filter(stat => stat.id === id)
      .reduce((sum, stat) => sum + stat.value, 0);
  }
}
