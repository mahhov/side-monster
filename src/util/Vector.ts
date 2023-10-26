let clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), max);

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
    return this.add(v.negate());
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

  negate() {
    return this.scale(-1);
  }

  // Useful because the canvas coordinates has y=0 at the top, but grid
  // coordinates has y=0 at the bottom.
  invertY(maxY: number) {
    return this.setY(maxY - this.y);
  }

  magnitudeSqr() {
    return this.x ** 2 + this.y ** 2;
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
