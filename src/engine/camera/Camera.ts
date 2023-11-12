import {Entity} from '../entities/Entity.js';
import {Vector} from '../util/Vector.js';

export class Camera extends Entity {
  protected worldOrigin: Vector;
  protected worldSize: Vector;
  private readonly renderSize: Vector;

  constructor(worldOrigin: Vector, worldSize: Vector, renderSize: Vector) {
    super();
    this.worldOrigin = worldOrigin;
    this.worldSize = worldSize;
    this.renderSize = renderSize;
  }

  static createUiCamera(renderSize: Vector) {
    return new Camera(new Vector(), new Vector(1), renderSize);
  }

  // Converts world coordinates to canvas coordinates. E.g. [1, 1] -> [600, 600].
  xy(v: Vector) {
    return v.transform(this.worldOrigin, this.worldSize, new Vector(), this.renderSize);
  }

  // Converts world distances to canvas distances. E.g. [1, 1] -> [600, 600].
  wh(v: Vector): Vector {
    return v.transformScale(this.worldSize, this.renderSize);
  }

  // Converts canvas coordinates to world coordinates. E.g. [600, 600] -> [1, 1].
  invXy(v: Vector): Vector {
    return v.transform(new Vector(), this.renderSize, this.worldOrigin, this.worldSize);
  }

  // Converts canvas distances to world distances. E.g. [600, 600] -> [1, 1].
  invWh(v: Vector): Vector {
    return v.transformScale(this.renderSize, this.worldSize);
  };

  uiXy(v: Vector) {
    return v.transformScale(new Vector(1), this.renderSize);
  }
}
