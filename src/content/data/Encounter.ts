import {enumEntries} from '../../engine/util/util.js';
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
  readonly encounterType: EncounterType;
  readonly lootMods: Stat[];
  readonly playerMods: Stat[];
  readonly enemyMods: Stat[];

  constructor(name: string, encounterType: EncounterType, lootMods: Stat[], playerMods: Stat[], enemyMods: Stat[]) {
    this.name = name;
    this.encounterType = encounterType;
    this.lootMods = lootMods;
    this.playerMods = playerMods;
    this.enemyMods = enemyMods;
  }
}
