import {Game} from '../Game.js';
import {PhysicsLayer} from '../physics/IntersectionMetadata.js';
import {Physique} from '../physics/Physique.js';
import {Vector} from '../util/Vector.js';
import {Entity} from './Entity.js';

export class HookProjectile extends Entity {
  private anchor: Entity;

  constructor(anchor: Entity, velocity: Vector) {
    super(true, false, new Physique(PhysicsLayer.NEUTRAL_PROJECTILE, anchor.physique!.position, new Vector(.02), velocity));
    this.addSpriteAndAdjustSize('../../resources/hook.png', false);
    this.anchor = anchor;
  }

  override update(game: Game) {
    if (this.physique!.intersectingPhysiques.length)
      this.physique!.velocity = new Vector();
    super.update(game);

    let delta = this.physique!.position.subtract(this.anchor.physique!.position);
    [this.graphic!.width, this.graphic!.height] = game.camera.wh(this.physique!.size.setY(delta.magnitude)).array;
    this.graphic!.rotation = delta.rotation + Math.PI / 2;
  }
}
