import {Game} from '../../engine/game/Game.js';
import {Map} from '../../engine/maps/Map.js';
import {Vector} from '../../engine/util/Vector.js';
import {writable} from '../../engine/util/Writable.js';
import {EncounterGenerator} from '../generators/EncounterGenerator.js';
import {StatItemGenerator} from '../generators/StatItemGenerator.js';
import {BossMap} from '../maps/BossMap.js';
import {LootMap} from '../maps/LootMap.js';
import {SurviveMap} from '../maps/SurviveMap.js';
import {WavesMap} from '../maps/WavesMap.js';
import {EncounterData} from './EncounterData.js';
import {PlayerData} from './PlayerData.js';
import {StatItem} from './StatItem.js';
import {StatSet} from './StatSet.js';

export enum EncounterType {
  WAVES,
  SURVIVE,
  LOOT,
  BOSS
}

export type EncounterForUi = {
  readonly name: string;
  readonly enabled: boolean;
  readonly lines: string[];
};

export class Encounter {
  @writable readonly name: string;
  @writable readonly tier: number;
  @writable readonly encounterType: EncounterType;
  @writable readonly size: Vector;
  @writable private lootMods_: StatSet;
  @writable private playerMods_: StatSet;
  @writable private enemyMods_: StatSet;
  private readonly rewardItems_: StatItem[] = [];
  private rewardPortalEnergy_: number = 0;
  @writable private enabled_: boolean = true;

  constructor(name: string, tier: number, encounterType: EncounterType, size: Vector, lootMods: StatSet, playerMods: StatSet, enemyMods: StatSet) {
    this.name = name;
    this.tier = tier;
    this.encounterType = encounterType;
    this.size = size;
    this.lootMods_ = lootMods;
    this.playerMods_ = playerMods;
    this.enemyMods_ = enemyMods;
  }

  get lootMods(): StatSet {
    return this.lootMods_.copy;
  }

  get playerMods(): StatSet {
    return this.playerMods_.copy;
  }

  get enemyMods(): StatSet {
    return this.enemyMods_.copy;
  }

  get lines() {
    return [
      `Type: ${EncounterType[this.encounterType]}`,
      `Tier: ${this.tier}`,
      'Loot mods:',
      ...this.lootMods.lines.map(line => '  ' + line),
      'Player mods:',
      ...this.playerMods.lines.map(line => '  ' + line),
      'Enemy mods:',
      ...this.enemyMods.lines.map(line => '  ' + line),
    ];
  }

  get rewardPortalEnergy(): number {
    return this.rewardPortalEnergy_;
  }

  get enabled() {
    return this.enabled_;
  }

  hasRewardItem(index: number): boolean {
    return index < this.rewardItems_.length;
  }

  getRewardItemsLines(index: number): string[] {
    return this.rewardItems_[index].lines;
  }

  beginEncounter() {
    this.enabled_ = false;
  }

  createMap(game: Game): Map {
    switch (this.encounterType) {
      case EncounterType.WAVES:
        return new WavesMap(game, this.size);
      case EncounterType.SURVIVE:
        return new SurviveMap(game, this.size);
      case EncounterType.LOOT:
        return new LootMap(game, this.size, 2);
      case EncounterType.BOSS:
        return new BossMap(game, this.size);
    }
  }

  addRewardItem(statItem: StatItem) {
    this.rewardItems_.push(statItem);
  }

  addRewardPortalEnergy() {
    this.rewardPortalEnergy_ += 10 ** this.tier;
  }

  intensify() {
    this.lootMods_ = StatSet.merge(this.lootMods_, StatItemGenerator.StatSetGenerator.generate(this.tier + 1));
    this.enemyMods_ = StatSet.merge(this.enemyMods_, EncounterGenerator.StatSetGenerator.generate(this.tier + 1));
  }

  extractEncounter(playerData: PlayerData, encounterData: EncounterData) {
    playerData.addInventoryItems(this.rewardItems_);
    encounterData.addPortalEnergy(this.rewardPortalEnergy_);
  }
}
