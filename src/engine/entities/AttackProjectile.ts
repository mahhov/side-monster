import {Brain, DelayRepeat} from '../Brain.js';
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
      .when(brain.isState('done'))
      .then(brain.removeSelf());
    brain
      .when(brain.not(brain.isState('done')))
      .then(brain.gravity())
      .then(brain.friction());
    brain
      .when(brain.not(brain.isState('done')))
      .when(brain.entityExists(brain.getIntersectionsWithLife(false)))
      .then(brain.updateLife(brain.getIntersectionsWithLife(false), -damage))
      .then(brain.setState('done'));
    brain
      .when(brain.delay(duration, DelayRepeat.ONCE_AFTER_N))
      .then(brain.setState('done'));
    return brain;
  }
}
