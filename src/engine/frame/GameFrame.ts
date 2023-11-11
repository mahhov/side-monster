import {PlayerData} from '../../content/data/PlayerData.js';
import {controls} from '../../content/input/Control.js';
import {Game} from '../game/Game.js';
import {Input} from '../input/Input.js';
import {Map} from '../maps/Map.js';
import {Vector} from '../util/Vector.js';
import {Frame} from './Frame.js';

export class GameFrame extends Frame {
  private readonly input: Input;
  private readonly playerData: PlayerData;
  private readonly screenSize: Vector;
  private readonly MapClass: typeof Map;
  private game?: Game;

  constructor(input: Input, playerData: PlayerData, screenSize: Vector, MapClass: typeof Map) {
    super();
    this.input = input;
    this.playerData = playerData;
    this.screenSize = screenSize;
    this.MapClass = MapClass;
  }

  override onActivate() {
    this.container.removeChildren();
    this.game = new Game(this.input, this.playerData, this.container, this.screenSize, this.MapClass);
  }

  override update(input: Input) {
    if (controls.pause.get(input))
      this.emit('pause');
    else
      this.game!.update();
  }
}
