import * as PIXI from 'pixi.js';
import {Game} from '../Game.js';
import {MouseButton} from '../input/Input.js';
import {PhysicsLayer} from '../physics/IntersectionMetadata.js';
import {Physique} from '../physics/Physique.js';
import {Tick} from '../util/Tick.js';
import {Vector} from '../util/Vector.js';
import {AttackProjectile} from './AttackProjectile.js';
import {Entity} from './Entity.js';

export class Player extends Entity {
  private readonly maxJumps: number = 3;
  private jumps: number = this.maxJumps;
  private attacks = new Tick(0, 3, .05, 3);

  constructor(position: Vector) {
    super(true, true, new Physique(PhysicsLayer.FRIENDLY_UNIT, position, new Vector(.1)), 100);
    this.addSpriteAndAdjustSize('../../resources/man.png');

    let graphics = new PIXI.Graphics();
    graphics.beginFill(0xFFFF00);
    graphics.lineStyle(5, 0xFF0000);
    graphics.drawRect(0, 0, 300, 200);
    this.uiGraphic!.addChild(graphics);
  }

  override update(game: Game) {
    this.flipped = game.input.mousePosition.x < .5;
    if (this.physique!.grounded)
      this.jumps = this.maxJumps;
    this.attacks.update();

    let horizAcc = this.physique!.grounded ? .003 : .00045;
    let jumpPower = .0195;
    let jumpHorizBoost = 1.5;
    let hoverPower = .00135;

    if (game.input.getKeyState('a').active)
      this.physique!.velocity.x -= horizAcc;
    if (game.input.getKeyState('d').active)
      this.physique!.velocity.x += horizAcc;
    if (game.input.getKeyState('w').pressed && this.jumps && this.physique!.velocity.y > -jumpPower) {
      this.physique!.velocity = this.physique!.velocity.setY(-jumpPower);
      this.jumps--;
      if (this.physique!.grounded)
        this.physique!.velocity.x *= jumpHorizBoost;
    }
    if (game.input.getKeyState('w').active)
      this.physique!.velocity.y -= hoverPower;
    if (game.input.getKeyState('s').active)
      this.physique!.velocity.y += hoverPower;
    if ((game.input.getKeyState(' ').pressed || game.input.getMouseState(MouseButton.LEFT).pressed) && this.attacks.value > 1) {
      this.attacks.update(-1);
      // let velocity = game.input.mousePosition.subtract(new Vector(.5)).unit.scale(.1);
      game.addEntity(new AttackProjectile(PhysicsLayer.FRIENDLY_STILL_PROJECTILE, game.brain.inFront(this), new Vector(.1), new Vector(), 5, 1));
    }

    super.update(game);
  }
}
