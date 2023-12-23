import {Game} from '../../engine/game/Game.js';
import {PhysicsLayer} from '../../engine/physics/IntersectionMetadata.js';
import {Tick} from '../../engine/util/Tick.js';
import {rand} from '../../engine/util/util.js';
import {Vector} from '../../engine/util/Vector.js';
import {AttackProjectile} from '../entities/AttackProjectile.js';
import {Player} from '../entities/Player.js';
import {controls} from '../input/Control.js';
import {Ability} from './Ability.js';

export class TurretChannel extends Ability {
  private readonly channel = new Tick(0, 1, .004, 0);
  private readonly rate = new Tick(0, 1, 0, 0);

  override runAfter(game: Game, player: Player): void {
    if (!controls.ability.get(game.input)) {
      this.channel.update(-Infinity);
      return;
    }

    let velocity = game.input.mousePosition.subtract(new Vector(.5)).unit;
    player.physique!.velocity = velocity.scale(-.003);

    this.channel.update();
    this.rate.update(this.channel.value);

    if (this.rate.value === this.rate.max) {
      this.rate.update(-Infinity);
      let noiseVelocity = velocity.scale(.06).add(new Vector(rand(-1, 1), rand(-1, 1)).scale(.01));
      game.addEntity(new AttackProjectile(PhysicsLayer.FRIENDLY_PROJECTILE, player.physique!.position, new Vector(.02), noiseVelocity, 100, 1));
    }
  }
}
