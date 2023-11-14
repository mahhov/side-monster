import * as PIXI from 'pixi.js';
import {Vector} from '../util/Vector.js';
import {Ui} from './Ui.js';

export class Rect extends Ui {
  private readonly outlineColor: PIXI.ColorSource;
  private readonly fillColor: PIXI.ColorSource;
  private readonly graphics: PIXI.Graphics;

  constructor(position: Vector, size: Vector, outlineColor: PIXI.ColorSource, fillColor: PIXI.ColorSource = outlineColor) {
    super();
    this.outlineColor = outlineColor;
    this.fillColor = fillColor;
    this.graphics = new PIXI.Graphics();
    this.container.addChild(this.graphics);
    this.position = position;
    this.size = size;
  }

  set position(position: Vector) {
    this.container.position = position;
  }

  set size(size: Vector) {
    this.graphics.clear();
    this.graphics.lineStyle(.002, this.outlineColor);
    this.graphics.beginFill(this.fillColor);
    this.graphics.drawRoundedRect(0, 0, ...size.array, .003);
    this.container.addChild(this.graphics);
  }
}
