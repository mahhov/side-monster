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

  get negate() {
    return this.scale(-1);
  }

  get transpose() {
    return new Vector(this.y, this.x);
  }

  get magnitudeSqr() {
    return this.x ** 2 + this.y ** 2;
  }

  get magnitude() {
    return this.magnitudeSqr ** .5;
  }

  get unit() {
    return this.scale(1 / this.magnitude);
  }

  get zero() {
    return !this.x && !this.y;
  }

  get rotation() {
    return Math.atan2(this.y, this.x);
  }

  setX(x: number) {
    return new Vector(x, this.y);
  }

  setY(y: number) {
    return new Vector(this.x, y);
  }

  add(v: Vector) {
    return new Vector(this.x + v.x, this.y + v.y);
  }

  subtract(v: Vector) {
    return this.add(v.negate);
  }

  flipX(x: number) {
    return this.setX(x - this.x);
  }

  flipY(y: number) {
    return this.setY(y - this.y);
  }

  multiply(v: Vector) {
    return new Vector(this.x * v.x, this.y * v.y);
  }

  divide(v: Vector) {
    return new Vector(this.x / v.x, this.y / v.y);
  }

  scale(scale: number) {
    return this.multiply(new Vector(scale));
  }

  ratio(v: Vector) {
    return this.transpose.divide(v.transpose).multiply(v).clamp(new Vector(), this);
  }

  clamp(min: Vector, max: Vector) {
    return new Vector(clamp(this.x, min.x, max.x), clamp(this.y, min.y, max.y));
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
