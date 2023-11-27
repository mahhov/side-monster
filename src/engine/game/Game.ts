import * as PIXI from 'pixi.js';
import {Encounter} from '../../content/data/Encounter.js';
import {PlayerData} from '../../content/data/PlayerData.js';
import {Player} from '../../content/entities/Player.js';
import {Camera} from '../camera/Camera.js';
import {FollowCamera} from '../camera/FollowCamera.js';
import {Entity} from '../entities/Entity.js';
import {Input} from '../input/Input.js';
import {Map} from '../maps/Map.js';
import {Physics} from '../physics/Physics.js';
import {Emitter} from '../util/Emitter.js';
import {DelayRepeat} from './Brain.js';
import {Brain2} from './Brain2.js';
import {GraphicsHolder} from './GraphicsHolder.js';

export class Game extends Emitter {
  readonly input: Input; // not owned
  readonly playerData: PlayerData; // not owned
  private readonly graphicsHolder: GraphicsHolder;
  private entities: Entity[] = [];
  readonly physics: Physics;
  readonly brain2: Brain2;
  readonly camera: Camera;
  readonly map: Map;
  readonly encounter: Encounter;
  player?: Player;

  constructor(input: Input, playerData: PlayerData, container: PIXI.Container, encounter: Encounter) {
    super();
    this.input = input;
    this.playerData = playerData;
    this.graphicsHolder = new GraphicsHolder(container);
    this.entities = [];
    this.physics = new Physics();
    this.brain2 = new Brain2();
    this.camera = new FollowCamera();
    this.encounter = encounter;
    this.map = encounter.beginEncounter(this);
    this.addEntity(this.graphicsHolder);
    this.addEntity(this.physics);
    this.addEntity(this.brain2);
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
    entity.removed = true;
    if (entity === this.player) {
      this.player = undefined;
      this.brain2.rule
        .delay(100, DelayRepeat.ONCE_AFTER_N)
        .then(() => this.emit('pause'));
    }
    this.entities = this.entities.filter(e => e !== entity);
    this.graphicsHolder.removeEntity(entity);
    if (entity.physique)
      this.physics.removePhysique(entity.physique);
  }

  update() {
    this.entities.forEach(e => e.update(this));

    // console.log(this.entities.length, Object.entries(this.entities
    // .map(e => e.constructor.name)
    // .reduce((counts, name) => {
    //   counts[name] ||= 0;
    //   counts[name]++;
    //   return counts;
    // }, {}))
    // .sort((a, b) => b[1] - a[1])
    // .map(a => a.join(': ')));
  }

  triggerExtraction() {
    this.encounter.addRewardPortalEnergy();
    this.emit('extractionPoint');
  }
}
