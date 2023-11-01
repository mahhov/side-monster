import * as PIXI from 'pixi.js';
import {Brain} from '../Brain.js';
import {Game} from '../Game.js';
import {MouseButton} from '../input/Input.js';
import {PhysicsLayer} from '../physics/IntersectionMetadata.js';
import {Physique} from '../physics/Physique.js';
import {rand} from '../util/util.js';
import {Vector} from '../util/Vector.js';
import {AttackProjectile} from './AttackProjectile.js';
import {Entity} from './Entity.js';
import {HookProjectile} from './HookProjectile.js';
import {Particle} from './Particle.js';

export class Player extends Entity {
  private readonly maxJumps: number = 3;
  private jumps: number = this.maxJumps;
  private hook?: HookProjectile;
  private wasGrounded: boolean = false;

  private uiHealth = new PIXI.Graphics();

  constructor(position: Vector) {
    super(true, true, new Physique(PhysicsLayer.FRIENDLY_UNIT, position, new Vector(.1)), 100, Player.initBrain());
    this.addSpriteAndAdjustSize('../../resources/man.png');

    this.uiHealth = new PIXI.Graphics();
    this.uiGraphic!.addChild(this.uiHealth);
    this.uiGraphic!.addChild(this.uiAttack);
  }

  static initBrain() {
    let brain = new Brain();
    brain
      .then(brain.gravity())
      .then(brain.friction());
    brain
      .when(brain.death())
      .then(brain.emitParticle(30, '../../resources/blue-blood.png'));
    return brain;
  }

  private static drawUiBar(game: Game, graphic: PIXI.Graphics, rowUp: number, color: number, fill: number) {
    let margin = new Vector(.01);
    let size = new Vector(.4, .02);
    let position = new Vector(1)
      .subtract(size.multiply(new Vector(1, rowUp + 1)))
      .subtract(margin.multiply(new Vector(1, rowUp + 1)));
    graphic.clear();
    graphic.beginFill(0x000000);
    graphic.lineStyle(2, 0xFFFFFF);
    graphic.drawRect(...game.camera.uiXy(position).array, ...game.camera.uiXy(size).array);
    graphic.beginFill(color);
    graphic.drawRect(...game.camera.uiXy(position).array, ...game.camera.uiXy(size.multiply(new Vector(fill, 1))).array);
  }

  override update(game: Game) {
    this.flipped = game.input.mousePosition.x < .5;
    if (this.physique!.grounded || this.physique!.climbing)
      this.jumps = this.maxJumps;
    this.attacks.update();

    let horizAcc = this.physique!.grounded ? .003 : .00045;
    let jumpPower = .0195;
    let jumpHorizBoost = 1.5;
    let climbJumpHorizBoost = 50;
    let hoverPower = .00135;
    let hookPower = .0015;
    let hookPullback = .15;

    // walk
    if (game.input.getKeyState('a').active)
      this.physique!.velocity.x -= horizAcc;
    if (game.input.getKeyState('d').active)
      this.physique!.velocity.x += horizAcc;
    // jump
    if (game.input.getKeyState('w').pressed && this.jumps && this.physique!.velocity.y > -jumpPower) {
      this.physique!.velocity = this.physique!.velocity.setY(-jumpPower);
      this.jumps--;
      if (this.physique!.grounded)
        this.physique!.velocity.x *= jumpHorizBoost;
      // todo climbing logic isn't accurate
      // if (this.physique!.climbing)
      //   this.physique!.velocity.x *= -climbJumpHorizBoost;
      [...Array(50)].forEach(() =>
        game.addEntity(new Particle('../../resources/blue-blood.png', this.physique!.position, new Vector(.01), new Vector(rand(-.001, .001), rand(0, .001)), 100)));
    }
    // hover
    if (game.input.getKeyState('w').active) {
      this.physique!.velocity.y -= hoverPower;
      if (rand() > .5)
        game.addEntity(new Particle('../../resources/blue-blood.png', this.physique!.position, new Vector(.01), new Vector(rand(-.001, .001), rand(0, .001)), 100));
    }
    if (game.input.getKeyState('s').active)
      this.physique!.velocity.y += hoverPower;
    // hook
    if (game.input.getKeyState('shift').active || game.input.getMouseState(MouseButton.LEFT).active) {
      if (!this.hook) {
        this.hook = new HookProjectile(this, game.input.mousePosition.subtract(new Vector(.5)).unit);
        game.addEntity(this.hook);
      }
    } else if (this.hook) {
      game.removeEntity(this.hook);
      this.hook = undefined;
    }
    if (this.hook && this.hook.physique!.velocity.zero) {
      let delta = this.hook.physique!.position.subtract(this.physique!.position).unit;
      let dot = this.physique!.velocity.multiply(delta);
      let project = dot.x + dot.y;
      if (project < 0)
        this.physique!.velocity = this.physique!.velocity.subtract(delta.scale(project * hookPullback));
      this.physique!.velocity = this.physique!.velocity.add(delta.scale(hookPower));
    }
    // attack
    if (this.physique!.grounded && !this.wasGrounded)
      game.addEntity(new AttackProjectile(PhysicsLayer.FRIENDLY_STILL_PROJECTILE, Brain.under(this), this.physique!.size.multiply(new Vector(3, 1.5)), new Vector(), 1, 10));
    this.wasGrounded = !!this.physique!.grounded;

    Player.drawUiBar(game, this.uiHealth, 1, 0xff0000, this.life!.value / this.life!.max);
    Player.drawUiBar(game, this.uiAttack, 0, 0x008800, this.attacks!.value / this.attacks!.max);
    super.update(game);
  }
}
