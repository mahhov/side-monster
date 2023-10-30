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
  private cornerTopLeft_?: Vector;
  private cornerTopRight_?: Vector;
  private cornerBottomRight_?: Vector;
  private cornerBottomLeft_?: Vector;
  private lineLeft_?: Line;
  private lineTop_?: Line;
  private lineRight_?: Line;
  private lineBottom_?: Line;

  constructor(center: Vector, size: Vector) {
    this.center = center;
    this.size = size;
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
    switch (side) {
      case Side.LEFT:
        return this.center.x - this.size.x / 2;
      case Side.RIGHT:
        return this.center.x + this.size.x / 2;
      case Side.TOP:
        return this.center.y - this.size.y / 2;
      case Side.BOTTOM:
        return this.center.y + this.size.y / 2;
    }
  }

  getCorner(corner: Corner): Vector {
    switch (corner) {
      case Corner.TOP_LEFT:
        return this.cornerTopLeft_ ||= new Vector(this.getEdge(Side.LEFT), this.getEdge(Side.TOP));
      case Corner.TOP_RIGHT:
        return this.cornerTopRight_ ||= new Vector(this.getEdge(Side.RIGHT), this.getEdge(Side.TOP));
      case Corner.BOTTOM_RIGHT:
        return this.cornerBottomRight_ ||= new Vector(this.getEdge(Side.RIGHT), this.getEdge(Side.BOTTOM));
      case Corner.BOTTOM_LEFT:
        return this.cornerBottomLeft_ ||= new Vector(this.getEdge(Side.LEFT), this.getEdge(Side.BOTTOM));
    }
  }

  getLine(side: Side): Line {
    switch (side) {
      case Side.LEFT:
        return this.lineLeft_ ||= [this.getCorner(Corner.TOP_LEFT), this.getCorner(Corner.BOTTOM_LEFT)];
      case Side.TOP:
        return this.lineTop_ ||= [this.getCorner(Corner.TOP_LEFT), this.getCorner(Corner.TOP_RIGHT)];
      case Side.RIGHT:
        return this.lineRight_ ||= [this.getCorner(Corner.TOP_RIGHT), this.getCorner(Corner.BOTTOM_RIGHT)];
      case Side.BOTTOM:
        return this.lineBottom_ ||= [this.getCorner(Corner.BOTTOM_LEFT), this.getCorner(Corner.BOTTOM_RIGHT)];
    }
  }
}
