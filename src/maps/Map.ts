import {Entity} from '../entities/Entity.js';
import {Game} from '../Game.js';

export class Map extends Entity {
  timer = 0;

  override update(game: Game) {
    this.timer++;
  }
}
