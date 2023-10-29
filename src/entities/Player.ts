import {Vector} from '../util/Vector.js';
import {PositionalEntity} from './PositionalEntity.js';
import {Game} from '../Game.js';
import {MouseButton} from '../input/Input.js';
import {Timer} from '../util/Timer.js';
import {AttackProjectile} from './AttackProjectile.js';
import {PhysicsLayer} from '../physics/IntersectionMetadata.js';

export class Player extends PositionalEntity {
  private readonly maxJumps: number = 3;
  private jumps: number = this.maxJumps;
  private attacks = new Timer(0, 3, .05, 3);

  constructor(position: Vector) {
    super(true, position, new Vector(.05, .05));
    this.addSpriteAndAdjustSize('../resources/man.png');
  }

  override update(game: Game) {
    this.flipped = game.input.mousePosition.x < .5;
    if (this.grounded)
      this.jumps = this.maxJumps;
    this.attacks.update();

    let horizAcc = this.grounded ? .003 : .00045;
    let jumpPower = .0195;
    let jumpHorizBoost = 1.5;
    let hoverPower = .00135;

    if (game.input.getKeyState('a').active)
      this.velocity.x -= horizAcc;
    if (game.input.getKeyState('d').active)
      this.velocity.x += horizAcc;
    if (game.input.getKeyState('w').pressed && this.jumps && this.velocity.y > -jumpPower) {
      this.velocity = this.velocity.setY(-jumpPower);
      this.jumps--;
      if (this.grounded)
        this.velocity.x *= jumpHorizBoost;
    }
    if (game.input.getKeyState('w').active)
      this.velocity.y -= hoverPower;
    if (game.input.getKeyState('s').active)
      this.velocity.y += hoverPower;
    if ((game.input.getKeyState(' ').pressed || game.input.getMouseState(MouseButton.LEFT).pressed) && this.attacks.value > 1) {
      this.attacks.update(-1);
      let position = this.position.add(this.size.setY(0).scale(this.flipped ? -1 : 1));
      // let velocity = game.input.mousePosition.subtract(new Vector(.5)).unit.scale(.1);
      game.addEntity(new AttackProjectile(position, new Vector(), 20), PhysicsLayer.FRIENDLY_PROJECTILE);
    }

    super.update(game);
  }
}
