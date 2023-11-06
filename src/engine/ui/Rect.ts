import * as PIXI from 'pixi.js';
import {Vector} from '../util/Vector.js';
import {Ui} from './Ui.js';

export class Rect extends Ui {
  constructor(position: Vector, size: Vector, outlineColor: PIXI.ColorSource, fillColor: PIXI.ColorSource = outlineColor) {
    super();
    let graphics = new PIXI.Graphics();
    graphics.lineStyle(2, outlineColor);
    graphics.beginFill(fillColor);
    graphics.drawRoundedRect(0, 0, ...size.array, 3);
    this.container.addChild(graphics);
    this.container.position = position;
  }
}
