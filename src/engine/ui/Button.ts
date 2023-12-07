import * as PIXI from 'pixi.js';
import {Vector} from '../util/Vector.js';
import {Rect} from './Rect.js';
import {TextUi} from './TextUi.js';
import {Ui} from './Ui.js';

export enum ButtonState {
  UP,
  HOVER,
  DOWN
}

export class Button extends Ui {
  private static readonly upColor = '#000';
  private static readonly disabledColor = '#222';
  private static readonly hoverColor = '#444';
  private static readonly downColor = '#888';

  private enabled_: boolean = true;
  private state_!: ButtonState;
  protected readonly position: Vector;
  protected readonly size: Vector;
  private readonly bg: Rect;
  private readonly text: TextUi;

  constructor(string: string, position: Vector, size: Vector, style: Partial<PIXI.TextStyle> = {fill: '#fff'}) {
    super();
    this.position = position;
    this.size = size;

    this.bg = new Rect(position, size, '#fff', Button.upColor);
    this.container.addChild(this.bg.container);

    this.text = new TextUi(string, position.add(size.scale(.5)), new Vector(.5), style);
    this.container.addChild(this.text.container);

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
    this.container.on('pointermove', () => this.emit('hover'));
    this.container.on('pointerout', () => {
      this.state = ButtonState.UP;
      this.emit('hoverEnd');
    });

    this.state = ButtonState.UP;
  }

  set state(state: ButtonState) {
    this.state_ = state;
    if (this.enabled_) {
      switch (state) {
        case ButtonState.UP:
          this.bg.fillColor = Button.upColor;
          break;
        case ButtonState.HOVER:
          this.bg.fillColor = Button.hoverColor;
          break;
        case ButtonState.DOWN:
          this.bg.fillColor = Button.downColor;
          break;
      }
    } else
      this.bg.fillColor = Button.disabledColor;
  }

  set string(string: string) {
    this.text.string = string;
  }

  set enabled(enabled: boolean) {
    this.enabled_ = enabled;
    this.state = ButtonState.UP;
    this.container.eventMode = enabled ? 'static' : 'none';
  }
}
