import {Brain, DelayRepeat} from '../game/Brain.js';
import {PhysicsLayer} from '../physics/IntersectionMetadata.js';
import {Physique} from '../physics/Physique.js';
import {Vector} from '../util/Vector.js';
import {Entity} from './Entity.js';

export enum ParticleEffect {
  NONE,
  SHRINK,
  GROW,
  FADE_OUT,
  FADE_IN,
}

export class Particle extends Entity {
  private maxSize: Vector;

  // todo make effect non-optional
  constructor(texturePath: string, position: Vector, size: Vector, velocity: Vector, duration: number, effect: ParticleEffect = ParticleEffect.FADE_OUT) {
    super(true, false, false, new Physique(PhysicsLayer.PARTICLE, position, size, velocity), 0, Particle.initBrain(duration, effect));
    this.maxSize = size;
    this.addSpriteAndAdjustSize(texturePath).then(() =>
      this.maxSize = this.physique!.size);
  }

  static initBrain(duration: number, effect: ParticleEffect) {
    let brain = new Brain();
    brain
      .then(brain.friction(0, .98));
    brain
      .when(brain.delay(duration, DelayRepeat.ONCE_AFTER_N))
      .then(brain.removeSelf());

    switch (effect) {
      case ParticleEffect.SHRINK:
        brain
          .then(brain.computeSize((game, self) =>
            [(self as Particle).maxSize.scale((duration - i) / duration)]));
        break;
      case ParticleEffect.GROW:
        brain
          .then(brain.computeSize((game, self) =>
            [(self as Particle).maxSize.scale((i + 1) / duration)]));
        break;
      case ParticleEffect.FADE_OUT:
        brain
          .then(brain.computeOpacity((game, self) =>
            [(duration - i) / duration]));
        break;
      case ParticleEffect.FADE_IN:
        brain
          .then(brain.computeOpacity((game, self) =>
            [(i + 1) / duration]));
        break;
    }

    let i = 0;
    brain
      .then(() => i++);

    return brain;
  }
}
