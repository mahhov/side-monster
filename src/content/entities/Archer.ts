import {Brain} from '../../engine/Brain.js';
import {AttackProjectile} from '../../engine/entities/AttackProjectile.js';
import {Entity} from '../../engine/entities/Entity.js';
import {PhysicsLayer} from '../../engine/physics/IntersectionMetadata.js';
import {Physique} from '../../engine/physics/Physique.js';
import {Vector} from '../../engine/util/Vector.js';

export class Archer extends Entity {
  constructor(position: Vector) {
    super(true, false, new Physique(PhysicsLayer.HOSTILE_UNIT, position, new Vector(.1)), 3, Archer.initBrain());
    this.addSpriteAndAdjustSize('../../resources/archer.png');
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
      .when(brain.stateChangeFrom('aim'))
      .then((game, self) => console.log('FIRE', self.flipped))
      .then(brain.addEntity((game, self) =>
        new AttackProjectile(PhysicsLayer.HOSTILE_PROJECTILE, Brain.inFront(self), new Vector(.1), new Vector(self.flipped ? -1 : 1, -1).unit.scale(.05), 100, 1)));
    brain
      .when(brain.isState(''))
      .when(brain.near(brain.getPlayer(), .2))
      .then(brain.setStateWithTimer('aim', 100));
    brain
      .when(brain.stateChange('aim'))
      .then((game, self) => console.log('AIM START', self.flipped))
      .then(brain.emote('../../resources/exclaim.png'))
      .then(brain.face(brain.getPlayer(), true))
      .then((game, self) => console.log('AIM END', self.flipped));
    brain
      .when(brain.death())
      .then(brain.bleed(6));
    return brain;
  }
}
