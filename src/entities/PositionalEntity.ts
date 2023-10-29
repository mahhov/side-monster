import {Vector} from '../util/Vector.js';
import {Entity} from './Entity.js';
import {Game} from '../Game.js';
import * as PIXI from 'pixi.js';

export class PositionalEntity extends Entity {
  position: Vector;
  size: Vector;
  velocity: Vector;
  protected rotation: Vector;
  protected flipped: boolean = false;
  grounded: boolean = false;

  constructor(hasGraphic: boolean = false, position: Vector = new Vector(), size: Vector = new Vector(), velocity = new Vector(), rotation: Vector = new Vector()) {
    super(hasGraphic);
    this.position = position;
    this.size = size;
    this.velocity = velocity;
    this.rotation = rotation;
  }

  protected async addSpriteAndAdjustSize(texturePath: string) {
    let texture = await PIXI.Assets.load(texturePath);
    let sprite = new PIXI.Sprite(texture);
    sprite.anchor.set(.5);
    this.graphic!.addChild(sprite);
    // Shrink either width or height to match aspect ratio of texture.
    this.size = this.size.multiply(new Vector(texture.width, texture.height)).scale(1 / Math.max(texture.width, texture.height));
  }

  override update(game: Game) {
    if (this.graphic) {
      this.graphic.position = game.camera.xy(this.position);
      [this.graphic.width, this.graphic.height] = game.camera.wh(this.size).multiply(new Vector(this.flipped ? -1 : 1, 1)).array;
    }
  }
}
