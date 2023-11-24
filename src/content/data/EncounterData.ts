import {Vector} from '../../engine/util/Vector.js';
import {Encounter, EncounterType} from './Encounter.js';
import {StatSet} from './StatSet.js';

export class EncounterData {
  readonly encounters: Encounter[];
  portalEnergy: number = 1000;

  constructor() {
    this.encounters = [
      new Encounter('Waves', true, EncounterType.WAVES, new Vector(1), new StatSet(), new StatSet(), new StatSet()),
      new Encounter('Survive', true, EncounterType.SURVIVE, new Vector(1), new StatSet(), new StatSet(), new StatSet()),
      new Encounter('Loot', true, EncounterType.LOOT, new Vector(1), new StatSet(), new StatSet(), new StatSet()),
      new Encounter('Boss', true, EncounterType.BOSS, new Vector(1), new StatSet(), new StatSet(), new StatSet()),
    ];
  }

  static get costs() {
    return [0, 10, 100, 1000, 10000];
  }
}
