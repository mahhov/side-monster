import {Vector} from '../util/Vector.js';
import {Timer} from '../util/Timer.js';
import {Game} from '../Game.js';
import {PhysicsLayer} from '../physics/IntersectionMetadata.js';
import {Entity} from './Entity.js';
import {Physique} from '../physics/Physique.js';

export class AttackProjectile extends Entity {
  private readonly timer: Timer;

  constructor(layer: PhysicsLayer, position: Vector, velocity: Vector, duration: number) {
    super(true, new Physique(layer, position, new Vector(.05), velocity));
    this.addSpriteAndAdjustSize('../resources/explosion.png');
    this.timer = new Timer(0, duration, -1, duration);
  }

  override update(game: Game) {
    super.update(game);
    this.timer.update();
    if (!this.timer.value)
      game.removeEntity(this);
  }
}
