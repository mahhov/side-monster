import * as PIXI from 'pixi.js';
import {Vector} from '../util/Vector.js';
import {PositionalEntity} from './PositionalEntity.js';
import {Game} from '../Game.js';

export class Tile extends PositionalEntity {
  static readonly grassTexture = PIXI.Texture.from('../resources/green.png');

  private texture;

  constructor(position: Vector, size: Vector, texture: PIXI.Texture) {
    super(true, position, size);

    this.texture = texture;
    let sprite = new PIXI.Sprite(texture);
    this.graphic!.addChild(sprite);
  }

  override update(game: Game) {
    super.update(game);

    [this.graphic!.width, this.graphic!.height] = game.camera!.wh(this.size).array;
  }
}
