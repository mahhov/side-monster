import * as PIXI from 'pixi.js';
import {Camera} from '../../engine/camera/Camera.js';
import {Game} from '../../engine/game/Game.js';
import {Vector} from '../../engine/util/Vector.js';
import {ProceduralChunkMap} from './ProceduralChunkMap.js';

export class SurviveMap extends ProceduralChunkMap {
  private readonly text: PIXI.Text;

  constructor(camera: Camera) {
    super(false, true);
    this.text = new PIXI.Text('Test', {fill: '#fff'});
    this.text.anchor.set(.5);
    this.text.position = camera.uiXy(new Vector(.5, .05));
    this.uiContainer!.addChild(this.text);
  }

  override update(game: Game) {
    super.update(game);
  }
}
