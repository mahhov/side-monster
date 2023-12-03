import {Game} from '../../engine/game/Game.js';
import {round} from '../../engine/util/util.js';
import {Archer} from '../entities/Archer.js';
import {JumpyVillager} from '../entities/JumpyVillager.js';
import {Rifle} from '../entities/Rifle.js';
import {Spearman} from '../entities/Spearman.js';
import {Turret} from '../entities/Turret.js';
import {Villager} from '../entities/Villager.js';
import {SpawningMap} from './SpawningMap.js';

export class SurviveMap extends SpawningMap {
  override update(game: Game) {
    if (this.timer.value && !(this.timer.value % 1200))
      game.triggerExtraction();

    // todo weighted spawn
    if (this.timer.value % 300 === 60) {
      let iteration = (this.timer.value - 60) / 300;
      this.addEnemy(game, Villager, 5 + iteration);
      this.addEnemy(game, JumpyVillager, -5 + iteration);
      this.addEnemy(game, Spearman, 1 + 2 * iteration);
      this.addEnemy(game, Archer, -3 + 2 * iteration);
      this.addEnemy(game, Rifle, -6 + 2 * iteration);
      this.addEnemy(game, Turret, -6 + 2 * iteration);
    }

    this.text.string = round(this.timer.value / 60);
    super.update(game);
  }

  private addEnemy(game: Game, EntityClass: typeof Villager, count: number) {
    count = Math.max(Math.floor(count), 0);
    [...Array(count)].forEach(() => game.addEntity(new EntityClass(game, this.randPosition)));
  }
}
