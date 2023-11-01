import {Brain} from '../Brain.js';
import {PhysicsLayer} from '../physics/IntersectionMetadata.js';
import {Physique} from '../physics/Physique.js';
import {Vector} from '../util/Vector.js';
import {Entity} from './Entity.js';

export class AttackProjectile extends Entity {
  constructor(layer: PhysicsLayer, position: Vector, size: Vector, velocity: Vector, duration: number, damage: number) {
    super(true, false, new Physique(layer, position, size, velocity), 0, AttackProjectile.initBrain(duration, damage));
    this.addSpriteAndAdjustSize('../../resources/explosion.png');
  }

  static initBrain(duration: number, damage: number) {
    let brain = new Brain();
    brain
      .when(brain.delay(duration))
      .then(brain.removeEntity());
    brain
      .when(brain.not(brain.delay(duration)))
      .when(brain.entityHasLife(brain.firstIntersection()))
      .then(brain.updateLife(brain.firstIntersection(), -damage));
    return brain;
  }
}
