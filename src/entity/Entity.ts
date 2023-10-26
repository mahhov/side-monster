import {Vector} from '../util/Vector.js';
import {Container} from 'pixi.js';
import {Camera} from '../graphics/Camera.js';

export class Entity {
  readonly graphic: Container;
  protected readonly position: Vector = new Vector();
  protected readonly size: Vector = new Vector();
  protected readonly rotation: Vector = new Vector();

  constructor() {
    this.graphic = (this.constructor as typeof Entity).createGraphic();
  }

  static createGraphic(): Container {
    return null;
  }

  update(camera: Camera) {
    this.graphic.position = camera.xy(this.position);
  }
}
