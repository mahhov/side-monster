import {Entity} from './Entity.js';
import {Physique} from '../physics/Physique.js';
import {Tick} from '../util/Tick.js';
import {Game} from '../Game.js';
import {Vector} from '../util/Vector.js';
import {PhysicsLayer} from '../physics/IntersectionMetadata.js';

export class Particle extends Entity {
  private maxSize: Vector;
  private readonly duration: Tick;

  constructor(texturePath: string, position: Vector, size: Vector, velocity: Vector, duration: number) {
    super(true, false, new Physique(PhysicsLayer.PARTICLE, position, size, velocity));
    this.maxSize = size;
    this.addSpriteAndAdjustSize(texturePath).then(() =>
      this.maxSize = this.physique!.size);
    this.duration = Tick.countdown(duration);
  }

  override update(game: Game) {
    if (!this.duration.value)
      game.removeEntity(this);
    else
      this.physique!.size = this.maxSize.scale(this.duration.value / this.duration.max);

    this.duration.update();
    super.update(game);
  }
}
