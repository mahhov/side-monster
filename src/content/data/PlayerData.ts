import {Writable} from '../../engine/util/Writable.js';
import {StatId} from './StatId.js';
import {StatItem} from './StatItem.js';
import {StatSet} from './StatSet.js';

export class PlayerData extends Writable<PlayerData> {
  static readonly equippedSlots: number = 6;
  static readonly inventorySlots: number = 36;

  private readonly baseStats: StatSet = new StatSet();
  readonly equippedItems: (StatItem | undefined)[] = [];
  readonly inventoryItems: (StatItem | undefined)[] = [];

  constructor() {
    super(['equippedItems', 'inventoryItems']);
    this.baseStats.add(StatId.LIFE, 100);
    this.baseStats.add(StatId.ATTACK_DAMAGE, 10);
    this.baseStats.add(StatId.ATTACK_DAMAGE_VELOCITY_SCALE, 1);
    this.baseStats.add(StatId.ATTACK_RANGE, 4);
    this.baseStats.add(StatId.ATTACK_RANGE_VELOCITY_SCALE, 1);
    this.baseStats.add(StatId.HORIZ_ACC, .003);
    this.baseStats.add(StatId.HORIZ_ACC_AIR, .0014);
    this.baseStats.add(StatId.JUMP_COUNT, 3);
    this.baseStats.add(StatId.JUMP_POWER, .0195);
    this.baseStats.add(StatId.JUMP_HORIZONTAL_BOOST, 1.5);
    this.baseStats.add(StatId.HOVER_POWER, .00135);
    this.baseStats.add(StatId.DOWN_HOVER_POWER, .00135 * 3);
    this.baseStats.add(StatId.HOOK_POWER, .0015);
    this.baseStats.add(StatId.HOOK_PULLBACK, .15);
    this.baseStats.add(StatId.HOOK_VELOCITY, .1);

    this.equippedItems.length = PlayerData.equippedSlots;
    this.inventoryItems.length = PlayerData.inventorySlots;
  }

  get statSet(): StatSet {
    return StatSet.merge(
      this.baseStats,
      ...this.equippedItems
        .filter(statItem => statItem)
        .map(statItem => statItem!.statSet));
  }

  addInventoryItem(statItem: StatItem) {
    let index = this.inventoryItems.findIndex(item => !item);
    if (index === -1)
      index = this.inventoryItems.length;
    this.inventoryItems[index] = statItem;
  }
}
