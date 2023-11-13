import {Entity} from '../../engine/entities/Entity.js';
import {Brain} from '../../engine/game/Brain.js';
import {PhysicsLayer} from '../../engine/physics/IntersectionMetadata.js';
import {Physique} from '../../engine/physics/Physique.js';
import {Vector} from '../../engine/util/Vector.js';
import {AttackProjectile} from './AttackProjectile.js';

export class Spearman extends Entity {
  constructor(position: Vector) {
    super(true, false, false, new Physique(PhysicsLayer.HOSTILE_UNIT, position, new Vector(.1)), 3, Spearman.initBrain());
    this.addSpriteAndAdjustSize('../../resources/images/spearman.png');
  }

  static initBrain() {
    let brain = new Brain();
    brain
      .then(brain.gravity())
      .then(brain.friction());
    brain
      .when(brain.isState(''))
      .when(brain.not(brain.stateChangeFrom('attack')))
      .when(brain.zeroXVelocity())
      .then(brain.turn());
    brain
      .when(brain.isState(''))
      .then(brain.walk(.0001));
    brain
      .when(brain.isState(''))
      .when(brain.near(brain.getPlayer(), .2))
      .then(brain.setStateWithTimer('attack', 100));
    brain
      .when(brain.stateChange('attack'))
      .then(brain.emote('../../resources/images/exclaim.png'))
      .then(brain.face(brain.getPlayer(), true));
    brain
      .when(brain.isState('attack'))
      .when(brain.near(brain.getPlayer(), .2))
      .when(brain.isFacing(brain.getPlayer()))
      .then(brain.setStateWithTimer('attack', 100));
    brain
      .when(brain.isState('attack'))
      .when(brain.isGrounded())
      .then(brain.addEntity((game, self) =>
        new AttackProjectile(PhysicsLayer.HOSTILE_STILL_PROJECTILE, Brain.inFront(self, 1), new Vector(.1), new Vector(), 1, 1)));
    brain
      .when(brain.isState('attack'))
      .when(brain.isGrounded())
      .when(brain.isFacing(brain.getPlayer()))
      .then(brain.walk(.0001));
    brain
      .when(brain.death())
      .then(brain.bleed(6));
    return brain;
  }
}
