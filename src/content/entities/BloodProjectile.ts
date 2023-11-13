import {Entity} from '../../engine/entities/Entity.js';
import {Brain, DelayRepeat} from '../../engine/game/Brain.js';
import {PhysicsLayer} from '../../engine/physics/IntersectionMetadata.js';
import {Physique} from '../../engine/physics/Physique.js';
import {rand} from '../../engine/util/util.js';
import {Vector} from '../../engine/util/Vector.js';

export class BloodProjectile extends Entity {
  constructor(position: Vector) {
    let velocity = new Vector(rand(-.003, .003), rand(-.003, .003));
    super(true, false, false, new Physique(PhysicsLayer.HOSTILE_PROJECTILE, position, new Vector(.01), velocity), 0, BloodProjectile.initBrain());
    this.addSpriteAndAdjustSize('../../resources/images/blood.png');
  }

  static initBrain() {
    let brain = new Brain();
    brain
      .when(brain.delay(700, DelayRepeat.CONTINUOUS_AFTER_N))
      .then(brain.removeSelf());
    brain
      .when(brain.delay(30, DelayRepeat.CONTINUOUS_AFTER_N))
      .when(brain.near(brain.getPlayer(), .2))
      .then(brain.gravitateTowards(brain.getPlayer(), .0001));
    brain
      .when(brain.entityExists(brain.getIntersectionsWithLife(true)))
      .when(brain.lifeBelow(brain.getIntersectionsWithLife(true), 1))
      .then(brain.updateLife(brain.getIntersectionsWithLife(true), 1))
      .then(brain.removeSelf());
    return brain;
  }
}
