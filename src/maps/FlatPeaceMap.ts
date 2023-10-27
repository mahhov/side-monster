import {Map} from './Map.js';
import {Game} from '../Game.js';
import {Player} from '../entities/Player.js';
import {Vector} from '../util/Vector.js';
import {Tile} from '../entities/Tile.js';

export class FlatPeaceMap extends Map {
  private init(game: Game) {
    game.addPlayer(new Player(new Vector(.5), game.input!));
    game.addEntity(new Tile(new Vector(.1, .8), new Vector(.8, .1), Tile.grassTexture));
  }

  override update(game: Game) {
    if (!this.timer)
      this.init(game);

    super.update(game);
  }
}
