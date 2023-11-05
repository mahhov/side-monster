import * as PIXI from 'pixi.js';
import {Game} from '../Game.js';
import {controls} from '../input/Control.js';
import {Input} from '../input/Input.js';
import {Map} from '../maps/Map.js';
import {Vector} from '../util/Vector.js';
import {Frame} from './Frame.js';

export class GameFrame extends Frame {
  private readonly input: Input;
  private readonly game: Game;

  constructor(input: Input, stage: PIXI.Container, screenSize: Vector, MapClass: typeof Map) {
    super();
    this.input = input;
    this.game = new Game(input, stage, screenSize, MapClass);
  }

  override update() {
    if (controls.pause.get(this.input))
      this.emit('pause');
    else
      this.game.update();
  }
}
