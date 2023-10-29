import {Camera} from './camera/Camera.js';
import {Input} from './input/Input.js';
import {Map} from './maps/Map.js';
import * as PIXI from 'pixi.js';
import {Vector} from './util/Vector.js';
import {Entity} from './entities/Entity.js';
import {Player} from './entities/Player.js';
import {Physics} from './physics/Physics.js';
import {FollowCamera} from './camera/FollowCamera.js';

export class Game {
  readonly input: Input;
  private entities: Entity[] = [];
  private readonly stage: PIXI.Container;
  private readonly physics: Physics;
  readonly camera: Camera;
  readonly map: Map;
  player?: Player;

  constructor(MapClass: typeof Map, input: Input, stage: PIXI.Container, screenSize: Vector) {
    this.input = input;
    this.entities = [];
    this.stage = stage;
    this.physics = new Physics();
    this.camera = new FollowCamera(new Vector(), screenSize);
    this.map = new MapClass();
    this.addEntity(this.physics);
    this.addEntity(this.camera);
    this.addEntity(this.map);
  }

  addEntity(entity: Entity) {
    this.entities.push(entity);
    if (entity.graphic)
      this.stage.addChild(entity.graphic);
    if (entity.physique)
      this.physics.addPhysique(entity.physique);
  }

  addPlayer(player: Player) {
    this.player = player;
    this.addEntity(player);
  }

  removeEntity(entity: Entity) {
    this.entities = this.entities.filter(e => e !== entity);
    if (entity.graphic)
      this.stage.removeChild(entity.graphic);
    if (entity.physique)
      this.physics.removePhysique(entity.physique);
  }

  update() {
    this.entities.forEach(e => e.update(this));
  }
}
