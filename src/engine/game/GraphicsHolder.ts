import * as PIXI from 'pixi.js';
import {Entity} from '../entities/Entity.js';

export class GraphicsHolder {
  private readonly graphics = new PIXI.Container();
  private readonly tooltipGraphics = new PIXI.Container();
  private readonly uiGraphics = new PIXI.Container();

  constructor(stage: PIXI.Container) {
    stage.addChild(this.graphics);
    stage.addChild(this.tooltipGraphics);
    stage.addChild(this.uiGraphics);
  }

  addEntity(entity: Entity) {
    if (entity.container)
      this.graphics.addChild(entity.container);
    if (entity.tooltipContainer)
      this.tooltipGraphics.addChild(entity.tooltipContainer);
    if (entity.uiContainer)
      this.uiGraphics.addChild(entity.uiContainer);
  }

  removeEntity(entity: Entity) {
    if (entity.container)
      this.graphics.removeChild(entity.container);
    if (entity.tooltipContainer)
      this.tooltipGraphics.removeChild(entity.tooltipContainer);
    if (entity.uiContainer)
      this.uiGraphics.removeChild(entity.uiContainer);
  }
}
