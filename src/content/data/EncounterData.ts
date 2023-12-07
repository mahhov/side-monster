import {Emitter} from '../../engine/util/Emitter.js';
import {writable} from '../../engine/util/Writable.js';
import {Encounter, EncounterForUi} from './Encounter.js';
import {EncounterGenerator} from './EncounterGenerator.js';
import {StatItemGenerator} from './StatItemGenerator.js';

export class EncounterData extends Emitter {
  static readonly encounterSlots: number = 6;

  @writable
  private encounters_!: Encounter[];
  @writable
  private portalEnergy_: number = 1000;

  constructor() {
    super();
    this.refresh(0);
  }

  static get costs() {
    return [0, 10, 100, 1000, 10000];
  }

  get encounters(): EncounterForUi[] {
    return this.encounters_;
  }

  get portalEnergy(): number {
    return this.portalEnergy_;
  }

  addPortalEnergy(amount: number) {
    this.portalEnergy_ += amount;
    this.emit('change');
  }

  refresh(tier: number) {
    this.portalEnergy_ -= EncounterData.costs[tier];
    let lootMods = StatItemGenerator.statMetadataSet.generate(tier + 1);
    let enemyMods = EncounterGenerator.statMetadataSet.generate(tier + 1);
    this.encounters_ = [...Array(EncounterData.encounterSlots)].map(() =>
      EncounterGenerator.generateEncounter(tier, lootMods, enemyMods));
    this.emit('change');
  }

  beginEncounter(index: number): Encounter {
    this.encounters_[index].beginEncounter();
    this.emit('change');
    return this.encounters_[index];
  }
}
