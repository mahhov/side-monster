import {Tile} from '../../engine/entities/Tile.js';
import {Game} from '../../engine/game/Game.js';
import {randInt} from '../../engine/util/util.js';
import {Vector} from '../../engine/util/Vector.js';
import {Chunk, MapFileLoader, TileType} from './MapFileLoader.js';

type Layout = Chunk[][][];

const chunkSize = new Vector(100);
const scale = new Vector(.05);

export abstract class ProceduralChunkMap {
  private static readonly grassTexturePath = '../../resources/images/green.png';

  static getScaledSize(layoutSize: Vector) {
    return layoutSize.multiply(chunkSize).multiply(scale);
  }

  private static flip(chunk: Chunk) {
    return chunk.map(row => row.map((_, i) => row[row.length - 1 - i]));
  }

  static async loadChunks(game: Game, layoutSize: Vector) {
    let chunk1 = await MapFileLoader.get('../../resources/maps/map1.csv');
    let chunk2 = await MapFileLoader.get('../../resources/maps/map2.csv');
    let chunk3 = await MapFileLoader.get('../../resources/maps/map3.csv');
    let chunk4 = await MapFileLoader.get('../../resources/maps/map4.csv');
    let chunkArray = [chunk1, chunk2, chunk3, chunk4].flatMap(chunk => [chunk, ProceduralChunkMap.flip(chunk)]);
    let layout: Layout = [...Array(layoutSize.y)].map(() => [...Array(layoutSize.x)].map(() => chunkArray));
    layout
      .map(row => row.map(chunks => chunks[randInt(chunks.length)]))
      .forEach((row, y) => row.forEach((chunk, x) => ProceduralChunkMap.initChunk(game, chunk, new Vector(x, y).multiply(chunkSize))));
  }

  static loadWalls(game: Game, layoutSize: Vector) {
    let scaledSize = ProceduralChunkMap.getScaledSize(layoutSize);
    ProceduralChunkMap.addFloor(game, scaledSize.subtract(scale).setX(0), scaledSize.setY(scale.y)); // floor
    ProceduralChunkMap.addFloor(game, new Vector(), scaledSize.setY(scale.y)); // ceiling
    ProceduralChunkMap.addFloor(game, new Vector(), scaledSize.setX(scale.x)); // left wall
    ProceduralChunkMap.addFloor(game, scaledSize.setY(0), scaledSize.setX(scale.x)); // right wall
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
