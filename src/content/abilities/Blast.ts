import {Particle, ParticleEffect} from '../../engine/entities/Particle.js';
import {Game} from '../../engine/game/Game.js';
import {PhysicsLayer} from '../../engine/physics/IntersectionMetadata.js';
import {Tick} from '../../engine/util/Tick.js';
import {Vector} from '../../engine/util/Vector.js';
import {StatId} from '../data/StatId.js';
import {AreaDamage} from '../entities/AreaDamage.js';
import {Player} from '../entities/Player.js';
import {controls} from '../input/Control.js';
import {Ability} from './Ability.js';

export class Blast extends Ability {
  private readonly charge: Tick;

  constructor(player: Player) {
    super();
    this.charge = new Tick(0, 1, .01 * player.statSet.get(StatId.ABILITY_COOLDOWN), 0);
  }

  private getSize(player: Player): Vector {
    return new Vector(player.statSet.get(StatId.ABILITY_RANGE)).scale(this.charge.value);
  }

  override runAfter(game: Game, player: Player): void {
    if (controls.ability.get(game.input)) {
      this.charge.update();
      game.addEntity(new Particle('../../resources/images/warning.png', player.physique!.position, this.getSize(player), new Vector(), 1, ParticleEffect.NONE));
    } else if (this.charge.value) {
      let damage = 50 * player.statSet.get(StatId.ABILITY_POWER) * this.charge.value;
      game.addEntity(new AreaDamage(PhysicsLayer.HOSTILE_UNIT, player.physique!.position, this.getSize(player), 0, damage));
      player.physique!.velocity = player.physique!.velocity.subtract(new Vector(0, .03).scale(this.charge.value));
      this.charge.update(-Infinity);
    }
  }
}
