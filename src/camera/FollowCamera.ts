import {Camera} from './Camera.js';
import {Game} from '../Game.js';
import {Vector} from '../util/Vector.js';

export class FollowCamera extends Camera {
  constructor(worldOrigin: Vector, renderSize: Vector) {
    super(worldOrigin, new Vector(1.5), renderSize);
  }

  update(game: Game) {
    if (!game.player)
      return;

    let worldCenter = this.worldOrigin.add(this.worldSize.scale(.5));

    let mouseCenter = game.input.mousePosition.subtract(new Vector(.5)).scale(.5);
    let newCenter = game.player.position.add(mouseCenter);
    let weight = .91;
    worldCenter = worldCenter.scale(weight).add(newCenter.scale(1 - weight));

    this.worldSize = this.worldSize.scale(1 + .5 * game.input.mouseScroll).clamp(new Vector(.5), new Vector(4));
    this.worldOrigin = worldCenter.subtract(this.worldSize.scale(.5));
  }
}
