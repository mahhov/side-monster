import {Game} from '../../engine/game/Game.js';
import {round} from '../../engine/util/util.js';
import {SpawnTableGenerator} from '../generators/SpawnTableGenerator.js';
import {SpawningMap} from './SpawningMap.js';
import {SpawnTable} from './SpawnTable.js';

export class SurviveMap extends SpawningMap {
  private readonly spawnTable: SpawnTable = SpawnTableGenerator.generate();

  override update(game: Game) {
    if (this.timer.value && !(this.timer.value % 1200))
      game.triggerExtraction();

    let iteration = (this.timer.value - 60) / 300;
    if (!(iteration % 1))
      [...Array((iteration + 5) ** 2 * (game.encounter.tier + 1))].forEach(() => {
        let spawnType = this.spawnTable.pick();
        game.addEntity(new spawnType(game, this.randPosition));
      });

    this.text.string = round(this.timer.value / 60);
    super.update(game);
  }
}
