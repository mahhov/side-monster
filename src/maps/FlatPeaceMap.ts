import {Map} from './Map.js';
import {Game} from '../Game.js';
import {Player} from '../entities/Player.js';
import {Vector} from '../util/Vector.js';
import {Tile} from '../entities/Tile.js';
import {PhysicsLayer} from '../physics/Physics.js';

export class FlatPeaceMap extends Map {
  private init(game: Game) {
    game.addPlayer(new Player(new Vector(.5), game.input));
    let width = .001;
    game.addEntity(new Tile(new Vector(0, 1 - width), new Vector(1, width), Tile.grassTexture), PhysicsLayer.PASSIVE); // floor
    game.addEntity(new Tile(new Vector(0, 0), new Vector(1, width), Tile.grassTexture), PhysicsLayer.PASSIVE); // ceiling
    game.addEntity(new Tile(new Vector(0, 0), new Vector(width, 1), Tile.grassTexture), PhysicsLayer.PASSIVE); // left wall
    game.addEntity(new Tile(new Vector(1 - width, 0), new Vector(width, 1), Tile.grassTexture), PhysicsLayer.PASSIVE); // right wall

    let size = new Vector(.05);
    [...Array(10)].forEach(() =>
      game.addEntity(new Tile(
        new Vector(Math.random(), Math.random()).subtract(size.scale(.5)),
        size, Tile.grassTexture), PhysicsLayer.PASSIVE));
  }

  override update(game: Game) {
    if (!this.timer)
      this.init(game);

    super.update(game);
  }
}
