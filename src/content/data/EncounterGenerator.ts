import {Distribution} from '../../engine/util/Distribution.js';
import {randPick} from '../../engine/util/util.js';
import {Vector} from '../../engine/util/Vector.js';
import {Encounter, EncounterType} from './Encounter.js';
import {StatId} from './StatId.js';
import {StatMetadata, StatMetadataSet} from './StatMetadataSet.js';
import {StatSet} from './StatSet.js';

export class EncounterGenerator {
  static readonly statMetadataSet = new StatMetadataSet([
    new StatMetadata(StatId.LIFE, new Distribution(0, 1000, false), StatMetadataSet.commonWeight),
    new StatMetadata(StatId.ARMOR, new Distribution(0, 5, false), StatMetadataSet.uncommonWeight),
    new StatMetadata(StatId.ATTACK_DAMAGE, new Distribution(0, 100, false), StatMetadataSet.commonWeight),
    new StatMetadata(StatId.ATTACK_RANGE, new Distribution(0, 4, false), StatMetadataSet.uncommonWeight),
    new StatMetadata(StatId.HORIZ_ACC, new Distribution(0, .003, false), StatMetadataSet.uncommonWeight),
  ]);

  static generateEncounter(tier: number): Encounter {
    let [type, namePrefix]: [EncounterType, string] = randPick([
      [EncounterType.WAVES, 'Swarms of the'],
      [EncounterType.SURVIVE, 'Wanderers of the'],
      [EncounterType.LOOT, 'Treasure of the'],
      [EncounterType.BOSS, 'Demon of the'],
    ]);
    let name = [
      namePrefix,
      randPick(['Creepy', 'Gloomy', 'Vibrant', 'Dark', 'Haunted', 'Spooky', 'Peculiar', 'Terrible', 'Dreadful', 'Ghastly',]),
      randPick(['Town', 'Village', 'Outpost', 'Settlement', 'Hamlet', 'Camp', 'Colony', 'Fortress', 'Bastion', 'Citadel']),
    ].join(' ');
    let size = type === EncounterType.LOOT || EncounterType.BOSS ? new Vector(1) : new Vector(1 + tier);
    let encounter = new Encounter(name, tier, type, size, new StatSet(), new StatSet(), new StatSet());
    encounter.intensify();
    return encounter;
  }
}
