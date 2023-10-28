import {Input} from '../input/Input.js';
import * as PIXI from 'pixi.js';
import {Vector} from '../util/Vector.js';
import {PositionalEntity} from './PositionalEntity.js';
import {Game} from '../Game.js';

export class Player extends PositionalEntity {
  private input: Input;
  private readonly maxJumps: number = 3;
  private jumps: number = this.maxJumps;

  constructor(position: Vector, input: Input) {
    super(true, position, new Vector(.05, .05));
    this.input = input;

    let texture = PIXI.Texture.from('https://pixijs.com/assets/bunny.png');
    // let texture = PIXI.Texture.from('../resources/green.png');
    let sprite = new PIXI.Sprite(texture);
    sprite.anchor.set(.5);
    this.graphic!.addChild(sprite);
  }

  override update(game: Game) {
    if (this.grounded)
      this.jumps = this.maxJumps;

    let horizAcc = this.grounded ? .003 : .00045;
    let jumpPower = .0195;
    let jumpHorizBoost = 1.5;
    let hoverPower = .00135;

    if (this.input.getKeyState('a').active)
      this.velocity.x -= horizAcc;
    if (this.input.getKeyState('d').active)
      this.velocity.x += horizAcc;
    if (this.input.getKeyState('w').pressed && this.jumps && this.velocity.y > -jumpPower) {
      this.velocity = this.velocity.setY(-jumpPower);
      this.jumps--;
      if (this.grounded)
        this.velocity.x *= jumpHorizBoost;
    }
    if (this.input.getKeyState('w').active)
      this.velocity.y -= hoverPower;
    if (this.input.getKeyState('s').active)
      this.velocity.y += hoverPower;

    [this.graphic!.width, this.graphic!.height] = game.camera.wh(this.size).array;

    super.update(game);
  }
}
