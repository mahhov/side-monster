import * as PIXI from 'pixi.js';
import {Encounter} from '../../content/data/Encounter.js';
import {PlayerData} from '../../content/data/PlayerData.js';
import {Player} from '../../content/entities/Player.js';
import {SurviveMap} from '../../content/maps/SurviveMap.js';
import {Camera} from '../camera/Camera.js';
import {FollowCamera} from '../camera/FollowCamera.js';
import {Entity} from '../entities/Entity.js';
import {Input} from '../input/Input.js';
import {Map} from '../maps/Map.js';
import {Physics} from '../physics/Physics.js';
import {Vector} from '../util/Vector.js';
import {GraphicsHolder} from './GraphicsHolder.js';

export class Game {
  readonly input: Input; // not owned
  readonly playerData: PlayerData; // not owned
  private readonly graphicsHolder: GraphicsHolder;
  private entities: Entity[] = [];
  readonly physics: Physics;
  readonly camera: Camera;
  readonly map: Map;
  player?: Player;

  constructor(input: Input, playerData: PlayerData, stage: PIXI.Container, screenSize: Vector, encounter: Encounter) {
    this.input = input;
    this.playerData = playerData;
    this.graphicsHolder = new GraphicsHolder(stage);
    this.entities = [];
    this.physics = new Physics();
    this.camera = new FollowCamera(new Vector(), screenSize);
    this.map = new SurviveMap(this.camera);
    this.addEntity(this.physics);
    this.addEntity(this.camera);
    this.addEntity(this.map);
  }

  addEntity(entity: Entity) {
    this.entities.push(entity);
    this.graphicsHolder.addEntity(entity);
    if (entity.physique)
      this.physics.addPhysique(entity.physique);
  }

  addPlayer(player: Player) {
    this.player = player;
    this.addEntity(player);
  }

  removeEntity(entity: Entity) {
    if (entity === this.player)
      this.player = undefined;
    this.entities = this.entities.filter(e => e !== entity);
    this.graphicsHolder.removeEntity(entity);
    if (entity.physique)
      this.physics.removePhysique(entity.physique);
  }

  update() {
    this.entities.forEach(e => e.update(this));
  }
}
