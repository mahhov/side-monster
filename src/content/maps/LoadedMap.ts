import {Tile} from '../../engine/entities/Tile.js';
import {Game} from '../../engine/Game.js';
import {Map} from '../../engine/maps/Map.js';
import {rand, randInt} from '../../engine/util/util.js';
import {Vector} from '../../engine/util/Vector.js';
import {Archer} from '../entities/Archer.js';
import {JumpyVillager} from '../entities/JumpyVillager.js';
import {Player} from '../entities/Player.js';
import {Spearman} from '../entities/Spearman.js';
import {Villager} from '../entities/Villager.js';
import {Chunk, MapFileLoader, TileType} from './MapFileLoader.js';

type Layout = Chunk[][][];

let scale = new Vector(.05);

export class LoadedMap extends Map {
  private static readonly grassTexturePath = '../../resources/images/green.png';
  private scaledSize?: Vector;

  private get randPosition() {
    return this.scaledSize!.multiply(new Vector(rand(), rand()));
  }

  private static flip(chunk: Chunk) {
    return chunk.map(row => row.map((_, i) => row[row.length - 1 - i]));
  }

  protected override async init(game: Game) {
    let chunk1 = await MapFileLoader.get('../../resources/maps/map1.csv');
    let chunk2 = await MapFileLoader.get('../../resources/maps/map2.csv');
    let chunk3 = await MapFileLoader.get('../../resources/maps/map3.csv');
    let chunk4 = await MapFileLoader.get('../../resources/maps/map4.csv');
    let chunkArray = [chunk1, chunk2, chunk3, chunk4].flatMap(chunk => [chunk, LoadedMap.flip(chunk)]);
    let layout: Layout = [
      [chunkArray, chunkArray, chunkArray, chunkArray],
      [chunkArray, chunkArray, chunkArray, chunkArray],
      [chunkArray, chunkArray, chunkArray, chunkArray],
      [chunkArray, chunkArray, chunkArray, chunkArray],
    ];

    let layoutSize = new Vector(layout[0].length, layout.length);
    let chunkSize = new Vector(layout[0][0][0][0].length, layout[0][0][0].length);
    layout
      .map(row => row.map(chunks => chunks[randInt(chunks.length)]))
      .forEach((row, y) => row.forEach((chunk, x) => this.initChunk(game, chunk, new Vector(x, y).multiply(chunkSize))));

    this.scaledSize = layoutSize.multiply(chunkSize).multiply(scale);
    this.addFloorV(game, this.scaledSize.subtract(scale).setX(0), this.scaledSize.setY(scale.y)); // floor
    this.addFloorV(game, new Vector(), this.scaledSize.setY(scale.y)); // ceiling
    this.addFloorV(game, new Vector(), this.scaledSize.setX(scale.x)); // left wall
    this.addFloorV(game, this.scaledSize.setY(0), this.scaledSize.setX(scale.x)); // right wall

    game.addPlayer(new Player(this.scaledSize.scale(.5)));
  }

  override update(game: Game) {
    if (this.scaledSize && this.timer.value % 200 === 50) {
      this.addVillager(game, (this.timer.value + 50) / 300);
      this.addJumpyVillager(game, (this.timer.value + 50) / 600);
      this.addSpearman(game, (this.timer.value) / 1000);
      this.addArcher(game, (this.timer.value) / 1000);
    }

    super.update(game);
  }

  private initChunk(game: Game, chunk: Chunk, chunkOffset: Vector) {
    chunk.forEach((row, y) => {
      let start: Vector | undefined = undefined;
      row.forEach((tileType, x) => {
        let xy = new Vector(x, y).add(chunkOffset);
        if (tileType === TileType.TILE && !start)
          start = xy;
        if (tileType !== TileType.TILE && start) {
          this.addFloorV(game, start.multiply(scale), xy.add(new Vector(0, 1)).subtract(start).multiply(scale));
          start = undefined;
        }
        if (x === row.length - 1 && start)
          this.addFloorV(game, start.multiply(scale), xy.add(new Vector(1, 1)).subtract(start).multiply(scale));
      });
    });
  }

  private addFloorV(game: Game, topLeft: Vector, size: Vector) {
    game.addEntity(new Tile(topLeft, size, LoadedMap.grassTexturePath));
  }

  private addVillager(game: Game, count: number) {
    [...Array(Math.floor(count))].forEach(() =>
      game.addEntity(new Villager(this.randPosition)));
  }

  private addJumpyVillager(game: Game, count: number) {
    [...Array(Math.floor(count))].forEach(() =>
      game.addEntity(new JumpyVillager(this.randPosition)));
  }

  private addSpearman(game: Game, count: number) {
    [...Array(Math.floor(count))].forEach(() =>
      game.addEntity(new Spearman(this.randPosition)));
  }

  private addArcher(game: Game, count: number) {
    [...Array(Math.floor(count))].forEach(() =>
      game.addEntity(new Archer(this.randPosition)));
  }
}
