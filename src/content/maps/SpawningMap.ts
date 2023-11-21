import {Game} from '../../engine/game/Game.js';
import {Map} from '../../engine/maps/Map.js';
import {TextUi} from '../../engine/ui/TextUi.js';
import {rand} from '../../engine/util/util.js';
import {Vector} from '../../engine/util/Vector.js';
import {Player} from '../entities/Player.js';
import {ProceduralChunkMap} from './ProceduralChunkMap.js';

export class SpawningMap extends Map {
  protected readonly text: TextUi;
  protected readonly size: Vector;

  constructor(game: Game, size: Vector) {
    super(false, false, true);

    this.size = ProceduralChunkMap.getScaledSize(size);
    ProceduralChunkMap.loadChunks(game, size);
    ProceduralChunkMap.loadWalls(game, size);
    game.addPlayer(new Player(ProceduralChunkMap.getScaledSize(size.setX(1).subtract(new Vector(.5))), game));

    this.text = new TextUi('', new Vector(.5, .05), new Vector(.5, 0), {fill: '#fff'});
    this.uiContainer!.addChild(this.text.container);
  }

  protected get randPosition() {
    return this.size!.multiply(new Vector(rand(), rand()));
  }
}
