import {PositionalEntity} from './PositionalEntity.js';
import {Vector} from '../util/Vector.js';

export class Monster extends PositionalEntity {
  constructor(position: Vector) {
    super(true, position, new Vector(.05, .05));
    this.addSpriteAndAdjustSize('../resources/monster.png');
  }
}
