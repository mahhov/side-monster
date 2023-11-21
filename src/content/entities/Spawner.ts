import {Entity} from '../../engine/entities/Entity.js';
import {Brain} from '../../engine/game/Brain.js';
import {PhysicsLayer} from '../../engine/physics/IntersectionMetadata.js';
import {Physique} from '../../engine/physics/Physique.js';
import {Vector} from '../../engine/util/Vector.js';

export class Spawner extends Entity {
  constructor(position: Vector) {
    super(true, false, false, new Physique(PhysicsLayer.PARTICLE, position, new Vector(.2)), 0, Spawner.initBrain());
    this.addSpriteAndAdjustSize('../../resources/images/spawner.png');
  }

  static initBrain() {
    let brain = new Brain();
    brain
      .when(brain.rand(.1))
      .then(brain.emitParticle(1, '../../resources/images/blood.png'));
    return brain;
  }
}
