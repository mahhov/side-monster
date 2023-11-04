const tileMap: Record<string, string> = {
  [0x000000]: 'tile',
  [0xffffff]: 'empty',
};

export class MapFileLoader {
  static async load(path: string) {
    let response = await (await fetch(path)).text();
    return response
      .split('\n')
      .map(line => line
        .split(',')
        .map(pixel => tileMap[pixel] || 'empty'));
  }
}
