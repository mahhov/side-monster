import {Vector} from '../util/Vector.js';
import {Container} from 'pixi.js';
import {Camera} from '../graphics/Camera.js';

export class Entity {
  readonly graphic: Container;
  protected position: Vector;
  protected size: Vector = new Vector();
  protected rotation: Vector = new Vector();

  constructor(position: Vector) {
    this.position = position;
    this.graphic = (this.constructor as typeof Entity).createGraphic();
  }

  static createGraphic(): Container {
    return null;
  }

  update(camera: Camera) {
    this.graphic.position = camera.xy(this.position);
  }
}
