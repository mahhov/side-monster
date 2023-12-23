import {Particle} from '../../engine/entities/Particle.js';
import {Game} from '../../engine/game/Game.js';
import {PhysicsLayer} from '../../engine/physics/IntersectionMetadata.js';
import {clamp, rand} from '../../engine/util/util.js';
import {Vector} from '../../engine/util/Vector.js';
import {StatId} from '../data/StatId.js';
import {AttackProjectile} from '../entities/AttackProjectile.js';
import {HookProjectile} from '../entities/HookProjectile.js';
import {Player} from '../entities/Player.js';
import {controls} from '../input/Control.js';
import {Ability} from './Ability.js';

export class HookAndSlam extends Ability {
  private wasGrounded: boolean = false;
  private lastVelocity: Vector = new Vector();
  private hook?: HookProjectile;

  override runBefore(game: Game, player: Player): void {
    let hookPower = player.statSet.get(StatId.HOOK_POWER);
    let hookPullback = player.statSet.get(StatId.HOOK_PULLBACK);
    let hookVelocity = player.statSet.get(StatId.HOOK_VELOCITY);

    let velocityChange = player.physique!.velocity.subtract(this.lastVelocity);

    // hook
    if (controls.ability.get(game.input)) {
      if (!this.hook) {
        this.hook = new HookProjectile(player, game.input.mousePosition.subtract(new Vector(.5)).unit.scale(hookVelocity));
        game.addEntity(this.hook);
      }
    } else if (this.hook) {
      game.removeEntity(this.hook);
      this.hook = undefined;
    }
    if (this.hook && this.hook.physique!.velocity.zero) {
      let delta = this.hook.physique!.position.subtract(player.physique!.position).unit;
      let dot = player.physique!.velocity.multiply(delta);
      let project = dot.x + dot.y;
      if (project < 0)
        player.physique!.velocity = player.physique!.velocity.subtract(delta.scale(project * hookPullback));
      player.physique!.velocity = player.physique!.velocity.add(delta.scale(hookPower));
    }

    // attack
    if (player.physique!.grounded && !this.wasGrounded) {
      let scale = clamp(-velocityChange.y * 100 - 5, 0, 10);
      let damage = player.statSet.get(StatId.ATTACK_DAMAGE) * (1 + player.statSet.get(StatId.ATTACK_DAMAGE_VELOCITY_SCALE) * scale);
      let range = player.statSet.get(StatId.ATTACK_RANGE) * (1 + player.statSet.get(StatId.ATTACK_RANGE_VELOCITY_SCALE) * scale);
      [...Array(Math.ceil(50 * scale))].forEach(() =>
        game.addEntity(new Particle('../../resources/images/blueBlood.png', player.physique!.position, new Vector(.01), new Vector(rand(-.001, .001), rand(0, .001)).scale(range), 100)));
      game.addEntity(new AttackProjectile(PhysicsLayer.FRIENDLY_STILL_PROJECTILE, player.physique!.position, player.physique!.size.multiply(new Vector(range, 1.5)), new Vector(), 1, damage));
    }

    this.wasGrounded = !!player.physique!.grounded;
    this.lastVelocity = player.physique!.velocity;
  }
}

// todo add other abilities:
//   engulf
//   searing bonds
