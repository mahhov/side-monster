import {Entity} from '../entities/Entity.js';
import {Game} from '../Game.js';
import {PositionalEntity} from '../entities/PositionalEntity.js';

export enum PhysicsLayer {
  NONE,
  IMMOBILE,
  MOBILE,
}

export class Physics extends Entity {
  layers: Record<PhysicsLayer, PositionalEntity[]> = {
    [PhysicsLayer.NONE]: [],
    [PhysicsLayer.IMMOBILE]: [],
    [PhysicsLayer.MOBILE]: [],
  };

  addEntity(layer: PhysicsLayer, entity: PositionalEntity) {
    this.layers[layer].push(entity);
  }

  update(game: Game) {
    this.layers[PhysicsLayer.MOBILE].forEach(e => {
      e.position.y += .001;
    });
  }
}
