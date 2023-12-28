import {Entity} from '../../engine/entities/Entity.js';
import {Brain, DelayRepeat} from '../../engine/game/Brain.js';
import {Game} from '../../engine/game/Game.js';
import {PhysicsLayer} from '../../engine/physics/IntersectionMetadata.js';
import {Physique} from '../../engine/physics/Physique.js';
import {Vector} from '../../engine/util/Vector.js';
import {AttackProjectile} from './AttackProjectile.js';

export class Turret extends Entity {
  constructor(game: Game, position: Vector) {
    super(true, false, false, new Physique(PhysicsLayer.HOSTILE_UNIT, position, new Vector(.1)), 3, Turret.initBrain());
    this.addSpriteAndAdjustSize('../../resources/images/turret.png');
  }

  static initBrain() {
    let brain = new Brain();
    brain.brain(brain.baseUnit(6));
    brain
      .when(brain.isState(''))
      .when(brain.delay(200, DelayRepeat.EVERY_N))
      .then(brain.setStateWithTimer('firing', 200));

    brain
      .when(brain.isState('firing'))
      .when(brain.delay(50, DelayRepeat.EVERY_N))
      .then(brain.addEntity((game, self) =>
        new AttackProjectile(PhysicsLayer.HOSTILE_PROJECTILE, self.physique!.position, new Vector(.05), new Vector(-.1, -.001), false, 100, 6)))
      .then(brain.addEntity((game, self) =>
        new AttackProjectile(PhysicsLayer.HOSTILE_PROJECTILE, self.physique!.position, new Vector(.05), new Vector(.1, -.001), false, 100, 6)))
      .then(brain.addEntity((game, self) =>
        new AttackProjectile(PhysicsLayer.HOSTILE_PROJECTILE, self.physique!.position, new Vector(.05), new Vector(0, -.1), false, 100, 6)));

    brain
      .when(brain.isState('firing'))
      .when(brain.delay(200, DelayRepeat.EVERY_N))
      .then(brain.setState(''));

    return brain;
  }
}
