import {Tile} from '../../engine/entities/Tile.js';
import {Game} from '../../engine/Game.js';
import {Map} from '../../engine/maps/Map.js';
import {Vector} from '../../engine/util/Vector.js';
import {Player} from '../entities/Player.js';
import {MapFileLoader} from './MapFileLoader.js';

export class LoadedMap extends Map {
  private static readonly grassTexturePath = '../../resources/images/green.png';

  protected override async init(game: Game) {
    let scale = new Vector(.05);

    let data = await MapFileLoader.load('../../resources/maps/map.csv');
    data.forEach((row, y) => {
      let start: Vector | undefined = undefined;
      row.forEach((value, x) => {
        if (value === 'tile' && !start)
          start = new Vector(x, y);
        if (value !== 'tile' && start) {
          this.addFloorV(game, start.multiply(scale), new Vector(x, y + 1).subtract(start).multiply(scale));
          start = undefined;
        }
        if (x === row.length - 1 && start)
          this.addFloorV(game, start.multiply(scale), new Vector(x + 1, y + 1).subtract(start).multiply(scale));
      });
    });

    game.addPlayer(new Player(new Vector(data[0].length, data.length).scale(.5).multiply(scale)));
  }

  override update(game: Game) {
    super.update(game);
  }

  private addFloorV(game: Game, topLeft: Vector, size: Vector) {
    game.addEntity(new Tile(topLeft, size, LoadedMap.grassTexturePath));
  }
}
