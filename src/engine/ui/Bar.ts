import * as PIXI from 'pixi.js';
import {Vector} from '../util/Vector.js';
import {Ui} from './Ui.js';

export class Bar extends Ui {
  private readonly position: Vector;
  private readonly size: Vector;
  private readonly outlineColor: PIXI.ColorSource;
  private readonly bgColor: PIXI.ColorSource;
  private readonly fillColor: PIXI.ColorSource;
  private readonly graphics: PIXI.Graphics;

  constructor(position: Vector, size: Vector, outlineColor: PIXI.ColorSource, bgColor: PIXI.ColorSource, fillColor: PIXI.ColorSource) {
    super();
    this.position = position;
    this.size = size;
    this.outlineColor = outlineColor;
    this.bgColor = bgColor;
    this.fillColor = fillColor;
    this.graphics = new PIXI.Graphics();
    this.container.addChild(this.graphics);
    this.fill = 0;
  }

  set fill(ratio: number) {
    this.graphics.clear();
    this.graphics.lineStyle(2, this.outlineColor);
    this.graphics.beginFill(this.bgColor);
    this.graphics.drawRect(...this.position.array, ...this.size.array);
    this.graphics.beginFill(this.fillColor);
    this.graphics.drawRect(...this.position.array, ...this.size.multiply(new Vector(ratio, 1)).array);
  }
}
