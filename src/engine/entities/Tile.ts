import {PhysicsLayer} from '../physics/IntersectionMetadata.js';
import {Physique} from '../physics/Physique.js';
import {Vector} from '../util/Vector.js';
import {Entity} from './Entity.js';

export class Tile extends Entity {
  constructor(topLeft: Vector, size: Vector, texturePath: string) {
    super(true, false, false, new Physique(PhysicsLayer.PASSIVE, topLeft.add(size.scale(.5)), size));
    this.addSpriteAndAdjustSize(texturePath);
  }
}
