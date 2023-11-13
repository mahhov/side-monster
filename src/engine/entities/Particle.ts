import {Brain, DelayRepeat} from '../game/Brain.js';
import {PhysicsLayer} from '../physics/IntersectionMetadata.js';
import {Physique} from '../physics/Physique.js';
import {Vector} from '../util/Vector.js';
import {Entity} from './Entity.js';

export class Particle extends Entity {
  private maxSize: Vector;

  constructor(texturePath: string, position: Vector, size: Vector, velocity: Vector, duration: number) {
    super(true, false, false, new Physique(PhysicsLayer.PARTICLE, position, size, velocity), 0, Particle.initBrain(duration));
    this.maxSize = size;
    this.addSpriteAndAdjustSize(texturePath).then(() =>
      this.maxSize = this.physique!.size);
  }

  static initBrain(duration: number) {
    let brain = new Brain();
    brain
      .then(brain.friction(0, .98));
    brain
      .when(brain.delay(duration, DelayRepeat.ONCE_AFTER_N))
      .then(brain.removeSelf());
    brain
      .then(brain.computeSize((game, self, i) =>
        (self as Particle).maxSize.scale((duration - i) / duration)));
    return brain;
  }
}
