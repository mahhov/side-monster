import * as PIXI from 'pixi.js';
import {Vector} from '../util/Vector.js';
import {Rect} from './Rect.js';
import {Ui} from './Ui.js';

export class Button extends Ui {
  private readonly bg: Rect;
  private readonly hoverBg: Rect;

  constructor(string: string, position: Vector, size: Vector) {
    super();

    this.bg = new Rect(position, size, '#fff', '#0000');
    this.hoverBg = new Rect(position, size, '#fff', '#444');
    this.hover = false;

    let text = new PIXI.Text(string, {fill: '#fff'});
    text.anchor.set(.5);
    text.position = position.add(size.scale(.5));
    this.container.addChild(text);

    this.container.eventMode = 'static';
    this.container.hitArea = new PIXI.Rectangle(...position.array, ...size.array);
    this.container.on('pointerdown', () => {
      this.hover = false;
      this.emit('down');
    });
    this.container.on('pointermove', event => this.emit('move', new Vector(event.screenX, event.screenY)));
    this.container.on('pointerover', () => this.hover = true);
    this.container.on('pointerout', () => {
      this.hover = false;
      this.emit('moveOut');
    });
  }

  private set hover(hover: boolean) {
    this.container.removeChild(hover ? this.bg.container : this.hoverBg.container);
    this.container.addChildAt(hover ? this.hoverBg.container : this.bg.container, 0);
  }
}
