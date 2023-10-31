import {Vector} from '../util/Vector.js';
import {Tick} from '../util/Tick.js';
import {Game} from '../Game.js';
import {PhysicsLayer} from '../physics/IntersectionMetadata.js';
import {Entity} from './Entity.js';
import {Physique} from '../physics/Physique.js';

export class AttackProjectile extends Entity {
  private readonly duration: Tick;
  private readonly damage: number;

  constructor(layer: PhysicsLayer, position: Vector, size: Vector, velocity: Vector, duration: number, damage: number) {
    super(true, false, new Physique(layer, position, size, velocity));
    this.addSpriteAndAdjustSize('../../resources/explosion.png');
    this.duration = Tick.countdown(duration);
    this.damage = damage;
  }

  override update(game: Game) {
    if (!this.duration.value)
      game.removeEntity(this);
    else
      this.physique!.intersectingPhysiques.forEach(physique =>
        physique.owner!.life?.update(-this.damage));

    this.duration.update();
    super.update(game);
  }
}
