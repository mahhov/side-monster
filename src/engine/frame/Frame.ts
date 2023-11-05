import * as PIXI from 'pixi.js';
import {Input} from '../input/Input.js';
import {Emitter} from '../util/Emitter.js';

export abstract class Frame extends Emitter {
  protected readonly input: Input;
  readonly frameStage: PIXI.Container = new PIXI.Container;

  constructor(input: Input) {
    super();
    this.input = input;
  }

  abstract update(): void;
}
