import {Brain, DelayRepeat} from '../Brain.js';
import {Game} from '../Game.js';
import {PhysicsLayer} from '../physics/IntersectionMetadata.js';
import {Physique} from '../physics/Physique.js';
import {Vector} from '../util/Vector.js';
import {Entity} from './Entity.js';

export class HookProjectile extends Entity {
  private anchor: Entity;

  constructor(anchor: Entity, direction: Vector) {
    super(true, false, new Physique(PhysicsLayer.NEUTRAL_PROJECTILE, anchor.physique!.position, new Vector(.02), direction.scale(.1)), 0, HookProjectile.initBrain());
    this.addSpriteAndAdjustSize('../../resources/hook.png', false);
    this.anchor = anchor;
  }

  static initBrain() {
    let brain = new Brain();
    brain
      .when(brain.entityExists(brain.getIntersections(true)))
      .then(brain.setVelocity(new Vector()));
    brain
      .when(brain.zeroVelocity())
      .then(brain.setState('attached'));
    brain
      .when(brain.not(brain.isState('attached')))
      .when(brain.delay(10, DelayRepeat.ONCE_AFTER_N))
      .then(brain.removeSelf());
    return brain;
  }

  override update(game: Game) {
    super.update(game);
    let delta = this.physique!.position.subtract(this.anchor.physique!.position);
    [this.graphic!.width, this.graphic!.height] = game.camera.wh(this.physique!.size.setY(delta.magnitude)).array;
    this.graphic!.rotation = delta.rotation + Math.PI / 2;
  }
}
