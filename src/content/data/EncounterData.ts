import {Vector} from '../../engine/util/Vector.js';
import {Encounter, EncounterType} from './Encounter.js';

export class EncounterData {
  readonly encounters: Encounter[];

  constructor() {
    this.encounters = [
      new Encounter('Introduction', EncounterType.WAVES, new Vector(1), [], [], []),
    ];
  }
}
