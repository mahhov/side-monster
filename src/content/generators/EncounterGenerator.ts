import {Distribution} from '../../engine/util/Distribution.js';
import {randPick} from '../../engine/util/util.js';
import {Vector} from '../../engine/util/Vector.js';
import {Encounter, EncounterType} from '../data/Encounter.js';
import {StatId} from '../data/StatId.js';
import {StatSet} from '../data/StatSet.js';
import {StatMetadata, StatSetGenerator} from './StatSetGenerator.js';

export class EncounterGenerator {
  static readonly StatSetGenerator = new StatSetGenerator([
    new StatMetadata(StatId.LIFE, new Distribution(0, 1000, false), StatSetGenerator.commonWeight),
    new StatMetadata(StatId.ARMOR, new Distribution(0, 5, false), StatSetGenerator.uncommonWeight),
    new StatMetadata(StatId.HORIZ_ACC, new Distribution(0, .003, false), StatSetGenerator.uncommonWeight),
    new StatMetadata(StatId.ABILITY_POWER, new Distribution(0, 100, false), StatSetGenerator.commonWeight),
    new StatMetadata(StatId.ABILITY_RANGE, new Distribution(0, 4, false), StatSetGenerator.uncommonWeight),
  ]);

  static generate(tier: number): Encounter {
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
    let size = type === EncounterType.LOOT || type === EncounterType.BOSS ? new Vector(1) : new Vector(1 + tier);
    let encounter = new Encounter(name, tier, type, size, new StatSet(), new StatSet(), new StatSet());
    encounter.intensify();
    return encounter;
  }
}
