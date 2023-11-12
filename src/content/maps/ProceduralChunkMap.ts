import {Tile} from '../../engine/entities/Tile.js';
import {Game} from '../../engine/game/Game.js';
import {randInt} from '../../engine/util/util.js';
import {Vector} from '../../engine/util/Vector.js';
import {Player} from '../entities/Player.js';
import {Chunk, MapFileLoader, TileType} from './MapFileLoader.js';

type Layout = Chunk[][][];

let scale = new Vector(.05);

export abstract class ProceduralChunkMap {
  private static readonly grassTexturePath = '../../resources/images/green.png';

  private static flip(chunk: Chunk) {
    return chunk.map(row => row.map((_, i) => row[row.length - 1 - i]));
  }

  static async load(game: Game, width: number, height: number) {
    let chunk1 = await MapFileLoader.get('../../resources/maps/map1.csv');
    let chunk2 = await MapFileLoader.get('../../resources/maps/map2.csv');
    let chunk3 = await MapFileLoader.get('../../resources/maps/map3.csv');
    let chunk4 = await MapFileLoader.get('../../resources/maps/map4.csv');
    let chunkArray = [chunk1, chunk2, chunk3, chunk4].flatMap(chunk => [chunk, ProceduralChunkMap.flip(chunk)]);
    let layout: Layout = [...Array(height)].map(() => [...Array(width)].map(() => chunkArray));

    let layoutSize = new Vector(layout[0].length, layout.length);
    let chunkSize = new Vector(layout[0][0][0][0].length, layout[0][0][0].length);
    layout
      .map(row => row.map(chunks => chunks[randInt(chunks.length)]))
      .forEach((row, y) => row.forEach((chunk, x) => ProceduralChunkMap.initChunk(game, chunk, new Vector(x, y).multiply(chunkSize))));

    let scaledSize = layoutSize.multiply(chunkSize).multiply(scale);
    ProceduralChunkMap.addFloor(game, scaledSize.subtract(scale).setX(0), scaledSize.setY(scale.y)); // floor
    ProceduralChunkMap.addFloor(game, new Vector(), scaledSize.setY(scale.y)); // ceiling
    ProceduralChunkMap.addFloor(game, new Vector(), scaledSize.setX(scale.x)); // left wall
    ProceduralChunkMap.addFloor(game, scaledSize.setY(0), scaledSize.setX(scale.x)); // right wall

    game.addPlayer(new Player(chunkSize.multiply(scale).scale(.5), game));

    return scaledSize;
  }

  private static initChunk(game: Game, chunk: Chunk, chunkOffset: Vector) {
    chunk.forEach((row, y) => {
      let start: Vector | undefined = undefined;
      row.forEach((tileType, x) => {
        let xy = new Vector(x, y).add(chunkOffset);
        if (tileType === TileType.TILE && !start)
          start = xy;
        if (tileType !== TileType.TILE && start) {
          ProceduralChunkMap.addFloor(game, start.multiply(scale), xy.add(new Vector(0, 1)).subtract(start).multiply(scale));
          start = undefined;
        }
        if (x === row.length - 1 && start)
          ProceduralChunkMap.addFloor(game, start.multiply(scale), xy.add(new Vector(1, 1)).subtract(start).multiply(scale));
      });
    });
  }

  private static addFloor(game: Game, topLeft: Vector, size: Vector) {
    game.addEntity(new Tile(topLeft, size, ProceduralChunkMap.grassTexturePath));
  }
}
