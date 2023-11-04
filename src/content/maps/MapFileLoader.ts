export enum TileType {
  EMPTY,
  TILE,
}

const tileMap: Record<string, TileType> = {
  [0x000000]: TileType.TILE,
  [0xffffff]: TileType.EMPTY,
};

export type Chunk = TileType[][];

export class MapFileLoader {
  private static readonly cache: Record<string, Promise<Chunk>> = {};

  static get(path: string): Promise<Chunk> {
    return this.cache[path] ||= MapFileLoader.load(path);
  }

  private static async load(path: string): Promise<Chunk> {
    let response = await (await fetch(path)).text();
    return response
      .split('\n')
      .map(line => line
        .split(',')
        .map(pixel => tileMap[pixel] || TileType.EMPTY));
  }
}
