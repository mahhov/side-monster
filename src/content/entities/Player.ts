import * as PIXI from 'pixi.js';
import {Brain} from '../../engine/Brain.js';
import {Entity} from '../../engine/entities/Entity.js';
import {Particle} from '../../engine/entities/Particle.js';
import {Game} from '../../engine/Game.js';
import {controls} from '../../engine/input/Control.js';
import {PhysicsLayer} from '../../engine/physics/IntersectionMetadata.js';
import {Physique} from '../../engine/physics/Physique.js';
import {rand} from '../../engine/util/util.js';
import {Vector} from '../../engine/util/Vector.js';
import {AttackProjectile} from './AttackProjectile.js';
import {HookProjectile} from './HookProjectile.js';

export class Player extends Entity {
  private readonly maxJumps: number = 3;
  private jumps: number = this.maxJumps;
  private hook?: HookProjectile;
  private wasGrounded: boolean = false;
  private experience: number = 0;
  private lastVelocity: Vector = new Vector();

  private uiHealth = new PIXI.Graphics();
  private uiExperience = new PIXI.Graphics();

  constructor(position: Vector) {
    super(true, true, new Physique(PhysicsLayer.FRIENDLY_UNIT, position, new Vector(.1)), 100, Player.initBrain());
    this.addSpriteAndAdjustSize('../../resources/images/man.png');

    this.uiHealth = new PIXI.Graphics();
    this.uiGraphic!.addChild(this.uiHealth);
    this.uiExperience = new PIXI.Graphics();
    this.uiGraphic!.addChild(this.uiExperience);
  }

  static initBrain() {
    let brain = new Brain();
    brain
      .then(brain.gravity())
      .then(brain.friction());
    brain
      .when(brain.death())
      .then(brain.emitParticle(30, '../../resources/images/blue-blood.png'));
    return brain;
  }

  private static drawUiBar(game: Game, graphic: PIXI.Graphics, rowUp: number, color: number, bgColor: number, fill: number) {
    let margin = new Vector(.01);
    let size = new Vector(.4, .02);
    let position = new Vector(1)
      .subtract(size.multiply(new Vector(1, rowUp + 1)))
      .subtract(margin.multiply(new Vector(1, rowUp + 1)));
    graphic.clear();
    graphic.beginFill(bgColor);
    graphic.lineStyle(2, 0x333333);
    graphic.drawRect(...game.camera.uiXy(position).array, ...game.camera.uiXy(size).array);
    graphic.beginFill(color);
    graphic.drawRect(...game.camera.uiXy(position).array, ...game.camera.uiXy(size.multiply(new Vector(fill, 1))).array);
  }

  override update(game: Game) {
    let velocityChange = this.physique!.velocity.subtract(this.lastVelocity);
    this.lastVelocity = this.physique!.velocity;

    this.flipped = game.input.mousePosition.x < .5;
    if (this.physique!.grounded || this.physique!.climbing)
      this.jumps = this.maxJumps;

    let horizAcc = this.physique!.grounded ? .003 : 0.0014;
    let jumpPower = .0195;
    let jumpHorizBoost = 1.5;
    let climbJumpHorizBoost = 50;
    let hoverPower = .00135;
    let downHoverPower = hoverPower * 3;
    let hookPower = .0015;
    let hookPullback = .15;

    // walk
    if (controls.moveLeft.get(game.input))
      this.physique!.velocity.x -= horizAcc;
    if (controls.moveRight.get(game.input))
      this.physique!.velocity.x += horizAcc;
    // jump
    if (controls.jump.get(game.input) && this.jumps && this.physique!.velocity.y > -jumpPower) {
      this.physique!.velocity = this.physique!.velocity.setY(-jumpPower);
      this.jumps--;
      if (this.physique!.grounded)
        this.physique!.velocity.x *= jumpHorizBoost;
      // todo climbing logic isn't accurate
      // if (this.physique!.climbing)
      //   this.physique!.velocity.x *= -climbJumpHorizBoost;
      [...Array(50)].forEach(() =>
        game.addEntity(new Particle('../../resources/images/blue-blood.png', this.physique!.position, new Vector(.01), new Vector(rand(-.001, .001), rand(0, .001)), 100)));
    }
    // hover
    if (controls.hover.get(game.input)) {
      this.physique!.velocity.y -= hoverPower;
      if (rand() > .5)
        game.addEntity(new Particle('../../resources/images/blue-blood.png', this.physique!.position, new Vector(.01), new Vector(rand(-.001, .001), rand(0, .001)), 100));
    }
    if (controls.hoverDown.get(game.input))
      this.physique!.velocity.y += downHoverPower;
    // hook
    if (controls.hook.get(game.input)) {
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
    if (this.physique!.grounded && !this.wasGrounded) {
      let scale = Math.max(-velocityChange.y * 100 - 4, 1);
      [...Array(Math.ceil(50 * scale))].forEach(() =>
        game.addEntity(new Particle('../../resources/images/blue-blood.png', this.physique!.position, new Vector(.01), new Vector(rand(-.001, .001), rand(0, .001)).scale(scale), 100)));
      game.addEntity(new AttackProjectile(PhysicsLayer.FRIENDLY_STILL_PROJECTILE, this.physique!.position, this.physique!.size.multiply(new Vector(4, 1.5)).scale(scale), new Vector(), 1, 10));
    }
    this.wasGrounded = !!this.physique!.grounded;

    Player.drawUiBar(game, this.uiHealth, 2, 0xcc0000, 0x330000, this.life!.value / this.life!.max);
    Player.drawUiBar(game, this.uiExperience, 1, 0x00cc00, 0x003300, this.experience / 20);
    super.update(game);
  }

  addExperience(amount: number) {
    this.experience += amount;
    // todo level up
    this.experience = this.experience % 20;
  }
}
