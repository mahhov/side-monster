import {Encounter} from '../../content/data/Encounter.js';
import {PlayerData} from '../../content/data/PlayerData.js';
import {controls} from '../../content/input/Control.js';
import {Game} from '../game/Game.js';
import {Input} from '../input/Input.js';
import {Vector} from '../util/Vector.js';
import {Frame} from './Frame.js';

export class GameFrame extends Frame {
  private game?: Game;

  init(input: Input, playerData: PlayerData, screenSize: Vector, encounter: Encounter) {
    this.container.removeChildren();
    this.game = new Game(input, playerData, this.container, screenSize, encounter);
  }

  override update(input: Input) {
    if (controls.pause.get(input))
      this.emit('pause');
    else
      this.game!.update();
  }
}
