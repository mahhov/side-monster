import * as PIXI from 'pixi.js';
import {Brain} from '../game/Brain.js';
import {Game} from '../game/Game.js';
import {Physique} from '../physics/Physique.js';
import {Bar} from '../ui/Bar.js';
import {Tick} from '../util/Tick.js';
import {Vector} from '../util/Vector.js';

export abstract class Entity {
  readonly container?: PIXI.Container;
  readonly tooltipContainer?: PIXI.Container;
  readonly uiContainer?: PIXI.Container;
  readonly physique?: Physique;
  readonly life?: Tick;
  private readonly tooltipHealth?: Bar;
  readonly brain?: Brain;
  removed: boolean = false;
  flipped: boolean = false;

  constructor(hasGraphic: boolean = false, hasTooltipGraphic: boolean = false, hasUiGraphic: boolean = false, physique: Physique | undefined = undefined, life: number = 0, brain: Brain | undefined = undefined) {
    if (hasGraphic)
      this.container = new PIXI.Container();
    if (hasTooltipGraphic)
      this.tooltipContainer = new PIXI.Container();
    if (hasUiGraphic)
      this.uiContainer = new PIXI.Container();
    this.physique = physique;
    if (this.physique)
      this.physique.owner = this;
    if (life)
      this.life = new Tick(0, life, 0, life);
    if (hasTooltipGraphic && life) {
      let size = new Vector(.1, .02);
      this.tooltipHealth = new Bar(new Vector(), size, '#c00', '#300', '#c00');
      this.tooltipContainer!.addChild(this.tooltipHealth.container);
    }
    this.brain = brain;
  }

  protected async addSpriteAndAdjustSize(texturePath: string, centerAnchor: boolean = true) {
    let texture = await PIXI.Assets.load(texturePath);
    let sprite = new PIXI.Sprite(texture);
    if (centerAnchor)
      sprite.anchor.set(.5);
    this.container!.addChild(sprite);
    this.container!.visible = false;
    // Shrink either width or height to match aspect ratio of texture.
    if (this.physique)
      this.physique.size = this.physique.size.multiply(new Vector(1).ratio(new Vector(texture.width, texture.height)));
  }

  protected async addSpriteAndAdjustSize2(texturePath: string, centerAnchor: boolean = true, scale = 1 / 160) {
    let texture = await PIXI.Assets.load(texturePath);
    texture;
    let sprite = new PIXI.Sprite(texture);
    if (centerAnchor)
      sprite.anchor.set(.5);
    this.container!.addChild(sprite);
    this.container!.visible = false;
    if (this.physique)
      this.physique.size = new Vector(texture.width, texture.height).scale(scale);
  }

  update(game: Game) {
    if (this.brain)
      this.brain.run(game, this);

    // todo make life & graphic update a part of brain
    if (this.life?.value === 0)
      game.removeEntity(this);

    if (this.tooltipHealth)
      this.tooltipHealth.fill = this.life!.value / this.life!.max;

    if (this.container && this.physique) {
      this.container.position = this.physique.position;
      [this.container.width, this.container.height] = this.physique.size.multiply(new Vector(this.flipped ? -1 : 1, 1)).array;
      this.container.visible = true;
    }

    if (this.tooltipContainer && this.physique)
      this.tooltipContainer.position = this.physique.position
        .subtract(this.physique.size.multiply(new Vector(0, .5)))
        .subtract(new Vector(this.tooltipContainer.width, this.tooltipContainer.height).multiply(new Vector(.5, 1)))
        .subtract(new Vector(0, .04));
  }
}
