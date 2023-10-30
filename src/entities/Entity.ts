import * as PIXI from 'pixi.js';
import {Container} from 'pixi.js';
import {Game} from '../Game.js';
import {Physique} from '../physics/Physique.js';
import {Vector} from '../util/Vector.js';
import {Tick} from '../util/Tick.js';
import {Brain} from '../brain/Brain.js';

export class Entity {
  readonly graphic?: Container;
  readonly physique?: Physique;
  readonly life?: Tick;
  protected flipped: boolean = false;

  constructor(hasGraphic: boolean = false, physique: Physique | undefined = undefined, maxLife: number = 0) {
    if (hasGraphic)
      this.graphic = new PIXI.Container();
    this.physique = physique;
    if (this.physique)
      this.physique.owner = this;
    if (maxLife)
      this.life = new Tick(0, maxLife, 0, maxLife);
  }

  protected async addSpriteAndAdjustSize(texturePath: string) {
    let texture = await PIXI.Assets.load(texturePath);
    let sprite = new PIXI.Sprite(texture);
    sprite.anchor.set(.5);
    this.graphic!.addChild(sprite);
    // Shrink either width or height to match aspect ratio of texture.
    if (this.physique)
      this.physique.size = this.physique.size.multiply(new Vector(texture.width, texture.height)).scale(1 / Math.max(texture.width, texture.height));
  }

  update(game: Game) {
    if (this.life?.value === 0)
      game.removeEntity(this);

    if (this.graphic && this.physique) {
      this.graphic.position = game.camera.xy(this.physique.position);
      [this.graphic.width, this.graphic.height] = game.camera.wh(this.physique.size).multiply(new Vector(this.flipped ? -1 : 1, 1)).array;
    }
  }
}
