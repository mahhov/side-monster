import {Game} from '../../engine/game/Game.js';
import {Tick} from '../../engine/util/Tick.js';
import {Vector} from '../../engine/util/Vector.js';
import {StatId} from '../data/StatId.js';
import {DotCloud} from '../entities/DotCloud.js';
import {Player} from '../entities/Player.js';
import {controls} from '../input/Control.js';
import {Ability} from './Ability.js';

export class Cloud extends Ability {
  private readonly stats: ReturnType<typeof Cloud.getStats>;
  private cooldown: Tick;

  constructor(player: Player) {
    super();
    this.stats = Cloud.getStats(player);
    this.cooldown = Tick.countdown(this.stats.cooldown);
  }

  override get tooltipFill(): number {
    return 1 - this.cooldown.ratio;
  }

  private static getStats(player: Player) {
    return {
      cooldown: 100 / player.statSet.get(StatId.ABILITY_COOLDOWN),
      duration: 50 * player.statSet.get(StatId.ABILITY_DURATION),
      maxSize: new Vector(1).scale(player.statSet.get(StatId.ABILITY_RANGE)),
      damage: .1 * player.statSet.get(StatId.ABILITY_POWER),
    };
  }

  override runAfter(game: Game, player: Player): void {
    this.cooldown.update();
    if (controls.ability.get(game.input) && !this.cooldown.value) {
      this.cooldown.update(Infinity);
      game.addEntity(new DotCloud(player.physique!.position, 250, this.stats.duration,
        this.stats.maxSize, this.stats.damage));
    }
  }
}
