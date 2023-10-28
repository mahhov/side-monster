import {Map} from './Map.js';
import {Game} from '../Game.js';
import {Player} from '../entities/Player.js';
import {Vector} from '../util/Vector.js';
import {Tile} from '../entities/Tile.js';
import {PhysicsLayer} from '../physics/Physics.js';

export class FlatPeaceMap extends Map {
  private init(game: Game) {
    game.addPlayer(new Player(new Vector(.5), game.input));
    let thickness = .01;
    this.addFloor(game, 0, 1 - thickness, 1, thickness, false);
    this.addFloor(game, 0, 0, 1, thickness, false);
    this.addFloor(game, 0, 0, thickness, 1, true);

    this.addFloor(game, 0, .95, 1, thickness, false);
    this.addFloor(game, .1, .8, .25, thickness, true);
    this.addFloor(game, .15, .35, .1, thickness, true);
    this.addFloor(game, .35, .65, .3, thickness, false);
    this.addFloor(game, .45, .5, .1, thickness, false);
  }

  addFloor(game: Game, left: number, top: number, width: number, height: number, symmetric: boolean) {
    let pos = new Vector(left, top);
    let size = new Vector(width, height);
    game.addEntity(new Tile(pos, size, Tile.grassTexture), PhysicsLayer.PASSIVE);
    if (symmetric)
      game.addEntity(new Tile(pos.flipX(1).subtract(new Vector(width, 0)), size, Tile.grassTexture), PhysicsLayer.PASSIVE);
  }

  override update(game: Game) {
    if (!this.timer)
      this.init(game);

    super.update(game);
  }
}
