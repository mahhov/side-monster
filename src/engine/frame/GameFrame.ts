import {Encounter} from '../../content/data/Encounter.js';
import {PlayerData} from '../../content/data/PlayerData.js';
import {controls} from '../../content/input/Control.js';
import {Game} from '../game/Game.js';
import {Input} from '../input/Input.js';
import {Frame} from './Frame.js';

export class GameFrame extends Frame {
  game?: Game;

  init(input: Input, playerData: PlayerData, encounter: Encounter) {
    this.container.removeChildren();
    this.game = new Game(input, playerData.statSet, this.container, encounter);
    this.game.addListener('pause', () => this.emit('pause'));
    this.game.addListener('extractionPoint', () => this.emit('extractionPoint'));
  }

  override update(input: Input) {
    if (controls.pause.get(input))
      this.emit('pause');
    else
      this.game!.update();
  }
}
