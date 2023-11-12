import {Entity} from '../entities/Entity.js';
import {Game} from '../game/Game.js';
import {Tick} from '../util/Tick.js';

export class Map extends Entity {
  timer = new Tick(0, Infinity, 1, 0);

  override update(game: Game) {
    this.timer.update();
    super.update(game);
  }
}
