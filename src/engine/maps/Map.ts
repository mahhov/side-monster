import {Entity} from '../entities/Entity.js';
import {Game} from '../game/Game.js';
import {Tick} from '../util/Tick.js';
import {Vector} from '../util/Vector.js';

export class Map extends Entity {
  size: Vector;
  timer = new Tick(0, Infinity, 1, 0);

  constructor(size: Vector, hasUiGraphic: boolean) {
    super(false, false, hasUiGraphic);
    this.size = size;
  }

  override update(game: Game) {
    this.timer.update();
    super.update(game);
  }
}
