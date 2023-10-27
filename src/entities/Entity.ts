import {Vector} from '../util/Vector.js';
import {Container} from 'pixi.js';
import {Camera} from '../graphics/Camera.js';

export class Entity {
  readonly graphic: Container;
  protected position: Vector;
  protected size: Vector;
  protected rotation: Vector;

  constructor(position: Vector = new Vector(), rotation: Vector = new Vector(), size: Vector = new Vector()) {
    this.position = position;
    this.size = size;
    this.rotation = rotation;
    this.graphic = (this.constructor as typeof Entity).createGraphic();
  }

  createGraphic(): Container {
    return null;
  }

  update(camera: Camera) {
    this.graphic.position = camera.xy(this.position);
  }
}
