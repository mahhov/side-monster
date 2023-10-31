import {Vector} from '../util/Vector.js';
import {Entity} from './Entity.js';
import {PhysicsLayer} from '../physics/IntersectionMetadata.js';
import {Physique} from '../physics/Physique.js';

export class Tile extends Entity {
  static readonly grassTexturePath = '../../resources/green.png';

  constructor(topLeft: Vector, size: Vector, texturePath: string) {
    super(true, false, new Physique(PhysicsLayer.PASSIVE, topLeft.add(size.scale(.5)), size));
    this.addSpriteAndAdjustSize(texturePath);
  }
}
