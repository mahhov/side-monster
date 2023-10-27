import {Player} from './entity/Player.js';
import {Input} from './input/Input.js';
import * as PIXI from 'pixi.js';
import {Entity} from './entity/Entity.js';
import {Camera} from './graphics/Camera.js';
import {Vector} from './util/Vector.js';

export class Game {
  private readonly stage: PIXI.Container;
  private readonly entities: Entity[] = [];

  constructor(stage: PIXI.Container) {
    this.stage = stage;
  }

  static CreateWalkGame(input: Input, stage: PIXI.Container) {
    let game = new Game(stage);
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
