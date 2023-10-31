import * as PIXI from 'pixi.js';
import {Entity} from './engine/entities/Entity.js';

export class GraphicsHolder {
  private readonly graphics = new PIXI.Container();
  private readonly uiGraphics = new PIXI.Container();

  constructor(stage: PIXI.Container) {
    stage.addChild(this.graphics);
    stage.addChild(this.uiGraphics);
  }

  addEntity(entity: Entity) {
    if (entity.graphic)
      this.graphics.addChild(entity.graphic);
    if (entity.uiGraphic)
      this.uiGraphics.addChild(entity.uiGraphic);
  }

  removeEntity(entity: Entity) {
    if (entity.graphic)
      this.graphics.removeChild(entity.graphic);
    if (entity.uiGraphic)
      this.uiGraphics.removeChild(entity.uiGraphic);
  }
}
