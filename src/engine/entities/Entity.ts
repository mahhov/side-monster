import * as PIXI from 'pixi.js';
import {Brain} from '../Brain.js';
import {Game} from '../Game.js';
import {Physique} from '../physics/Physique.js';
import {Tick} from '../util/Tick.js';
import {Vector} from '../util/Vector.js';

export class Entity {
  readonly graphic?: PIXI.Container;
  readonly uiGraphic?: PIXI.Container;
  readonly physique?: Physique;
  readonly life?: Tick;
  readonly brain?: Brain;
  flipped: boolean = false;

  constructor(hasGraphic: boolean = false, hasUiGraphic: boolean = false, physique: Physique | undefined = undefined, life: number = 0, brain: Brain | undefined = undefined) {
    if (hasGraphic)
      this.graphic = new PIXI.Container();
    if (hasUiGraphic)
      this.uiGraphic = new PIXI.Container();
    this.physique = physique;
    if (this.physique)
      this.physique.owner = this;
    if (life)
      this.life = new Tick(0, life, 0, life);
    this.brain = brain;
  }

  protected async addSpriteAndAdjustSize(texturePath: string, centerAnchor: boolean = true) {
    let texture = await PIXI.Assets.load(texturePath);
    let sprite = new PIXI.Sprite(texture);
    if (centerAnchor)
      sprite.anchor.set(.5);
    this.graphic!.addChild(sprite);
    // Shrink either width or height to match aspect ratio of texture.
    if (this.physique)
      this.physique.size = this.physique.size.multiply(new Vector(texture.width, texture.height)).scale(1 / Math.max(texture.width, texture.height));
  }

  update(game: Game) {
    if (this.brain)
      this.brain.run(game, this);

    // todo make life, graphic update, and physics a part of brain
    if (this.life?.value === 0)
      game.removeEntity(this);

    else if (this.graphic && this.physique) {
      this.graphic.position = game.camera.xy(this.physique.position);
      [this.graphic.width, this.graphic.height] = game.camera.wh(this.physique.size).multiply(new Vector(this.flipped ? -1 : 1, 1)).array;
    }
  }
}
