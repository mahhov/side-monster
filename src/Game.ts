import {Camera} from './Camera.js';
import {Input} from './input/Input.js';
import {Map} from './maps/Map.js';
import * as PIXI from 'pixi.js';
import {Vector} from './util/Vector.js';
import {Entity} from './entities/Entity.js';
import {Player} from './entities/Player.js';

export class Game {
  input?: Input;
  camera?: Camera;
  player?: Player;
  private entities: Entity[] = [];
  private stage?: PIXI.Container;

  reset(MapClass: typeof Map, input: Input, stage: PIXI.Container, screenSize: Vector) {
    this.input = input;
    this.stage = stage;

    this.entities = [];
    this.addEntity(new MapClass());

    this.camera = new Camera(new Vector(), new Vector(1, 1), screenSize);
    this.addEntity(this.camera);
  }

  addEntity(entity: Entity) {
    this.entities.push(entity);
    if (entity.graphic)
      this.stage!.addChild(entity.graphic);
  }

  addPlayer(player: Player) {
    this.player = player;
    this.addEntity(player);
  }

  update() {
    this.entities.forEach(e => e.update(this));
  }
}
