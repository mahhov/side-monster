import {Tile} from '../../engine/entities/Tile.js';
import {Game} from '../../engine/game/Game.js';
import {Map} from '../../engine/maps/Map.js';
import {rand} from '../../engine/util/util.js';
import {Vector} from '../../engine/util/Vector.js';
import {Archer} from '../entities/Archer.js';
import {JumpyVillager} from '../entities/JumpyVillager.js';
import {Player} from '../entities/Player.js';
import {Spearman} from '../entities/Spearman.js';
import {Villager} from '../entities/Villager.js';

export class FlatPeaceMap extends Map {
  private static readonly grassTexturePath = '../../resources/images/green.png';
  private static readonly size = new Vector(3, 3);

  static get randPosition() {
    return FlatPeaceMap.size.multiply(new Vector(rand(), rand()));
  }

  protected override init(game: Game) {
    game.addPlayer(new Player(FlatPeaceMap.size.scale(.5), game));

    let thickness = .01;
    let thicknessV = new Vector(.01);
    this.addFloorV(game, FlatPeaceMap.size.subtract(thicknessV).setX(0), FlatPeaceMap.size.setY(thicknessV.y), false); // floor
    this.addFloorV(game, new Vector(), FlatPeaceMap.size.setY(thicknessV.y), false); // ceiling
    this.addFloorV(game, new Vector(), FlatPeaceMap.size.setX(thicknessV.x), true);

    this.addFloor(game, 0, .95 * FlatPeaceMap.size.x, FlatPeaceMap.size.y, thickness, false);
    this.addFloor(game, .1 * FlatPeaceMap.size.x, .8 * FlatPeaceMap.size.y, .25 * FlatPeaceMap.size.x, thickness, true);
    this.addFloor(game, .15 * FlatPeaceMap.size.x, .35 * FlatPeaceMap.size.y, .1 * FlatPeaceMap.size.x, thickness, true);
    this.addFloor(game, .35 * FlatPeaceMap.size.x, .65 * FlatPeaceMap.size.y, .3 * FlatPeaceMap.size.x, thickness, false);
    this.addFloor(game, .45 * FlatPeaceMap.size.x, .5 * FlatPeaceMap.size.y, .1 * FlatPeaceMap.size.x, thickness, false);

    this.addVillager(game, 0);
    this.addJumpyVillager(game, 0);
    this.addSpearman(game, 0);
    this.addArcher(game, 0);

    // this.timer = 360 * 60;
  }

  override update(game: Game) {
    if (this.timer.value % 200 === 50) {
      this.addVillager(game, (this.timer.value + 50) / 300);
      this.addJumpyVillager(game, (this.timer.value + 50) / 600);
      this.addSpearman(game, (this.timer.value) / 1000);
      this.addArcher(game, (this.timer.value) / 1000);
    }

    super.update(game);
  }

  private addFloor(game: Game, left: number, top: number, width: number, height: number, symmetric: boolean) {
    let pos = new Vector(left, top);
    let size = new Vector(width, height);
    game.addEntity(new Tile(pos, size, FlatPeaceMap.grassTexturePath));
    if (symmetric)
      game.addEntity(new Tile(pos.flipX(FlatPeaceMap.size.x).subtract(new Vector(width, 0)), size, FlatPeaceMap.grassTexturePath));
  }

  private addFloorV(game: Game, topLeft: Vector, size: Vector, symmetric: boolean) {
    game.addEntity(new Tile(topLeft, size, FlatPeaceMap.grassTexturePath));
    if (symmetric)
      game.addEntity(new Tile(topLeft.flipX(FlatPeaceMap.size.x).subtract(size.setY(0)), size, FlatPeaceMap.grassTexturePath));
  }

  private addVillager(game: Game, count: number) {
    [...Array(Math.floor(count))].forEach(() =>
      game.addEntity(new Villager(FlatPeaceMap.randPosition)));
  }

  private addJumpyVillager(game: Game, count: number) {
    [...Array(Math.floor(count))].forEach(() =>
      game.addEntity(new JumpyVillager(FlatPeaceMap.randPosition)));
  }

  private addSpearman(game: Game, count: number) {
    [...Array(Math.floor(count))].forEach(() =>
      game.addEntity(new Spearman(FlatPeaceMap.randPosition)));
  }

  private addArcher(game: Game, count: number) {
    [...Array(Math.floor(count))].forEach(() =>
      game.addEntity(new Archer(FlatPeaceMap.randPosition)));
  }
}
