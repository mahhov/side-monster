import {Vector} from '../util/Vector.js';
import {Entity} from './Entity.js';
import {PhysicsLayer} from '../physics/IntersectionMetadata.js';
import {Physique} from '../physics/Physique.js';

export class Monster extends Entity {
  constructor(position: Vector) {
    super(true, new Physique(PhysicsLayer.HOSTILE_UNIT, position, new Vector(.05, .05)));
    this.addSpriteAndAdjustSize('../resources/monster.png');
  }
}
