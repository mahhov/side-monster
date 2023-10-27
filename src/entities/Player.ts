import {Input} from '../input/Input.js';
import * as PIXI from 'pixi.js';
import {Vector} from '../util/Vector.js';
import {PositionalEntity} from './PositionalEntity.js';
import {Game} from '../Game.js';

export class Player extends PositionalEntity {
  private input: Input;

  constructor(position: Vector, input: Input) {
    super(position);
    this.input = input;
  }

  override createGraphic() {
    let container = new PIXI.Container();
    let texture = PIXI.Texture.from('https://pixijs.com/assets/bunny.png');
    let sprite = new PIXI.Sprite(texture);
    sprite.anchor.set(.5);
    container.addChild(sprite);
    return container;
  }

  override update(game: Game) {
    if (this.input.getKeyState('a').active)
      this.position.x -= .01;
    if (this.input.getKeyState('d').active)
      this.position.x += .01;

    super.update(game);
  }
}
