import * as PIXI from 'pixi.js';
import {Container} from 'pixi.js';
import {Vector} from '../util/Vector.js';
import {PositionalEntity} from './PositionalEntity.js';

export class Tile extends PositionalEntity {
  private readonly texture: PIXI.Texture;

  constructor(position: Vector, size: Vector, texture: PIXI.Texture) {
    super(position, size);
    this.texture = texture;
  }

  static createGrassTile(position: Vector) {
    return new Tile(position, new Vector(.1), PIXI.Texture.from('https://pixijs.com/assets/bunny.png'));
  }

  createGraphic(): Container {
    let container = new PIXI.Container();
    let sprite = new PIXI.Sprite(this.texture);
    sprite.anchor.set(.5);
    container.addChild(sprite);
    return container;
  }
}
