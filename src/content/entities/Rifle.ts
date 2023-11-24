import {Entity} from '../../engine/entities/Entity.js';
import {Brain, DelayRepeat} from '../../engine/game/Brain.js';
import {Game} from '../../engine/game/Game.js';
import {PhysicsLayer} from '../../engine/physics/IntersectionMetadata.js';
import {Physique} from '../../engine/physics/Physique.js';
import {Vector} from '../../engine/util/Vector.js';
import {AttackProjectile} from './AttackProjectile.js';

export class Rifle extends Entity {
  constructor(game: Game, position: Vector) {
    super(true, false, false, new Physique(PhysicsLayer.HOSTILE_UNIT, position, new Vector(.1)), 3);
    this.addSpriteAndAdjustSize('../../resources/images/archer.png');

    // this.brain3 = new Brain3(game, this);
  }

  static initBrain() {
    let aim: Vector = new Vector();

    let brain = Brain.baseUnit(6);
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
      .when(brain.near(brain.getPlayer(), .2))
      .then(brain.setState('aim'))
      .then(brain.emote('../../resources/images/exclaim.png'))
      .then(brain.face(brain.getPlayer(), true))
      .then((game, self) => aim = Brain.deltaFrom(brain.getPlayer(), game, self).unit.scale(.15));
    brain
      .when(brain.isState('aim'))
      .when(brain.delay(50, DelayRepeat.EVERY_N))
      .then(brain.addEntity((game, self) =>
        new AttackProjectile(PhysicsLayer.HOSTILE_PROJECTILE, self.physique!.position, new Vector(.05), aim, 100, 6)))
      .then(brain.setState(''));
    return brain;
  }

  // override update(game: Game) {
  //   this.brain3.baseUnit(6);
  //   if (this.brain3.isWasState('', '')) {
  //     if (this.brain3.zeroXVeloxity())
  //       this.brain3.turn();
  //     this.brain3.walk(.0001);
  //   } else if (this.brain3.isState('') && this.brain3.nearPlayer(.2)) {
  //     this.brain3.setState('aim');
  //     this.brain3.emote('../../resources/images/exclaim.png');
  //     this.brain3.facePlayer();
  //     this.aim = this.brain3.vectorToPlayer().unit.scale(.15);
  //   } else if (this.brain3.isState('aim')){
  //    this.brain3.delay()
  //   }
  //
  //   super.update(game);
  // }
}
