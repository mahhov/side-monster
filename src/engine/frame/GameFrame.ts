import {Game} from '../Game.js';
import {controls} from '../input/Control.js';
import {Input} from '../input/Input.js';
import {Map} from '../maps/Map.js';
import {Vector} from '../util/Vector.js';
import {Frame} from './Frame.js';

export class GameFrame extends Frame {
  private readonly game: Game;

  constructor(input: Input, screenSize: Vector, MapClass: typeof Map) {
    super(input);
    this.game = new Game(input, this.frameStage, screenSize, MapClass);
  }

  override update() {
    if (controls.pause.get(this.input))
      this.emit('pause');
    else
      this.game.update();
  }
}
