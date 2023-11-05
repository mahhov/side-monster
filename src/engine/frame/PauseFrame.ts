import {controls} from '../input/Control.js';
import {Input} from '../input/Input.js';
import {Vector} from '../util/Vector.js';
import {Frame} from './Frame.js';

export class PauseFrame extends Frame {
  constructor(input: Input, screenSize: Vector) {
    super(input);
  }

  override update() {
    if (controls.unpause.get(this.input))
      this.emit('pause');
  }
}
