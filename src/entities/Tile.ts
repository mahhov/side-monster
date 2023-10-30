import {Vector} from '../util/Vector.js';
import {Entity} from './Entity.js';
import {PhysicsLayer} from '../physics/IntersectionMetadata.js';

export class Tile extends Entity {
  static readonly grassTexturePath = '../resources/green.png';

  constructor(topLeft: Vector, size: Vector, texturePath: string) {
    super(true, PhysicsLayer.PASSIVE);
    this.physique!.position = topLeft.add(size.copy.scale(.5));
    this.physique!.size = size;
    this.addSpriteAndAdjustSize(texturePath);
  }
}
