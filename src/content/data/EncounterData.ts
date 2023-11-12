import {Vector} from '../../engine/util/Vector.js';
import {Encounter, EncounterType} from './Encounter.js';

export class EncounterData {
  readonly encounters: Encounter[];

  constructor() {
    this.encounters = [
      new Encounter('Introduction', true, EncounterType.WAVES, new Vector(1), [], [], []),
      new Encounter('Loot', false, EncounterType.LOOT, new Vector(1), [], [], []),
    ];
  }
}
