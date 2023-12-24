import {Entity} from '../../engine/entities/Entity.js';
import {Brain, DelayRepeat} from '../../engine/game/Brain.js';
import {PhysicsLayer} from '../../engine/physics/IntersectionMetadata.js';
import {Physique} from '../../engine/physics/Physique.js';
import {Vector} from '../../engine/util/Vector.js';

export class AreaDamage extends Entity {
  constructor(targetLayer: PhysicsLayer, position: Vector, size: Vector, duration: number, damage: number) {
    super(true, false, false, new Physique(PhysicsLayer.NEUTRAL_AREA, position, size, new Vector()), 0, AreaDamage.initBrain(duration, damage, targetLayer));
    this.addSpriteAndAdjustSize('../../resources/images/explosion.png');
  }

  static initBrain(duration: number, damage: number, targetLayer: PhysicsLayer) {
    let brain = new Brain();
    brain
      .when(brain.isState('done'))
      .then(brain.removeSelf());
    brain
      .when(brain.isState(''))
      .when(brain.entityExists(brain.getIntersectionsWithLife(false, [targetLayer])))
      .then(brain.updateLife(brain.getIntersectionsWithLife(false, [targetLayer]), -damage));
    brain
      .when(brain.delay(duration, DelayRepeat.ONCE_AFTER_N))
      .then(brain.setState('done'));
    return brain;
  }
}
