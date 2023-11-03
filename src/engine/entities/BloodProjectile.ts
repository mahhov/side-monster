import {Brain, DelayRepeat} from '../Brain.js';
import {PhysicsLayer} from '../physics/IntersectionMetadata.js';
import {Physique} from '../physics/Physique.js';
import {rand} from '../util/util.js';
import {Vector} from '../util/Vector.js';
import {Entity} from './Entity.js';

export class BloodProjectile extends Entity {
  constructor(position: Vector) {
    let velocity = new Vector(rand(-.003, .003), rand(-.003, .003));
    super(true, false, new Physique(PhysicsLayer.HOSTILE_PROJECTILE, position, new Vector(.01), velocity), 0, BloodProjectile.initBrain());
    this.addSpriteAndAdjustSize('../../resources/blood.png');
  }

  static initBrain() {
    let brain = new Brain();
    brain
      .when(brain.delay(300, DelayRepeat.CONTINUOUS_AFTER_N))
      .then(brain.removeSelf());
    brain
      .when(brain.delay(30, DelayRepeat.CONTINUOUS_AFTER_N))
      .when(brain.near(brain.getPlayer(), .2))
      .then(brain.gravitateTowards(brain.getPlayer(), .00001));
    brain
      .when(brain.entityExists(brain.getIntersectionsWithLife(true)))
      .when(brain.lifeBelow(brain.getIntersectionsWithLife(true), 1))
      .then(brain.updateLife(brain.getIntersectionsWithLife(true), 1))
      .then(brain.removeSelf());
    return brain;
  }
}
