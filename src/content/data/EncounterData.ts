import {randPick} from '../../engine/util/util.js';
import {Vector} from '../../engine/util/Vector.js';
import {Writable} from '../../engine/util/Writable.js';
import {Encounter, EncounterType} from './Encounter.js';
import {StatSet} from './StatSet.js';

export class EncounterDataIndex {
  private readonly encounterData: EncounterData;
  private readonly encounterIndex: number;

  constructor(encounterData: EncounterData, encounterIndex: number) {
    this.encounterData = encounterData;
    this.encounterIndex = encounterIndex;
  }

  getEncounter() {
    return this.encounterData.encounters[this.encounterIndex];
  }
}

export class EncounterData extends Writable<EncounterData> {
  static readonly encounterSlots: number = 6;

  encounters!: Encounter[];
  portalEnergy_: number = 1000;

  constructor() {
    super(['encounters', 'portalEnergy']);
    this.refresh(0);
  }

  static get costs() {
    return [0, 10, 100, 1000, 10000];
  }

  get encountersIndexes() {
    return this.encounters.map((_, i) => new EncounterDataIndex(this, i));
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
