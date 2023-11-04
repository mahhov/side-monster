import {Tile} from '../../engine/entities/Tile.js';
import {Game} from '../../engine/Game.js';
import {Map} from '../../engine/maps/Map.js';
import {randInt} from '../../engine/util/util.js';
import {Vector} from '../../engine/util/Vector.js';
import {Player} from '../entities/Player.js';
import {Chunk, MapFileLoader, TileType} from './MapFileLoader.js';

type Layout = Chunk[][][];

let scale = new Vector(.05);

export class LoadedMap extends Map {
  private static readonly grassTexturePath = '../../resources/images/green.png';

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

    let scaledSize = layoutSize.multiply(chunkSize).multiply(scale);
    this.addFloorV(game, scaledSize.subtract(scale).setX(0), scaledSize.setY(scale.y)); // floor
    this.addFloorV(game, new Vector(), scaledSize.setY(scale.y)); // ceiling
    this.addFloorV(game, new Vector(), scaledSize.setX(scale.x)); // left wall
    this.addFloorV(game, scaledSize.setY(0), scaledSize.setX(scale.x)); // right wall

    game.addPlayer(new Player(scaledSize.scale(.5)));
  }

  override update(game: Game) {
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
}
