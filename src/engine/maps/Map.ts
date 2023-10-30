import {Entity} from '../entities/Entity.js';
import {Game} from '../Game.js';

export class Map extends Entity {
  timer = 0;

  protected init(game: Game) {
    /* override, called on first timer tick */
  }

  override update(game: Game) {
    if (!this.timer)
      this.init(game);
    this.timer++;
  }
}
