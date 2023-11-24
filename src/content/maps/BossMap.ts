import {Entity} from '../../engine/entities/Entity.js';
import {DelayRepeat} from '../../engine/game/Brain.js';
import {Game} from '../../engine/game/Game.js';
import {Map} from '../../engine/maps/Map.js';
import {Vector} from '../../engine/util/Vector.js';
import {Boss1} from '../entities/Boss1.js';
import {Player} from '../entities/Player.js';
import {ProceduralChunkMap} from './ProceduralChunkMap.js';

export class BossMap extends Map {
  private bosses: Entity[] = [];

  constructor(game: Game, size: Vector) {
    super(ProceduralChunkMap.getScaledSize(size), false);

    ProceduralChunkMap.loadChunks(game, size);
    ProceduralChunkMap.loadWalls(game, size);
    game.addPlayer(new Player(ProceduralChunkMap.getScaledSize(size.setX(1).subtract(new Vector(.5))), game));

    let bossPosition = ProceduralChunkMap.getScaledSize(size.scale(.5));
    this.addBoss(game, bossPosition);

    game.brain2.rule
      .then(() => this.bosses = this.bosses.filter(boss => boss.life!.value));
    game.brain2.rule
      .when(() => !this.bosses.length)
      .delay(120, DelayRepeat.EVERY_N)
      .then(() => game.triggerExtraction())
      .then(() => this.addBoss(game, bossPosition));
  }

  addBoss(game: Game, position: Vector) {
    this.bosses = [new Boss1(game, position)];
    this.bosses.forEach(boss => game.addEntity(boss));
  }
}
