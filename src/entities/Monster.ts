import {PositionalEntity} from './PositionalEntity.js';
import {Vector} from '../util/Vector.js';
import * as PIXI from 'pixi.js';

export class Monster extends PositionalEntity {
  constructor(position: Vector) {
    super(true, position, new Vector(.05, .05).multiply(new Vector(18, 25).scale(1 / 25)));

    let texture = PIXI.Texture.from('../resources/monster.png');
    let sprite = new PIXI.Sprite(texture);
    sprite.anchor.set(.5);
    this.graphic!.addChild(sprite);
  }


}
