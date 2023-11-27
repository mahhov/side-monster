import {randPick} from '../../engine/util/util.js';
import {Vector} from '../../engine/util/Vector.js';
import {Encounter, EncounterType} from './Encounter.js';
import {StatSet} from './StatSet.js';

export class EncounterData {
  static readonly encounterSlots: number = 6;

  encounters!: Encounter[];
  private portalEnergy_: number = 1000;

  constructor() {
    this.refresh(0);
  }

  static get costs() {
    return [0, 10, 100, 1000, 10000];
  }

  get portalEnergy(): number {
    return this.portalEnergy_;
  }

  addEncounterReward(encounter: Encounter) {
    this.portalEnergy_ += encounter.rewardPortalEnergy;
  }

  refresh(tier: number) {
    // todo weighted encounter generation
    this.portalEnergy_ -= EncounterData.costs[tier];
    this.encounters = [...Array(EncounterData.encounterSlots)].map(() => {
      let name = randPick(['Creepy', 'Gloomy', 'Vibrant', 'Dark']) + ' ' + randPick(['Town', 'Village', 'Outpost', 'Settlement']);
      let type = randPick([
        EncounterType.WAVES,
        EncounterType.SURVIVE,
        EncounterType.LOOT,
        EncounterType.BOSS,
      ]);
      return new Encounter(name, tier, type, new Vector(1), new StatSet(), new StatSet(), new StatSet());
    });
  }
}
