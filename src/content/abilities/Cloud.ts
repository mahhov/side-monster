import {Game} from '../../engine/game/Game.js';
import {PhysicsLayer} from '../../engine/physics/IntersectionMetadata.js';
import {Tick} from '../../engine/util/Tick.js';
import {Vector} from '../../engine/util/Vector.js';
import {AttackProjectile} from '../entities/AttackProjectile.js';
import {Player} from '../entities/Player.js';
import {controls} from '../input/Control.js';
import {Ability} from './Ability.js';

class CloudSingle {
  private readonly charge = new Tick(0, 1.2, .004, 0);
  private readonly position: Vector;
  private area?: AttackProjectile;

  constructor(position: Vector) {
    this.position = position;
  }

  update(game: Game, player: Player) {
    if (this.area && this.area.physique!.intersectingPhysiques.includes(player.physique!))
      player.physique!.velocity = player.physique!.velocity.subtract(new Vector(0, .001));

    this.charge.update();
    this.area = new AttackProjectile(PhysicsLayer.FRIENDLY_STILL_PROJECTILE, this.position, new Vector(1).scale(Math.min(this.charge.value, 1)), new Vector(), 0, .2 * this.charge.value);
    game.addEntity(this.area);
  }

  done(): boolean {
    return this.charge.value === this.charge.max;
  }
}

export class Cloud extends Ability {
  private clouds: CloudSingle[] = [];
  private cooldown: Tick = Tick.countdown(120);

  override runAfter(game: Game, player: Player): void {
    this.cooldown.update();
    if (controls.ability.get(game.input) && !this.cooldown.value) {
      this.cooldown.update(Infinity);
      this.clouds.push(new CloudSingle(player.physique!.position));
    }

    this.clouds.forEach(cloud => cloud.update(game, player));
    this.clouds = this.clouds.filter(cloud => !cloud.done());
  }
}
