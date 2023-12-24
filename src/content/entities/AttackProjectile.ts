import {Entity} from '../../engine/entities/Entity.js';
import {Brain, DelayRepeat} from '../../engine/game/Brain.js';
import {PhysicsLayer} from '../../engine/physics/IntersectionMetadata.js';
import {Physique} from '../../engine/physics/Physique.js';
import {Vector} from '../../engine/util/Vector.js';

export class AttackProjectile extends Entity {
  constructor(layer: PhysicsLayer, position: Vector, size: Vector, velocity: Vector, duration: number, damage: number) {
    super(true, false, false, new Physique(layer, position, size, velocity), 0, AttackProjectile.initBrain(duration, damage, AttackProjectile.getDamagingLayers(layer)));
    this.addSpriteAndAdjustSize('../../resources/images/explosion.png');
  }

  static getDamagingLayers(layer: PhysicsLayer): PhysicsLayer[] {
    switch (layer) {
      case PhysicsLayer.FRIENDLY_PROJECTILE:
      case PhysicsLayer.FRIENDLY_STILL_PROJECTILE:
        return [PhysicsLayer.HOSTILE_UNIT];
      case PhysicsLayer.HOSTILE_PROJECTILE:
      case PhysicsLayer.HOSTILE_STILL_PROJECTILE:
        return [PhysicsLayer.FRIENDLY_UNIT];
    }
    return [];
  }

  static initBrain(duration: number, damage: number, damagingLayers: PhysicsLayer[]) {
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
      .when(brain.entityExists(brain.getIntersectionsWithLife(false, damagingLayers)))
      .then(brain.updateLife(brain.getIntersectionsWithLife(false, damagingLayers), -damage))
      .then(brain.setState('done'));
    brain
      .when(brain.delay(duration, DelayRepeat.ONCE_AFTER_N))
      .then(brain.setState('done'));
    return brain;
  }
}
