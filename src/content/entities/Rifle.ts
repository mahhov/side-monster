import {Entity} from '../../engine/entities/Entity.js';
import {Brain, DelayRepeat} from '../../engine/game/Brain.js';
import {Game} from '../../engine/game/Game.js';
import {PhysicsLayer} from '../../engine/physics/IntersectionMetadata.js';
import {Physique} from '../../engine/physics/Physique.js';
import {Vector} from '../../engine/util/Vector.js';
import {AttackProjectile} from './AttackProjectile.js';

export class Rifle extends Entity {
  constructor(game: Game, position: Vector) {
    super(true, false, false, new Physique(PhysicsLayer.HOSTILE_UNIT, position, new Vector(.1)), 3, Rifle.initBrain());
    this.addSpriteAndAdjustSize('../../resources/images/archer.png');
  }

  static initBrain() {
    let aim: Vector = new Vector();

    let brain = new Brain();
    brain.brain(brain.baseUnit(6));
    brain
      .when(brain.isState(''))
      .when(brain.not(brain.stateChangeFrom('aim')))
      .when(brain.zeroXVelocity())
      .then(brain.turn());
    brain
      .when(brain.isState(''))
      .then(brain.walk(.0001));
    brain
      .when(brain.isState(''))
      .when(brain.near(brain.getPlayer(), .6))
      .then(brain.setState('aim'))
      .then(brain.emote('../../resources/images/exclaim.png'))
      .then(brain.face(brain.getPlayer(), true))
      .then((game, self) => aim = Brain.deltaFrom(brain.getPlayer(), game, self).unit.scale(.15));
    brain
      .when(brain.isState('aim'))
      .when(brain.delay(20, DelayRepeat.EVERY_N))
      .then(brain.addEntity((game, self) =>
        new AttackProjectile(PhysicsLayer.HOSTILE_PROJECTILE, self.physique!.position, new Vector(.05), aim, true, 100, 6)))
      .then(brain.setState(''));
    return brain;
  }
}
