import * as PIXI from 'pixi.js';
import {Vector} from '../util/Vector.js';
import {Ui} from './Ui.js';

export class Button extends Ui {
  private readonly coords: [number, number, number, number];
  private readonly outline: PIXI.Graphics;

  constructor(string: string, position: Vector, size: Vector) {
    super();
    this.coords = [...position.subtract(size.scale(.5)).array, ...size.array];

    this.outline = new PIXI.Graphics();
    this.hover = false;
    this.container.addChild(this.outline);

    let text = new PIXI.Text(string, {fill: 0xffffff});
    text.anchor.set(.5);
    text.position = position;
    this.container.addChild(text);

    this.container.eventMode = 'static';
    this.container.hitArea = new PIXI.Rectangle(...this.coords);
    this.container.on('pointerdown', () => {
      this.hover = false;
      this.emit('down');
    });
    this.container.on('pointerover', () => this.hover = true);
    this.container.on('pointerout', () => this.hover = false);
  }

  private set hover(hover: boolean) {
    this.outline.clear();
    this.outline.lineStyle(2, 0x333333);
    this.outline.beginFill(hover ? 0x33333 : 0x000000);
    this.outline.drawRect(...this.coords);
  }
}
