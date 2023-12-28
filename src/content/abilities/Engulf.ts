import {Game} from '../../engine/game/Game.js';
import {PhysicsLayer} from '../../engine/physics/IntersectionMetadata.js';
import {Vector} from '../../engine/util/Vector.js';
import {StatId} from '../data/StatId.js';
import {AreaDamage} from '../entities/AreaDamage.js';
import {Player} from '../entities/Player.js';
import {controls} from '../input/Control.js';
import {Ability} from './Ability.js';

export class Engulf extends Ability {
  private readonly stats: ReturnType<typeof Engulf.getStats>;

  constructor(player: Player) {
    super();
    this.stats = Engulf.getStats(player);
  }

  get tooltipFill(): number {
    return 1;
  }

  private static getStats(player: Player) {
    return {
      size: new Vector(.2).scale(player.statSet.get(StatId.ABILITY_RANGE)),
      damage: .2 * player.statSet.get(StatId.ABILITY_POWER),
    };
  }

  override runAfter(game: Game, player: Player): void {
    if (!controls.ability.get(game.input))
      return;

    let velocity = game.input.mousePosition.subtract(new Vector(.5)).unit;
    player.physique!.velocity = velocity.scale(.02);

    player.life!.update(-.1);
    game.addEntity(new AreaDamage(PhysicsLayer.HOSTILE_UNIT, player.physique!.position, this.stats.size, 0, this.stats.damage));
  }
}
