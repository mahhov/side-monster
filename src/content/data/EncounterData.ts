import {Emitter} from '../../engine/util/Emitter.js';
import {randPick} from '../../engine/util/util.js';
import {Vector} from '../../engine/util/Vector.js';
import {writable} from '../../engine/util/Writable.js';
import {Encounter, EncounterForUi, EncounterType} from './Encounter.js';
import {StatSet} from './StatSet.js';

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
    // todo weighted encounter generation
    this.portalEnergy_ -= EncounterData.costs[tier];
    this.encounters_ = [...Array(EncounterData.encounterSlots)].map(() => {
      let name = randPick(['Creepy', 'Gloomy', 'Vibrant', 'Dark']) + ' ' + randPick(['Town', 'Village', 'Outpost', 'Settlement']);
      let type = randPick([
        EncounterType.WAVES,
        EncounterType.SURVIVE,
        EncounterType.LOOT,
        EncounterType.BOSS,
      ]);
      return new Encounter(name, tier, type, new Vector(1), new StatSet(), new StatSet(), new StatSet());
    });
    this.emit('change');
  }

  beginEncounter(index: number): Encounter {
    this.encounters_[index].beginEncounter();
    this.emit('change');
    return this.encounters_[index];
  }
}
