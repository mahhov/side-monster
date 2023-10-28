import {Camera} from './Camera.js';
import {Game} from '../Game.js';

export class FollowCamera extends Camera {
  update(game: Game) {
    if (!game.player)
      return;
    let weight = .91;
    let newOrigin = game.player.position.subtract(this.worldSize.scale(.5));
    this.worldOrigin = this.worldOrigin.scale(weight).add(newOrigin.scale(1 - weight));
  }
}
