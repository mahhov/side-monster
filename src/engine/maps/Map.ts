import {Entity} from '../entities/Entity.js';
import {Game} from '../game/Game.js';
import {Tick} from '../util/Tick.js';

export class Map extends Entity {
  timer = new Tick(0, Infinity, 1, 0);

  protected init(game: Game) {
    /* override, called on first timer tick */
  }

  override update(game: Game) {
    if (!this.timer.value)
      this.init(game);
    this.timer.update();
  }
}
