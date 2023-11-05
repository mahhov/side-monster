import * as PIXI from 'pixi.js';
import {Input} from '../input/Input.js';
import {Emitter} from '../util/Emitter.js';

export abstract class Ui extends Emitter {
  readonly container: PIXI.Container = new PIXI.Container();

  update(input: Input) {
    /* override */
  }
}
