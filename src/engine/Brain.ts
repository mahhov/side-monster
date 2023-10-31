import {Entity} from './entities/Entity.js';
import {Game} from './Game.js';
import {Vector} from './util/Vector.js';

export class Brain extends Entity {
  playerDelta(game: Game, entity: Entity) {
    if (!game.player)
      return new Vector(Infinity);
    return game.player.physique!.position.subtract(entity.physique!.position);
  }

  inFront(entity: Entity): Vector {
    return entity.physique!.position.add(entity.physique!.size.setY(0).scale(entity.flipped ? -1 : 1));
  }
}
