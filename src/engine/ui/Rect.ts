import * as PIXI from 'pixi.js';
import {Vector} from '../util/Vector.js';
import {Ui} from './Ui.js';

export class Rect extends Ui {

  constructor(position: Vector, size: Vector, color: PIXI.ColorSource) {
    super();
    let graphics = new PIXI.Graphics();
    graphics.beginFill(color);
    graphics.drawRect(...position.array, ...size.array);
    this.container.addChild(graphics);
  }
}
