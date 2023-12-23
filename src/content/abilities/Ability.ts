import {Game} from '../../engine/game/Game.js';
import {Player} from '../entities/Player.js';

export abstract class Ability {
  runBefore(game: Game, player: Player): void {
  }

  runAfter(game: Game, player: Player): void {
  }
}
