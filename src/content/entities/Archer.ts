import {Entity} from '../../engine/entities/Entity.js';
import {Brain, DelayRepeat} from '../../engine/game/Brain.js';
import {PhysicsLayer} from '../../engine/physics/IntersectionMetadata.js';
import {Physique} from '../../engine/physics/Physique.js';
import {Vector} from '../../engine/util/Vector.js';
import {AttackProjectile} from './AttackProjectile.js';

export class Archer extends Entity {
  constructor(position: Vector) {
    super(true, false, false, new Physique(PhysicsLayer.HOSTILE_UNIT, position, new Vector(.1)), 3, Archer.initBrain());
    this.addSpriteAndAdjustSize('../../resources/images/archer.png');
  }

  static initBrain() {
    let brain = new Brain();
    brain
      .then(brain.gravity())
      .then(brain.friction());
    brain
      .when(brain.isState(''))
      .when(brain.not(brain.stateChangeFrom('aim')))
      .when(brain.zeroXVelocity())
      .then(brain.turn());
    brain
      .when(brain.isState(''))
      .then(brain.walk(.0001));
    brain
      .when(brain.near(brain.getPlayer(), .2))
      .then(brain.setState('aim'));
    brain
      .when(brain.stateChange('aim'))
      .then(brain.emote('../../resources/images/exclaim.png'))
      .then(brain.face(brain.getPlayer(), true));
    brain
      .when(brain.isState('aim'))
      .when(brain.delay(100, DelayRepeat.EVERY_N))
      .then(brain.addEntity((game, self) =>
        new AttackProjectile(PhysicsLayer.HOSTILE_PROJECTILE, self.physique!.position, new Vector(.1), new Vector(self.flipped ? -1 : 1, -1).unit.scale(.05), 100, 6)));
    brain
      .when(brain.isState('aim'))
      .when(brain.delay(100, DelayRepeat.EVERY_N))
      .when(brain.near(brain.getPlayer(), .2))
      .then(brain.face(brain.getPlayer(), true));
    brain
      .when(brain.isState('aim'))
      .when(brain.delay(100, DelayRepeat.EVERY_N))
      .when(brain.not(brain.near(brain.getPlayer(), .2)))
      .then(brain.setState(''));
    brain
      .when(brain.death())
      .then(brain.bleed(6));
    return brain;
  }
}
