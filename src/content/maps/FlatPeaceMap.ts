import {Player} from '../../engine/entities/Player.js';
import {Tile} from '../../engine/entities/Tile.js';
import {Game} from '../../engine/Game.js';
import {Map} from '../../engine/maps/Map.js';
import {rand} from '../../engine/util/util.js';
import {Vector} from '../../engine/util/Vector.js';
import {Archer} from '../entities/Archer.js';
import {JumpyVillager} from '../entities/JumpyVillager.js';
import {Spearman} from '../entities/Spearman.js';
import {Villager} from '../entities/Villager.js';

export class FlatPeaceMap extends Map {
  static readonly size = 3;

  protected override init(game: Game) {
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

    this.addVillager(game, 5);
    this.addJumpyVillager(game, 5);
    this.addSpearman(game, 5);
    this.addArcher(game, 5);

    // this.timer = 360 * 60;
  }

  override update(game: Game) {
    if (this.timer % 200 === 50) {
      this.addVillager(game, (this.timer + 50) / 100);
      this.addJumpyVillager(game, (this.timer + 50) / 400);
      this.addSpearman(game, (this.timer) / 500);
      this.addArcher(game, (this.timer) / 500);
    }

    super.update(game);
  }

  private addFloor(game: Game, left: number, top: number, width: number, height: number, symmetric: boolean) {
    let pos = new Vector(left, top);
    let size = new Vector(width, height);
    game.addEntity(new Tile(pos, size, Tile.grassTexturePath));
    if (symmetric)
      game.addEntity(new Tile(pos.flipX(FlatPeaceMap.size).subtract(new Vector(width, 0)), size, Tile.grassTexturePath));
  }

  private addVillager(game: Game, count: number) {
    [...Array(Math.floor(count))].forEach(() =>
      game.addEntity(new Villager(new Vector(rand(FlatPeaceMap.size), rand(FlatPeaceMap.size)))));
  }

  private addJumpyVillager(game: Game, count: number) {
    [...Array(Math.floor(count))].forEach(() =>
      game.addEntity(new JumpyVillager(new Vector(rand(FlatPeaceMap.size), rand(FlatPeaceMap.size)))));
  }

  private addSpearman(game: Game, count: number) {
    [...Array(Math.floor(count))].forEach(() =>
      game.addEntity(new Spearman(new Vector(rand(FlatPeaceMap.size), rand(FlatPeaceMap.size)))));
  }

  private addArcher(game: Game, count: number) {
    [...Array(Math.floor(count))].forEach(() =>
      game.addEntity(new Archer(new Vector(rand(FlatPeaceMap.size), rand(FlatPeaceMap.size)))));
  }
}
