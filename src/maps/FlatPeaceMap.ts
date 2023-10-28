import {Map} from './Map.js';
import {Game} from '../Game.js';
import {Player} from '../entities/Player.js';
import {Vector} from '../util/Vector.js';
import {Tile} from '../entities/Tile.js';
import {PhysicsLayer} from '../physics/Physics.js';
import {Monster} from '../entities/Monster.js';
import {rand} from '../util/util.js';

export class FlatPeaceMap extends Map {
  static readonly size = 3;

  private init(game: Game) {
    game.addPlayer(new Player(new Vector(.5 * FlatPeaceMap.size)));

    let thickness = .01;
    this.addFloor(game, 0, FlatPeaceMap.size - thickness, FlatPeaceMap.size, thickness, false); // floor
    this.addFloor(game, 0, 0, FlatPeaceMap.size, thickness, false); // ceiling
    this.addFloor(game, 0, 0, thickness, FlatPeaceMap.size, true); // walls

    this.addFloor(game, 0, .95 * FlatPeaceMap.size, FlatPeaceMap.size, thickness, false);
    this.addFloor(game, .1 * FlatPeaceMap.size, .8 * FlatPeaceMap.size, .25 * FlatPeaceMap.size, thickness, true);
    this.addFloor(game, .15 * FlatPeaceMap.size, .35 * FlatPeaceMap.size, .1 * FlatPeaceMap.size, thickness, true);
    this.addFloor(game, .35 * FlatPeaceMap.size, .65 * FlatPeaceMap.size, .3 * FlatPeaceMap.size, thickness, false);
    this.addFloor(game, .45 * FlatPeaceMap.size, .5 * FlatPeaceMap.size, .1 * FlatPeaceMap.size, thickness, false);

    this.addMonster(game, 400);
  }

  private addFloor(game: Game, left: number, top: number, width: number, height: number, symmetric: boolean) {
    let pos = new Vector(left, top);
    let size = new Vector(width, height);
    game.addEntity(new Tile(pos, size, Tile.grassTexture), PhysicsLayer.PASSIVE);
    if (symmetric)
      game.addEntity(new Tile(pos.flipX(FlatPeaceMap.size).subtract(new Vector(width, 0)), size, Tile.grassTexture), PhysicsLayer.PASSIVE);
  }

  private addMonster(game: Game, count: number) {
    [...Array(Math.ceil(count))].forEach(() =>
      game.addEntity(new Monster(new Vector(rand(FlatPeaceMap.size), rand(FlatPeaceMap.size))), PhysicsLayer.HOSTILE_UNIT));
  }

  override update(game: Game) {
    if (!this.timer)
      this.init(game);

    if (this.timer % 200 === 50)
      this.addMonster(game, this.timer / 100);

    super.update(game);
  }
}
