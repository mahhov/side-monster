import * as PIXI from 'pixi.js';
import {Vector} from '../util/Vector.js';
import {Rect} from './Rect.js';
import {Ui} from './Ui.js';

export enum ButtonState {
  UP,
  HOVER,
  DOWN
}

export class Button extends Ui {
  protected readonly position: Vector;
  protected readonly size: Vector;
  private readonly upBg: Rect;
  private readonly hoverBg: Rect;
  private readonly downBg: Rect;
  private state_: ButtonState = ButtonState.UP;

  constructor(string: string, position: Vector, size: Vector) {
    super();
    this.position = position;
    this.size = size;

    this.upBg = new Rect(position, size, '#fff', '#0000');
    this.hoverBg = new Rect(position, size, '#fff', '#444');
    this.downBg = new Rect(position, size, '#fff', '#888');
    this.state = ButtonState.UP;

    let text = new PIXI.Text(string, {fill: '#fff'});
    text.anchor.set(.5);
    text.position = position.add(size.scale(.5));
    this.container.addChild(text);

    this.container.eventMode = 'static';
    this.container.hitArea = new PIXI.Rectangle(...position.array, ...size.array);
    this.container.on('pointerdown', () => this.state = ButtonState.DOWN);
    this.container.on('pointerup', e => {
      let clicked = this.state_ === ButtonState.DOWN;
      this.state = ButtonState.HOVER;
      if (clicked)
        this.emit('click', !!e.button);
    });
    this.container.on('pointerover', () => this.state = ButtonState.HOVER);
    this.container.on('pointermove', e => this.emit('hover', new Vector(e.screenX, e.screenY)));
    this.container.on('pointerout', () => {
      this.state = ButtonState.UP;
      this.emit('hoverEnd');
    });
  }

  set state(state: ButtonState) {
    this.state_ = state;
    this.container.removeChild(this.upBg.container, this.hoverBg.container, this.downBg.container);
    let bg;
    switch (state) {
      case ButtonState.UP:
        bg = this.upBg;
        break;
      case ButtonState.HOVER:
        bg = this.hoverBg;
        break;
      case ButtonState.DOWN:
        bg = this.downBg;
        break;
    }
    this.container.addChildAt(bg.container, 0);
  }

  set enabled(enabled: boolean) {
    this.state = ButtonState.UP;
    this.container.eventMode = enabled ? 'static' : 'none';
  }
}
