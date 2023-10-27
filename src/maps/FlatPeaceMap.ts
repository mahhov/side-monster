import {Map} from './Map.js';
import {Game} from '../Game.js';
import {Player} from '../entities/Player.js';
import {Vector} from '../util/Vector.js';

export class FlatPeaceMap extends Map {
  private initiated: boolean = false;

  override update(game: Game) {
    if (!this.initiated) {
      this.initiated = true;
      game.addPlayer(new Player(new Vector(.5), game.input!));
    }
  }
}
