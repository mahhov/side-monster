import * as PIXI from 'pixi.js';
import {Brain} from '../Brain.js';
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

  private uiHealth = new PIXI.Graphics();

  constructor(position: Vector) {
    super(true, true, new Physique(PhysicsLayer.FRIENDLY_UNIT, position, new Vector(.1)), 100, Player.initBrain());
    this.addSpriteAndAdjustSize('../../resources/man.png');

    this.uiHealth = new PIXI.Graphics();
    this.uiGraphic!.addChild(this.uiHealth);
  }

  static initBrain() {
    let brain = new Brain();
    brain
      .when(brain.death())
      .then(brain.bleed(30, '../../resources/blue-blood.png'));
    return brain;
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
      game.addEntity(new AttackProjectile(PhysicsLayer.FRIENDLY_STILL_PROJECTILE, Brain.inFront(this), new Vector(.1), new Vector(), 5, 1));
    }

    this.uiHealth.clear();
    this.uiHealth.beginFill(0x000000);
    this.uiHealth.lineStyle(2, 0xFFFFFF);
    let size = new Vector(.4, .02);
    this.uiHealth.drawRect(...game.camera.uiXy(new Vector(.99).subtract(size)).array, ...game.camera.uiXy(size).array);
    this.uiHealth.beginFill(0xFF0000);
    this.uiHealth.drawRect(...game.camera.uiXy(new Vector(.99).subtract(size)).array, ...game.camera.uiXy(size.multiply(new Vector(this.life!.value / this.life!.max, 1))).array);
    super.update(game);
  }
}
