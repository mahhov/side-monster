import * as PIXI from 'pixi.js';
import {Vector} from '../util/Vector.js';
import {Rect} from './Rect.js';
import {Ui} from './Ui.js';

export class Button extends Ui {
  private readonly bg: Rect;
  private readonly hoverBg: Rect;

  constructor(string: string, center: Vector, size: Vector) {
    super();

    let topLeft = center.subtract(size.scale(.5));

    this.bg = new Rect(topLeft, size, '#fff', '#0000');
    this.hoverBg = new Rect(topLeft, size, '#fff', '#444');
    this.hover = false;

    let text = new PIXI.Text(string, {fill: '#fff'});
    text.anchor.set(.5);
    text.position = center;
    this.container.addChild(text);

    this.container.eventMode = 'static';
    this.container.hitArea = new PIXI.Rectangle(...topLeft.array, ...size.array);
    this.container.on('pointerdown', () => {
      this.hover = false;
      this.emit('down');
    });
    this.container.on('pointerover', () => this.hover = true);
    this.container.on('pointerout', () => this.hover = false);
  }

  private set hover(hover: boolean) {
    this.container.removeChild(hover ? this.bg.container : this.hoverBg.container);
    this.container.addChildAt(hover ? this.hoverBg.container : this.bg.container, 0);
  }
}
