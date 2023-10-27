import {Vector} from '../util/Vector.js';
import {Entity} from './Entity.js';
import {Game} from '../Game.js';

export class PositionalEntity extends Entity {
  protected position: Vector;
  protected size: Vector;
  protected rotation: Vector;

  constructor(hasGraphic: boolean = false, position: Vector = new Vector(), size: Vector = new Vector(), rotation: Vector = new Vector()) {
    super(hasGraphic);
    this.position = position;
    this.size = size;
    this.rotation = rotation;
  }

  override update(game: Game) {
    if (this.graphic)
      this.graphic.position = game.camera!.xy(this.position);
  }
}
