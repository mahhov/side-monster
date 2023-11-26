import {Writable} from '../../engine/util/Writable.js';
import {Encounter} from './Encounter.js';
import {StatId} from './StatId.js';
import {StatItem} from './StatItem.js';
import {StatSet} from './StatSet.js';

export class PlayerDataIndex {
  private readonly playerData: PlayerData;
  private readonly itemsIndex: number;
  private readonly itemIndex: number;

  constructor(playerData: PlayerData, itemsIndex: number, itemIndex: number) {
    this.playerData = playerData;
    this.itemsIndex = itemsIndex;
    this.itemIndex = itemIndex;
  }

  getItem(): StatItem | undefined {
    return [this.playerData.equippedItems, this.playerData.inventoryItems][this.itemsIndex][this.itemIndex];
  }

  setItem(item?: StatItem) {
    [this.playerData.equippedItems, this.playerData.inventoryItems][this.itemsIndex][this.itemIndex] = item;
  }
}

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

  get equippedItemsIndexes() {
    return this.equippedItems.map((_, i) => new PlayerDataIndex(this, 0, i));
  }

  get inventoryItemsIndexes() {
    return this.inventoryItems.map((_, i) => new PlayerDataIndex(this, 1, i));
  }

  addEncounterReward(encounter: Encounter) {
    encounter.rewardItems.forEach(statItem => {
      let index = this.inventoryItems.findIndex(item => !item);
      if (index === -1)
        index = this.inventoryItems.length;
      this.inventoryItems[index] = statItem;
    });
  }

  sortInventory() {
    this.inventoryItems.sort(() => 0);
  }
}
