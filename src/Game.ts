import {Camera} from './camera/Camera.js';
import {Input} from './input/Input.js';
import {Map} from './maps/Map.js';
import * as PIXI from 'pixi.js';
import {Vector} from './util/Vector.js';
import {Entity} from './entities/Entity.js';
import {Player} from './entities/Player.js';
import {Physics} from './physics/Physics.js';
import {FollowCamera} from './camera/FollowCamera.js';
import {PhysicsLayer} from './physics/IntersectionMetadata.js';

export class Game {
  readonly input: Input;
  private entities: Entity[] = [];
  private readonly stage: PIXI.Container;
  private readonly physics: Physics;
  readonly camera: Camera;
  player?: Player;

  constructor(MapClass: typeof Map, input: Input, stage: PIXI.Container, screenSize: Vector) {
    this.input = input;
    this.entities = [];
    this.stage = stage;
    this.physics = new Physics();
    this.camera = new FollowCamera(new Vector(), screenSize);
    this.addEntity(new MapClass());
    this.addEntity(this.physics);
    this.addEntity(this.camera);
  }

  addEntity(entity: Entity, physicsLayer: PhysicsLayer = PhysicsLayer.IGNORE) {
    this.entities.push(entity);
    this.physics.addEntity(physicsLayer, entity);
    if (entity.graphic)
      this.stage.addChild(entity.graphic);
  }

  addPlayer(player: Player) {
    this.player = player;
    this.addEntity(player, PhysicsLayer.FRIENDLY_UNIT);
  }

  removeEntity(entity: Entity) {
    this.entities = this.entities.filter(e => e !== entity);
    this.physics.removeEntity(entity);
    if (entity.graphic)
      this.stage.removeChild(entity.graphic);
  }

  update() {
    this.entities.forEach(e => e.update(this));
  }
}
