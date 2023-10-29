import {Vector} from '../util/Vector.js';
import {PositionalEntity} from './PositionalEntity.js';

export class Tile extends PositionalEntity {
  static readonly grassTexturePath = '../resources/green.png';

  constructor(topLeft: Vector, size: Vector, texturePath: string) {
    super(true, topLeft.add(size.scale(.5)), size);
    this.addSpriteAndAdjustSize(texturePath);
  }
}
