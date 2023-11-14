import * as PIXI from 'pixi.js';
import {Entity} from '../entities/Entity.js';
import {Vector} from '../util/Vector.js';
import {Game} from './Game.js';

export class GraphicsHolder extends Entity {
  private readonly entities = new PIXI.Container();
  private readonly tooltips = new PIXI.Container();
  private readonly uis = new PIXI.Container();

  constructor(container: PIXI.Container) {
    super();
    container.addChild(this.entities);
    container.addChild(this.tooltips);
    container.addChild(this.uis);
  }

  addEntity(entity: Entity) {
    if (entity.container)
      this.entities.addChild(entity.container);
    if (entity.tooltipContainer)
      this.tooltips.addChild(entity.tooltipContainer);
    if (entity.uiContainer)
      this.uis.addChild(entity.uiContainer);
  }

  removeEntity(entity: Entity) {
    if (entity.container)
      this.entities.removeChild(entity.container);
    if (entity.tooltipContainer)
      this.tooltips.removeChild(entity.tooltipContainer);
    if (entity.uiContainer)
      this.uis.removeChild(entity.uiContainer);
  }

  override update(game: Game) {
    let position = game.camera.xy(new Vector(0));
    let scale = game.camera.wh(new Vector(1));
    this.entities.position = position;
    this.entities.scale = scale;
    this.tooltips.position = position;
    this.tooltips.scale = scale;
  }
}
