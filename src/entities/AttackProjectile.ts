import {PositionalEntity} from './PositionalEntity.js';
import {Vector} from '../util/Vector.js';
import {Timer} from '../util/Timer.js';
import {Game} from '../Game.js';

export class AttackProjectile extends PositionalEntity {
  private readonly timer: Timer;

  constructor(position: Vector, velocity: Vector, duration: number) {
    super(true, position, new Vector(.05, .05), velocity);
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
