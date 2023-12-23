import {Game} from '../../engine/game/Game.js';
import {PhysicsLayer} from '../../engine/physics/IntersectionMetadata.js';
import {Vector} from '../../engine/util/Vector.js';
import {AttackProjectile} from '../entities/AttackProjectile.js';
import {Player} from '../entities/Player.js';
import {controls} from '../input/Control.js';
import {Ability} from './Ability.js';

export class Engulf extends Ability {
  override runAfter(game: Game, player: Player): void {
    if (!controls.ability.get(game.input))
      return;

    let velocity = game.input.mousePosition.subtract(new Vector(.5)).unit;
    player.physique!.velocity = velocity.scale(.04);

    player.life!.update(-.1);
    game.addEntity(new AttackProjectile(PhysicsLayer.FRIENDLY_STILL_PROJECTILE, player.physique!.position, new Vector(.2), new Vector(), 0, .2));
  }
}
