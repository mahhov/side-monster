import {Entity} from './Entity.js';
import {Input} from '../input/Input.js';
import * as PIXI from 'pixi.js';
import {Camera} from '../graphics/Camera.js';
import {Vector} from '../util/Vector.js';

export class Player extends Entity {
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

  override update(camera: Camera) {
    if (this.input.getKeyState('a').active)
      this.position.x -= .01;
    if (this.input.getKeyState('d').active)
      this.position.x += .01;

    super.update(camera);
  }
}
