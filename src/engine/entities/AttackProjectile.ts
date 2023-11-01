import {Game} from '../Game.js';
import {PhysicsLayer} from '../physics/IntersectionMetadata.js';
import {Physique} from '../physics/Physique.js';
import {Tick} from '../util/Tick.js';
import {Vector} from '../util/Vector.js';
import {Entity} from './Entity.js';

export class AttackProjectile extends Entity {
  // todo make duration part of brain
  private readonly duration: Tick;
  // todo make damage part of brain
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
