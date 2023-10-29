import {Vector} from '../util/Vector.js';

export enum Side {
  LEFT,
  TOP,
  RIGHT,
  BOTTOM,
}

export enum Orientation {
  HORIZONTAL,
  VERTICAL
}

export enum Corner {
  TOP_LEFT,
  TOP_RIGHT,
  BOTTOM_RIGHT,
  BOTTOM_LEFT,
}

export type Line = [Vector, Vector];

export class Rect {
  private readonly center: Vector;
  private readonly size: Vector;
  topLeft_?: Vector;
  bottomRight_?: Vector;

  constructor(center: Vector, size: Vector) {
    this.center = center;
    this.size = size;
  }

  get topLeft() {
    return this.topLeft_ ||= this.center.subtract(this.size.scale(.5));
  }

  get bottomRight() {
    return this.bottomRight_ ||= this.topLeft.add(this.size);
  }

  get array(): [number, number, number, number] {
    return [...this.topLeft.array, ...this.bottomRight.array];
  }

  static getOppositeSide(side: Side): Side {
    return (side + 2) % 4;
  }

  static getSideOrientation(side: Side): Orientation {
    switch (side) {
      case Side.LEFT:
      case Side.RIGHT:
        return Orientation.VERTICAL;
      case Side.TOP:
      case Side.BOTTOM:
        return Orientation.HORIZONTAL;
    }
  }

  getEdge(side: Side): number {
    return this.array[side];
  }

  getCorner(corner: Corner): Vector {
    switch (corner) {
      case Corner.TOP_LEFT:
        return this.topLeft;
      case Corner.TOP_RIGHT:
        return this.topLeft.setX(this.bottomRight.x);
      case Corner.BOTTOM_RIGHT:
        return this.bottomRight;
      case Corner.BOTTOM_LEFT:
        return this.topLeft.setY(this.bottomRight.y);
    }
  }

  getLine(side: Side): Line {
    switch (side) {
      case Side.LEFT:
        return [this.getCorner(Corner.TOP_LEFT), this.getCorner(Corner.BOTTOM_LEFT)];
      case Side.TOP:
        return [this.getCorner(Corner.TOP_LEFT), this.getCorner(Corner.TOP_RIGHT)];
      case Side.RIGHT:
        return [this.getCorner(Corner.TOP_RIGHT), this.getCorner(Corner.BOTTOM_RIGHT)];
      case Side.BOTTOM:
        return [this.getCorner(Corner.BOTTOM_LEFT), this.getCorner(Corner.BOTTOM_RIGHT)];
    }
  }
}
