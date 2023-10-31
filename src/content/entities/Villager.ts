import {Brain} from '../../engine/Brain.js';
import {Entity} from '../../engine/entities/Entity.js';
import {Particle} from '../../engine/entities/Particle.js';
import {Game} from '../../engine/Game.js';
import {PhysicsLayer} from '../../engine/physics/IntersectionMetadata.js';
import {Physique} from '../../engine/physics/Physique.js';
import {rand} from '../../engine/util/util.js';
import {Vector} from '../../engine/util/Vector.js';

export class Villager extends Entity {
  constructor(position: Vector) {
    super(true, false, new Physique(PhysicsLayer.HOSTILE_UNIT, position, new Vector(.1)), 1, Villager.initBrain());
    this.addSpriteAndAdjustSize('../../resources/villager.png');
  }

  static initBrain() {
    let brain = new Brain();
    brain
      .when(brain.near(brain.player(), .2))
      .then(brain.setStateWithTimer('fear', 100));
    brain
      .when(brain.stateChange('fear'))
      .then(brain.emote('../../resources/fear.png'));
    brain
      .when(brain.isState('fear'))
      .when(brain.isGrounded())
      .then(brain.face(brain.player(), false))
      .then(brain.walk(.002));
    brain
      .when(brain.isState(''))
      .then(brain.turnOnCollision())
      .then(brain.walk(.0002));
    brain
      .when(brain.death())
      .then(brain.bleed(3));
    return brain;
  }
}
