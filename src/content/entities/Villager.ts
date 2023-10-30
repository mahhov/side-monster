import {Entity} from '../../engine/entities/Entity.js';
import {Vector} from '../../engine/util/Vector.js';
import {Physique} from '../../engine/physics/Physique.js';
import {Game} from '../../engine/Game.js';
import {PhysicsLayer} from '../../engine/physics/IntersectionMetadata.js';

export class Villager extends Entity {
  constructor(position: Vector) {
    super(true, new Physique(PhysicsLayer.HOSTILE_UNIT, position, new Vector(.1, .1)), 1);
    this.addSpriteAndAdjustSize('../resources/villager.png');
  }

  update(game: Game) {
    // if (game.player?.physique!.position.subtract(this.physique!.position)

    if (this.physique!.grounded) {
      if (!this.physique!.velocity.x)
        this.flipped = !this.flipped;
      this.physique!.velocity.x += .0005 * (this.flipped ? -1 : 1);
    }

    super.update(game);
  }
}
