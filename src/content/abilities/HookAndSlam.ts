import {Game} from '../../engine/game/Game.js';
import {PhysicsLayer} from '../../engine/physics/IntersectionMetadata.js';
import {clamp} from '../../engine/util/util.js';
import {Vector} from '../../engine/util/Vector.js';
import {StatId} from '../data/StatId.js';
import {AreaDamage} from '../entities/AreaDamage.js';
import {HookProjectile} from '../entities/HookProjectile.js';
import {Player} from '../entities/Player.js';
import {controls} from '../input/Control.js';
import {Ability} from './Ability.js';

export class HookAndSlam extends Ability {
  private readonly stats: ReturnType<typeof HookAndSlam.getStats>;
  private wasGrounded: boolean = false;
  private lastVelocity: Vector = new Vector();
  private hook?: HookProjectile;

  constructor(player: Player) {
    super();
    this.stats = HookAndSlam.getStats(player);
  }

  override get tooltipFill(): number {
    return clamp(this.lastVelocity.y * 10 - .5, 0, 1);
  }

  private static getStats(player: Player) {
    return {
      hookSpeed: .1 * player.statSet.get(StatId.ABILITY_POWER),
      bonusDamage: 100 * player.statSet.get(StatId.ABILITY_POWER),
      bonusWidth: 40 * player.statSet.get(StatId.ABILITY_RANGE),
    };
  }

  override runBefore(game: Game, player: Player): void {
    let velocityChange = player.physique!.velocity.subtract(this.lastVelocity);

    // hook
    if (controls.ability.get(game.input)) {
      if (!this.hook) {
        this.hook = new HookProjectile(player, game.input.mousePosition.subtract(new Vector(.5)).unit.scale(this.stats.hookSpeed));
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
        player.physique!.velocity = player.physique!.velocity.subtract(delta.scale(project * .15));
      player.physique!.velocity = player.physique!.velocity.add(delta.scale(.0015));
    }

    // attack
    if (player.physique!.grounded && !this.wasGrounded) {
      let scale = clamp(-velocityChange.y * 10 - .5, 0, 1);
      let damage = 10 + this.stats.bonusDamage * scale;
      let width = 4 + this.stats.bonusWidth * scale;
      game.addEntity(new AreaDamage(PhysicsLayer.HOSTILE_UNIT, player.physique!.position, player.physique!.size.multiply(new Vector(width, 1.5)), 0, damage));
    }

    this.wasGrounded = !!player.physique!.grounded;
    this.lastVelocity = player.physique!.velocity;
  }
}
