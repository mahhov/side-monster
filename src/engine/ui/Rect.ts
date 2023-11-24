import * as PIXI from 'pixi.js';
import {Vector} from '../util/Vector.js';
import {Ui} from './Ui.js';

export class Rect extends Ui {
  private size_: Vector;
  private readonly outlineColor: PIXI.ColorSource;
  private fillColor_: PIXI.ColorSource;
  private readonly graphics: PIXI.Graphics;

  constructor(position: Vector, size: Vector, outlineColor: PIXI.ColorSource, fillColor: PIXI.ColorSource = outlineColor) {
    super();
    this.position = position;
    this.size_ = size;
    this.outlineColor = outlineColor;
    this.fillColor_ = fillColor;
    this.graphics = new PIXI.Graphics();
    this.container.addChild(this.graphics);
    this.refresh();
  }

  set position(position: Vector) {
    this.container.position = position;
  }

  set size(size: Vector) {
    this.size_ = size;
    this.refresh();
  }

  set fillColor(fillColor: PIXI.ColorSource) {
    this.fillColor_ = fillColor;
    this.refresh();
  }

  private refresh() {
    this.graphics.clear();
    this.graphics.lineStyle(.002, this.outlineColor);
    this.graphics.beginFill(this.fillColor_);
    this.graphics.drawRoundedRect(0, 0, ...this.size_.array, .003);
  }
}
