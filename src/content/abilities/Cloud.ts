import {Game} from '../../engine/game/Game.js';
import {Tick} from '../../engine/util/Tick.js';
import {DotCloud} from '../entities/DotCloud.js';
import {Player} from '../entities/Player.js';
import {controls} from '../input/Control.js';
import {Ability} from './Ability.js';

export class Cloud extends Ability {
  private cooldown: Tick = Tick.countdown(75);

  override runAfter(game: Game, player: Player): void {
    this.cooldown.update();
    if (controls.ability.get(game.input) && !this.cooldown.value) {
      this.cooldown.update(Infinity);
      game.addEntity(new DotCloud(player.physique!.position));
    }
  }
}
