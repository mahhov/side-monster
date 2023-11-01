import {Brain} from '../Brain.js';
import {Game} from '../Game.js';
import {PhysicsLayer} from '../physics/IntersectionMetadata.js';
import {Physique} from '../physics/Physique.js';
import {Tick} from '../util/Tick.js';
import {rand} from '../util/util.js';
import {Vector} from '../util/Vector.js';
import {Entity} from './Entity.js';

export class BloodProjectile extends Entity {
  private readonly duration: Tick;

  constructor(position: Vector) {
    let velocity = new Vector(rand(-.003, .003), rand(-.003, .003));
    super(true, false, new Physique(PhysicsLayer.HOSTILE_PROJECTILE, position, new Vector(.01), velocity), 0, BloodProjectile.initBrain());
    this.addSpriteAndAdjustSize('../../resources/blood.png');
    this.duration = Tick.countdown(300);
  }

  static initBrain() {
    let brain = new Brain();
    brain
      .when(brain.delay(30))
      .when(brain.near(brain.player(), .2))
      .then(brain.gravitateTowards(brain.player(), .00001));
    return brain;
  }

  override update(game: Game) {
    if (!this.duration.value)
      game.removeEntity(this);
    else {
      let receiver = this.physique!.intersectingPhysiques.find(physique => physique.owner!.life);
      if (receiver) {
        receiver.owner!.life!.update(1);
        game.removeEntity(this);
      }
    }

    this.duration.update();
    super.update(game);
  }
}
