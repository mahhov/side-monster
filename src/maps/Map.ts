import {Entity} from '../entities/Entity.js';
import {Game} from '../Game.js';

export class Map extends Entity {
  protected timer = 0;

  override update(game: Game) {
    this.timer++;
  }
}
