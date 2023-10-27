import {Player} from './entities/Player.js';
import {Input} from './input/Input.js';
import * as PIXI from 'pixi.js';
import {Entity} from './entities/Entity.js';
import {Camera} from './graphics/Camera.js';
import {Vector} from './util/Vector.js';

export class Map {
  private readonly stage: PIXI.Container;
  private readonly entities: Entity[] = [];

  constructor(stage: PIXI.Container) {
    this.stage = stage;
  }

  static CreateWalkGame(input: Input, stage: PIXI.Container) {
    let game = new Map(stage);
    game.addEntity(new Player(new Vector(.5), input));
    return game;
  }

  addEntity(entity: Entity) {
    this.entities.push(entity);
    this.stage.addChild(entity.graphic);
  }

  update(camera: Camera) {
    this.entities.forEach(e => e.update(camera));
  }
}
