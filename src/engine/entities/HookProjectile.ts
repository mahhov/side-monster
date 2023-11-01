import {Game} from '../Game.js';
import {PhysicsLayer} from '../physics/IntersectionMetadata.js';
import {Physique} from '../physics/Physique.js';
import {Vector} from '../util/Vector.js';
import {Entity} from './Entity.js';

export class HookProjectile extends Entity {
  constructor(position: Vector, velocity: Vector) {
    super(true, false, new Physique(PhysicsLayer.NEUTRAL_PROJECTILE, position, new Vector(.02), velocity));
    this.addSpriteAndAdjustSize('../../resources/hook.png');
  }

  override update(game: Game) {
    if (this.physique!.intersectingPhysiques.length)
      this.physique!.velocity = new Vector();
    super.update(game);
  }
}
