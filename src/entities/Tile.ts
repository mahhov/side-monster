import * as PIXI from 'pixi.js';
import {Vector} from '../util/Vector.js';
import {PositionalEntity} from './PositionalEntity.js';

export class Tile extends PositionalEntity {
  static readonly grassTexture = PIXI.Texture.from('../resources/green.png');

  constructor(topLeft: Vector, size: Vector, texture: PIXI.Texture) {
    super(true, topLeft.add(size.scale(.5)), size);

    let sprite = new PIXI.Sprite(texture);
    sprite.anchor.set(.5);
    this.graphic!.addChild(sprite);
  }
}
