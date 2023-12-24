import {Emitter} from '../../engine/util/Emitter.js';
import {writable, writableArray} from '../../engine/util/Writable.js';
import {StatId} from './StatId.js';
import {StatItem} from './StatItem.js';
import {StatSet} from './StatSet.js';

export class PlayerDataIndex {
  readonly itemsIndex: number;
  readonly itemIndex: number;

  constructor(itemsIndex: number, itemIndex: number) {
    this.itemsIndex = itemsIndex;
    this.itemIndex = itemIndex;
  }
}

export class PlayerData extends Emitter {
  static readonly equippedSlots: number = 6;
  static readonly inventorySlots: number = 36;

  private readonly baseStats: StatSet = new StatSet();
  @writableArray(() => new StatItem('', new StatSet()))
  private readonly equippedItems: (StatItem | undefined)[];
  @writableArray(() => new StatItem('', new StatSet()))
  private readonly inventoryItems: (StatItem | undefined)[];
  @writable private craftingEnergy_: number = 1000;

  constructor() {
    super();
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
    this.baseStats.add(StatId.DOWN_HOVER_POWER, .00405);
    this.baseStats.add(StatId.ABILITY_POWER, 5);
    this.baseStats.add(StatId.ABILITY_RANGE, 5);
    this.baseStats.add(StatId.ABILITY_DURATION, 5);
    this.baseStats.add(StatId.ABILITY_COOLDOWN, 5);
    this.baseStats.add(StatId.HOOK_POWER, .0015);
    this.baseStats.add(StatId.HOOK_PULLBACK, .15);
    this.baseStats.add(StatId.HOOK_VELOCITY, .1);

    this.equippedItems = [...Array(PlayerData.equippedSlots)].map(() => undefined);
    this.inventoryItems = [...Array(PlayerData.inventorySlots)].map(() => undefined);
  }

  get statSet(): StatSet {
    return StatSet.merge(
      this.baseStats,
      ...this.equippedItems
        .filter(statItem => statItem)
        .map(statItem => statItem!.statSet));
  }

  get equippedItemsIndexes() {
    return this.equippedItems.map((_, i) => new PlayerDataIndex(0, i));
  }

  get inventoryItemsIndexes() {
    return this.inventoryItems.map((_, i) => new PlayerDataIndex(1, i));
  }

  get craftingEnergy(): number {
    return this.craftingEnergy_;
  }

  hasItem(index: PlayerDataIndex): boolean {
    return !!this.getItem(index);
  }

  private getItem(index: PlayerDataIndex): StatItem | undefined {
    return [this.equippedItems, this.inventoryItems][index.itemsIndex][index.itemIndex];
  }

  getItemLines(index: PlayerDataIndex): string[] | undefined {
    return this.getItem(index)?.lines;
  }

  private setItem(index: PlayerDataIndex, item: StatItem | undefined) {
    [this.equippedItems, this.inventoryItems][index.itemsIndex][index.itemIndex] = item;
  }

  addInventoryItems(items: StatItem[]) {
    items.forEach(item => {
      let index = this.inventoryItems.findIndex(item => !item);
      if (index === -1)
        index = this.inventoryItems.length;
      this.inventoryItems[index] = item;
    });
    this.emit('change');
  }

  moveItems(index1: PlayerDataIndex, index2: PlayerDataIndex) {
    let item1 = this.getItem(index1);
    let item2 = this.getItem(index2);
    this.setItem(index1, item2);
    this.setItem(index2, item1);
    this.emit('change');
  }

  empowerItem(index: PlayerDataIndex) {
    this.craftingEnergy_ -= 4;
    this.getItem(index)!.empower();
    this.emit('change');
  }

  removeItem(index: PlayerDataIndex) {
    this.craftingEnergy_ += this.getItem(index)!.statCount;
    this.setItem(index, undefined);
    this.emit('change');
  }

  sortInventory() {
    this.inventoryItems.sort();
    this.emit('change');
  }
}
