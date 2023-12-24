import {Particle, ParticleEffect} from '../../engine/entities/Particle.js';
import {Game} from '../../engine/game/Game.js';
import {PhysicsLayer} from '../../engine/physics/IntersectionMetadata.js';
import {Tick} from '../../engine/util/Tick.js';
import {Vector} from '../../engine/util/Vector.js';
import {AttackProjectile} from '../entities/AttackProjectile.js';
import {Player} from '../entities/Player.js';
import {controls} from '../input/Control.js';
import {Ability} from './Ability.js';

export class Blast extends Ability {
  private readonly charge = new Tick(0, 1, .01, 0);

  private get size(): Vector {
    return new Vector(1).scale(this.charge.value);
  }

  override runAfter(game: Game, player: Player): void {
    if (controls.ability.get(game.input)) {
      this.charge.update();
      game.addEntity(new Particle('../../resources/images/warning.png', player.physique!.position, this.size, new Vector(), 1, ParticleEffect.NONE));
    } else if (this.charge.value) {
      game.addEntity(new AttackProjectile(PhysicsLayer.FRIENDLY_STILL_PROJECTILE, player.physique!.position, this.size, new Vector(), 0, this.charge.value * 50));
      player.physique!.velocity = player.physique!.velocity.subtract(new Vector(0, .03).scale(this.charge.value));
      this.charge.update(-Infinity);
    }
  }
}
