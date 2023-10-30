import {clamp} from './util.js';

export class Vector {
  x: number;
  y: number;

  constructor(x: number = 0, y: number = x) {
    this.x = x;
    this.y = y;
  }

  get array(): [number, number] {
    return [this.x, this.y];
  }

  get copy() {
    return new Vector(this.x, this.y);
  }

  setX(x: number) {
    this.x = x;
    return this;
  }

  setY(y: number) {
    this.y = y;
    return this;
  }

  add(v: Vector) {
    this.x += v.x;
    this.y += v.y;
    return this;
  }

  subtract(v: Vector) {
    this.x -= v.x;
    this.y -= v.y;
    return this;
  }

  flipX(x: number) {
    return this.setX(x - this.x);
  }

  flipY(y: number) {
    return this.setY(y - this.y);
  }

  multiply(v: Vector) {
    this.x *= v.x;
    this.y *= v.y;
    return this;
  }

  divide(v: Vector) {
    this.x /= v.x;
    this.y /= v.y;
    return this;
  }

  scale(scale: number) {
    this.x *= scale;
    this.y *= scale;
    return this;
  }

  clamp(min: Vector, max: Vector) {
    this.x = clamp(this.x, min.x, max.x);
    this.y = clamp(this.y, min.y, max.y);
    return this;
  }

  // Transforms from coordinate system to another. Canvas <-> grid coordinates.
  transform(
    oldOrigin: Vector, oldSize: Vector, newOrigin: Vector, newSize: Vector) {
    return this.subtract(oldOrigin)
      .transformScale(oldSize, newSize)
      .add(newOrigin);
  }

  transformScale(oldSize: Vector, newSize: Vector) {
    return this.divide(oldSize).multiply(newSize);
  }
}
