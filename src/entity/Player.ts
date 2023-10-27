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

  static override createGraphic() {
    const container = new PIXI.Container();
    const texture = PIXI.Texture.from('https://pixijs.com/assets/bunny.png');
    const bunny = new PIXI.Sprite(texture);
    bunny.anchor.set(.5);
    container.addChild(bunny);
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
