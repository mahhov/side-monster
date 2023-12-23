import {Game} from '../../engine/game/Game.js';
import {Player} from '../entities/Player.js';

export abstract class Ability {
  abstract run(game: Game, player: Player): void
}
