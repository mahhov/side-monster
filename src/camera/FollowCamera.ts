import {Camera} from './Camera.js';
import {Game} from '../Game.js';
import {Vector} from '../util/Vector.js';

export class FollowCamera extends Camera {
  update(game: Game) {
    if (!game.player)
      return;
    let playerOrigin = game.player.position.subtract(this.worldSize.scale(.5));
    let mouseOrigin = game.input.mousePosition.subtract(new Vector(.5)).scale(.5);
    let newOrigin = playerOrigin.add(mouseOrigin);
    let weight = .91;
    this.worldOrigin = this.worldOrigin.scale(weight).add(newOrigin.scale(1 - weight));
  }
}
