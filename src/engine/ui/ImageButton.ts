import * as PIXI from 'pixi.js';
import {Vector} from '../util/Vector.js';
import {Button} from './Button.js';

export class ImageButton extends Button {
  private sprite?: PIXI.Sprite;

  constructor(position: Vector, size: Vector) {
    super('', position, size);
  }

  set texturePath(texturePath: string | undefined) {
    if (this.sprite)
      this.container.removeChild(this.sprite);
    if (texturePath)
      PIXI.Assets.load(texturePath).then(texture => {
        this.sprite = new PIXI.Sprite(texture);
        this.sprite.position = this.position;
        [this.sprite.width, this.sprite.height] = this.size.array;
        this.container.addChild(this.sprite);
      });
  }
}
