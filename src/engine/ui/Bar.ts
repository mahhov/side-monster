import * as PIXI from 'pixi.js';
import {Vector} from '../util/Vector.js';
import {Rect} from './Rect.js';
import {Ui} from './Ui.js';

export class Bar extends Ui {
  private readonly backgroundRect: Rect;
  private readonly fillRect: Rect;

  constructor(position: Vector, size: Vector, outlineColor: PIXI.ColorSource, bgColor: PIXI.ColorSource, fillColor: PIXI.ColorSource) {
    super();
    this.backgroundRect = new Rect(new Vector(), size, outlineColor, bgColor);
    this.container.addChild(this.backgroundRect.container);
    this.fillRect = new Rect(new Vector(), size, outlineColor, fillColor);
    this.container.addChild(this.fillRect.container);
    this.container.position = position;
    this.fill = 0;
  }

  set fill(ratio: number) {
    this.fillRect.container.scale.x = ratio;
  }
}
