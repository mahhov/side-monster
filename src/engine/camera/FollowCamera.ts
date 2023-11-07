import {Game} from '../game/Game.js';
import {Vector} from '../util/Vector.js';
import {Camera} from './Camera.js';

export class FollowCamera extends Camera {
  private zoom: Vector;

  constructor(worldOrigin: Vector, renderSize: Vector) {
    super(worldOrigin, new Vector(3), renderSize);
    this.zoom = this.worldSize;
  }

  override update(game: Game) {
    if (!game.player)
      return;

    const panWeight = .91, zoomWeight = .7;

    let worldCenter = this.worldOrigin.add(this.worldSize.scale(.5));
    let mouseCenter = game.input.mousePosition.subtract(new Vector(.5)).multiply(this.zoom).scale(.3);
    let newCenter = game.player.physique!.position.add(mouseCenter);
    worldCenter = worldCenter.scale(panWeight).add(newCenter.scale(1 - panWeight));

    this.zoom = this.zoom.scale(1 + .5 * game.input.mouseScroll).clamp(new Vector(1), new Vector(20));
    this.worldSize = this.worldSize.scale(zoomWeight).add(this.zoom.scale(1 - zoomWeight));
    this.worldOrigin = worldCenter.subtract(this.worldSize.scale(.5));
  }
}
