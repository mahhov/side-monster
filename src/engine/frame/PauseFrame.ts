import * as PIXI from 'pixi.js';
import {controls} from '../input/Control.js';
import {Input} from '../input/Input.js';
import {Vector} from '../util/Vector.js';
import {Frame} from './Frame.js';

export class PauseFrame extends Frame {
  private readonly input: Input;

  constructor(input: Input, stage: PIXI.Container, screenSize: Vector) {
    super();
    this.input = input;
  }

  override update() {
    if (controls.unpause.get(this.input))
      this.emit('pause');
  }
}
