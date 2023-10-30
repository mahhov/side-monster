import {Vector} from '../util/Vector.js';
import {Entity} from './Entity.js';
import {PhysicsLayer} from '../physics/IntersectionMetadata.js';
import {Physique} from '../physics/Physique.js';
import {Game} from '../Game.js';

export class Monster extends Entity {
  constructor(position: Vector) {
    super(true, new Physique(PhysicsLayer.HOSTILE_UNIT, position, new Vector(.1, .1)), 1);
    this.addSpriteAndAdjustSize('../resources/villager.png');
  }

  update(game: Game) {
    if (this.physique!.grounded) {
      if (!this.physique!.velocity.x)
        this.flipped = !this.flipped;
      this.physique!.velocity.x += .0005 * (this.flipped ? -1 : 1);
    }

    super.update(game);
  }
}
