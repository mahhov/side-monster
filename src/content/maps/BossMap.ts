import {Game} from '../../engine/game/Game.js';
import {Map} from '../../engine/maps/Map.js';
import {Vector} from '../../engine/util/Vector.js';
import {Boss1} from '../entities/Boss1.js';
import {Player} from '../entities/Player.js';
import {ProceduralChunkMap} from './ProceduralChunkMap.js';

export class BossMap extends Map {
  constructor(game: Game, size: Vector) {
    super(ProceduralChunkMap.getScaledSize(size), false);

    ProceduralChunkMap.loadChunks(game, size);
    ProceduralChunkMap.loadWalls(game, size);
    game.addPlayer(new Player(ProceduralChunkMap.getScaledSize(size.setX(1).subtract(new Vector(.5))), game));
    game.addEntity(new Boss1(game, ProceduralChunkMap.getScaledSize(size.scale(.5))));
  }
}
