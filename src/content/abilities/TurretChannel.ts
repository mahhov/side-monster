import {Game} from '../../engine/game/Game.js';
import {PhysicsLayer} from '../../engine/physics/IntersectionMetadata.js';
import {Tick} from '../../engine/util/Tick.js';
import {rand} from '../../engine/util/util.js';
import {Vector} from '../../engine/util/Vector.js';
import {StatId} from '../data/StatId.js';
import {AttackProjectile} from '../entities/AttackProjectile.js';
import {Player} from '../entities/Player.js';
import {controls} from '../input/Control.js';
import {Ability} from './Ability.js';

export class TurretChannel extends Ability {
  private readonly stats: ReturnType<typeof TurretChannel.getStats>;
  private readonly chargeUp: Tick;
  private readonly cooldown = new Tick(0, 1, 0, 0);

  constructor(player: Player) {
    super();
    this.stats = TurretChannel.getStats(player);
    this.chargeUp = new Tick(0, 1, this.stats.chargeUpRate, 0);
  }

  override get tooltipFill(): number {
    return this.chargeUp.ratio;
  }

  private static getStats(player: Player) {
    return {
      chargeUpRate: .004 * player.statSet.get(StatId.ABILITY_COOLDOWN),
      projectileSize: new Vector(.02).scale(player.statSet.get(StatId.ABILITY_RANGE)),
      damage: player.statSet.get(StatId.ABILITY_POWER),
    };
  }

  override runAfter(game: Game, player: Player): void {
    if (!controls.ability.get(game.input)) {
      this.chargeUp.update(-Infinity);
      this.cooldown.update(-Infinity);
      return;
    }

    let velocity = game.input.mousePosition.subtract(new Vector(.5)).unit;
    player.physique!.velocity = velocity.scale(-.003);

    this.chargeUp.update();
    this.cooldown.update(this.chargeUp.value);

    if (this.chargeUp.value > this.chargeUp.max / 2)
      player.jumps.update(Infinity);

    if (this.cooldown.value === this.cooldown.max) {
      this.cooldown.update(-Infinity);
      let noiseVelocity = velocity.scale(.06).add(new Vector(rand(-1, 1), rand(-1, 1)).scale(.01));
      game.addEntity(new AttackProjectile(PhysicsLayer.FRIENDLY_PROJECTILE, player.physique!.position, this.stats.projectileSize, noiseVelocity, true, 100, this.stats.damage));
    }
  }
}
