import {Game} from '../../engine/game/Game.js';
import {Map} from '../../engine/maps/Map.js';
import {enumEntries} from '../../engine/util/util.js';
import {Vector} from '../../engine/util/Vector.js';
import {BossMap} from '../maps/BossMap.js';
import {LootMap} from '../maps/LootMap.js';
import {SurviveMap} from '../maps/SurviveMap.js';
import {WavesMap} from '../maps/WavesMap.js';
import {Stat} from './Stat.js';

export enum EncounterType {
  WAVES,
  SURVIVE,
  LOOT,
  BOSS
}

export const encounterTypeEntries = enumEntries<EncounterType>(EncounterType);

export class Encounter {
  readonly name: string;
  readonly unlocked: boolean;
  readonly encounterType: EncounterType;
  readonly size: Vector;
  readonly lootMods: Stat[];
  readonly playerMods: Stat[];
  readonly enemyMods: Stat[];

  constructor(name: string, unlocked: boolean, encounterType: EncounterType, size: Vector, lootMods: Stat[], playerMods: Stat[], enemyMods: Stat[]) {
    this.name = name;
    this.unlocked = unlocked;
    this.encounterType = encounterType;
    this.size = size;
    this.lootMods = lootMods;
    this.playerMods = playerMods;
    this.enemyMods = enemyMods;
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
}
