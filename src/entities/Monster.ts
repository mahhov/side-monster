import {Vector} from '../util/Vector.js';
import {Entity} from './Entity.js';
import {PhysicsLayer} from '../physics/IntersectionMetadata.js';

export class Monster extends Entity {
  constructor(position: Vector) {
    super(true, PhysicsLayer.HOSTILE_UNIT);
    this.physique!.position = position;
    this.physique!.size = new Vector(.05, .05);
    this.addSpriteAndAdjustSize('../resources/monster.png');
  }
}
