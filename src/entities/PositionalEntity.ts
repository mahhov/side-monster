import {Vector} from '../util/Vector.js';
import {Entity} from './Entity.js';
import {Game} from '../Game.js';

export class PositionalEntity extends Entity {
  position: Vector;
  size: Vector;
  velocity: Vector;
  protected rotation: Vector;
  grounded: boolean = false;

  constructor(hasGraphic: boolean = false, position: Vector = new Vector(), size: Vector = new Vector(), velocity = new Vector(), rotation: Vector = new Vector()) {
    super(hasGraphic);
    this.position = position;
    this.size = size;
    this.velocity = velocity;
    this.rotation = rotation;
  }

  override update(game: Game) {
    if (this.graphic)
      this.graphic.position = game.camera.xy(this.position);
  }
}
