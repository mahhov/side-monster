import {Entity} from '../../engine/entities/Entity.js';
import {Brain, DelayRepeat} from '../../engine/game/Brain.js';
import {PhysicsLayer} from '../../engine/physics/IntersectionMetadata.js';
import {Physique} from '../../engine/physics/Physique.js';
import {Vector} from '../../engine/util/Vector.js';

export class DotCloud extends Entity {
  constructor(position: Vector, growDuration: number, holdDuration: number, maxSize: Vector, damage: number) {
    super(true, false, false, new Physique(PhysicsLayer.NEUTRAL_AREA, position, new Vector(), new Vector()), 0, DotCloud.initBrain(growDuration, holdDuration, maxSize, damage));
    this.addSpriteAndAdjustSize('../../resources/images/explosion.png');
  }

  static initBrain(growDuration: number, holdDuration: number, maxSize: Vector, damage: number) {
    let brain = new Brain();
    brain
      .when(brain.delay(growDuration + holdDuration, DelayRepeat.ONCE_AFTER_N))
      .then(brain.removeSelf());
    brain
      .then(brain.updateLife(brain.getIntersectionsWithLife(false, [PhysicsLayer.HOSTILE_UNIT]), -damage));
    brain
      .when(brain.entityExists(brain.getIntersections(false, [PhysicsLayer.FRIENDLY_UNIT])))
      .then((game, self) => game.player!.physique!.velocity = game.player!.physique!.velocity.subtract(new Vector(0, .001)));
    brain
      .when(brain.isState(''))
      .when(brain.delay(growDuration, DelayRepeat.ONCE_AFTER_N))
      .then(brain.setState('done'));
    brain
      .when(brain.isState(''))
      .then(brain.computeSize((game, self) =>
        [maxSize.scale(i / growDuration)]));

    let i = 0;
    brain
      .then(() => i++);

    return brain;
  }
}
