import {Game} from '../../engine/game/Game.js';
import {Map} from '../../engine/maps/Map.js';
import {Vector} from '../../engine/util/Vector.js';
import {Writable} from '../../engine/util/Writable.js';
import {BossMap} from '../maps/BossMap.js';
import {LootMap} from '../maps/LootMap.js';
import {SurviveMap} from '../maps/SurviveMap.js';
import {WavesMap} from '../maps/WavesMap.js';
import {StatId} from './StatId.js';
import {StatItem} from './StatItem.js';
import {StatSet} from './StatSet.js';

export enum EncounterType {
  WAVES,
  SURVIVE,
  LOOT,
  BOSS
}

export class Encounter extends Writable<Encounter> {
  readonly name: string;
  readonly tier: number;
  readonly encounterType: EncounterType;
  readonly size: Vector;
  readonly lootMods: StatSet;
  readonly playerMods: StatSet;
  readonly enemyMods: StatSet;
  readonly rewardItems: StatItem[] = [];
  rewardPortalEnergy: number = 0;
  enabled: boolean = true;

  constructor(name: string, tier: number, encounterType: EncounterType, size: Vector, lootMods: StatSet, playerMods: StatSet, enemyMods: StatSet) {
    super(['name', 'tier', 'encounterType', 'size', 'lootMods', 'playerMods', 'enemyMods', 'enabled']);
    this.name = name;
    this.tier = tier;
    this.encounterType = encounterType;
    this.size = size;
    this.lootMods = lootMods;
    this.playerMods = playerMods;
    this.enemyMods = enemyMods;
  }

  get lines() {
    return [
      `Type: ${EncounterType[this.encounterType]}`,
      'Loot mods:',
      ...this.lootMods.lines,
      'Player mods:',
      ...this.playerMods.lines,
      'Enemy mods:',
      ...this.enemyMods.lines,
    ];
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
    this.rewardItems.push(statItem);
  }

  addRewardPortalEnergy() {
    this.rewardPortalEnergy += 10 ** this.tier;
  }

  intensify() {
    this.lootMods.add(StatId.ATTACK_DAMAGE, .1);
  }
}
