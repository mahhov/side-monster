import {Camera} from './Camera.js';
import {Game} from '../Game.js';
import {Vector} from '../util/Vector.js';

export class FollowCamera extends Camera {
  private zoom: Vector;

  constructor(worldOrigin: Vector, renderSize: Vector) {
    super(worldOrigin, new Vector(1.5), renderSize);
    this.zoom = this.worldSize.copy;
  }

  update(game: Game) {
    if (!game.player)
      return;

    const panWeight = .91, zoomWeight = .7;

    let worldCenter = this.worldOrigin.copy.add(this.worldSize.copy.scale(.5));
    let mouseCenter = game.input.mousePosition.copy.subtract(new Vector(.5)).scale(.5);
    let newCenter = mouseCenter.add(game.player.physique!.position);
    worldCenter.scale(panWeight).add(newCenter.scale(1 - panWeight));

    this.zoom.scale(1 + .5 * game.input.mouseScroll).clamp(new Vector(.5), new Vector(4));
    this.worldSize.scale(zoomWeight).add(this.zoom.copy.scale(1 - zoomWeight));
    this.worldOrigin = worldCenter.subtract(this.worldSize.copy.scale(.5));
  }
}
