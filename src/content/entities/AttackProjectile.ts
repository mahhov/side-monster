import {Entity} from '../../engine/entities/Entity.js';
import {Brain, DelayRepeat} from '../../engine/game/Brain.js';
import {PhysicsLayer} from '../../engine/physics/IntersectionMetadata.js';
import {Physique} from '../../engine/physics/Physique.js';
import {Vector} from '../../engine/util/Vector.js';

export class AttackProjectile extends Entity {
  constructor(layer: PhysicsLayer, position: Vector, size: Vector, velocity: Vector, duration: number, damage: number) {
    super(true, false, false, new Physique(layer, position, size, velocity), 0, AttackProjectile.initBrain(duration, damage));
    this.addSpriteAndAdjustSize('../../resources/images/explosion.png');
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
      .when(brain.not(brain.isState('done')))
      .when(brain.entityExists(brain.getIntersections(true)))
      .then(brain.setState('done'));
    brain
      .when(brain.delay(duration, DelayRepeat.ONCE_AFTER_N))
      .then(brain.setState('done'));
    return brain;
  }
}
