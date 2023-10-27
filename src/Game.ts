import {Camera} from './Camera.js';
import {Input} from './input/Input.js';
import {Map} from './maps/Map.js';
import * as PIXI from 'pixi.js';
import {Vector} from './util/Vector.js';
import {Entity} from './entities/Entity.js';
import {Player} from './entities/Player.js';
import {Physics, PhysicsLayer} from './physics/Physics.js';
import {PositionalEntity} from './entities/PositionalEntity.js';

export class Game {
  input?: Input;
  private entities: Entity[] = [];
  private stage?: PIXI.Container;
  private physics?: Physics;
  camera?: Camera;
  player?: Player;

  reset(MapClass: typeof Map, input: Input, stage: PIXI.Container, screenSize: Vector) {
    this.input = input;
    this.entities = [];
    this.stage = stage;
    this.addEntity(new MapClass());
    this.physics = new Physics();
    this.addEntity(this.physics);
    this.camera = new Camera(new Vector(), new Vector(1, 1), screenSize);
    this.addEntity(this.camera);
  }

  addEntity(entity: Entity, physicsLayer: PhysicsLayer = PhysicsLayer.NONE) {
    this.entities.push(entity);
    this.physics?.addEntity(physicsLayer, entity as PositionalEntity);
    if (entity.graphic)
      this.stage!.addChild(entity.graphic);
  }

  addPlayer(player: Player) {
    this.player = player;
    this.addEntity(player, PhysicsLayer.MOBILE);
  }

  update() {
    this.entities.forEach(e => e.update(this));
  }
}
