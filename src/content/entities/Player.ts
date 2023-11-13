import * as PIXI from 'pixi.js';
import {Entity} from '../../engine/entities/Entity.js';
import {Particle} from '../../engine/entities/Particle.js';
import {Brain} from '../../engine/game/Brain.js';
import {Game} from '../../engine/game/Game.js';
import {PhysicsLayer} from '../../engine/physics/IntersectionMetadata.js';
import {Physique} from '../../engine/physics/Physique.js';
import {Bar} from '../../engine/ui/Bar.js';
import {Tick} from '../../engine/util/Tick.js';
import {clamp, rand} from '../../engine/util/util.js';
import {Vector} from '../../engine/util/Vector.js';
import {StatId} from '../data/Stat.js';
import {controls} from '../input/Control.js';
import {AttackProjectile} from './AttackProjectile.js';
import {HookProjectile} from './HookProjectile.js';

export class Player extends Entity {
  private readonly maxJumps: number = 3;
  private jumps: Tick;
  private hook?: HookProjectile;
  private wasGrounded: boolean = false;
  private experience: number = 0;
  private lastVelocity: Vector = new Vector();

  private readonly tooltipHealth: Bar;
  private readonly uiHealth: Bar;
  private readonly uiExperience: Bar;

  constructor(position: Vector, game: Game) {
    super(true, true, true, new Physique(PhysicsLayer.FRIENDLY_UNIT, position, new Vector(.1)), game.playerData.get(StatId.LIFE), Player.initBrain());

    this.addSpriteAndAdjustSize('../../resources/images/man.png');

    let size = new Vector(30, 8);
    this.tooltipHealth = new Bar(size.negate.multiply(new Vector(.5, 3)), size, '#c00', '#300', '#c00');
    this.tooltipContainer!.addChild(this.tooltipHealth.container);

    this.uiHealth = Player.createUiBar(game, 1, '#c00', '#300');
    this.uiContainer!.addChild(this.uiHealth.container);
    this.uiExperience = Player.createUiBar(game, 0, '#0c0', '#030');
    this.uiContainer!.addChild(this.uiExperience.container);

    this.jumps = Tick.countdown(game.playerData.get(StatId.JUMP_COUNT));
  }

  static initBrain() {
    let brain = new Brain();
    brain
      .then(brain.gravity())
      .then(brain.friction());
    brain
      .when(brain.death())
      .then(brain.emitParticle(30, '../../resources/images/blueBlood.png'));
    return brain;
  }

  private static createUiBar(game: Game, rowUp: number, color: PIXI.ColorSource, bgColor: PIXI.ColorSource) {
    let margin = new Vector(.01);
    let size = new Vector(.4, .02);
    let position = new Vector(1)
      .subtract(size.multiply(new Vector(1, rowUp + 1)))
      .subtract(margin.multiply(new Vector(1, rowUp + 1)));
    return new Bar(game.camera.uiXy(position), game.camera.uiXy(size), '#aaa', bgColor, color);
  }

  override update(game: Game) {
    let velocityChange = this.physique!.velocity.subtract(this.lastVelocity);
    this.lastVelocity = this.physique!.velocity;

    this.flipped = game.input.mousePosition.x < .5;
    if (this.physique!.grounded)
      this.jumps.update(Infinity);

    let horizAcc = this.physique!.grounded ? game.playerData.get(StatId.HORIZ_ACC) : game.playerData.get(StatId.HORIZ_ACC_AIR);
    let jumpPower = game.playerData.get(StatId.JUMP_POWER);
    let jumpHorizBoost = game.playerData.get(StatId.JUMP_HORIZONTAL_BOOST);
    let hoverPower = game.playerData.get(StatId.HOVER_POWER);
    let downHoverPower = game.playerData.get(StatId.DOWN_HOVER_POWER);
    let hookPower = game.playerData.get(StatId.HOOK_POWER);
    let hookPullback = game.playerData.get(StatId.HOOK_PULLBACK);
    let hookVelocity = game.playerData.get(StatId.HOOK_VELOCITY);

    // walk
    if (controls.moveLeft.get(game.input))
      this.physique!.velocity.x -= horizAcc;
    if (controls.moveRight.get(game.input))
      this.physique!.velocity.x += horizAcc;
    // jump
    if (controls.jump.get(game.input) && this.jumps.value && this.physique!.velocity.y > -jumpPower) {
      this.physique!.velocity = this.physique!.velocity.setY(-jumpPower);
      this.jumps.update();
      if (this.physique!.grounded)
        this.physique!.velocity.x *= jumpHorizBoost;
      [...Array(50)].forEach(() =>
        game.addEntity(new Particle('../../resources/images/blueBlood.png', this.physique!.position, new Vector(.01), new Vector(rand(-.001, .001), rand(0, .001)), 100)));
    }
    // hover
    if (controls.hover.get(game.input)) {
      this.physique!.velocity.y -= hoverPower;
      if (rand() > .5)
        game.addEntity(new Particle('../../resources/images/blueBlood.png', this.physique!.position, new Vector(.01), new Vector(rand(-.001, .001), rand(0, .001)), 100));
    }
    if (controls.hoverDown.get(game.input))
      this.physique!.velocity.y += downHoverPower;
    // hook
    if (controls.hook.get(game.input)) {
      if (!this.hook) {
        this.hook = new HookProjectile(this, game.input.mousePosition.subtract(new Vector(.5)).unit.scale(hookVelocity));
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
      let scale = clamp(-velocityChange.y * 100 - 5, 0, 10);
      let damage = game.playerData.get(StatId.ATTACK_DAMAGE) * (1 + game.playerData.get(StatId.ATTACK_DAMAGE_VELOCITY_SCALE) * scale);
      let range = game.playerData.get(StatId.ATTACK_RANGE) * (1 + game.playerData.get(StatId.ATTACK_RANGE_VELOCITY_SCALE) * scale);
      [...Array(Math.ceil(50 * scale))].forEach(() =>
        game.addEntity(new Particle('../../resources/images/blueBlood.png', this.physique!.position, new Vector(.01), new Vector(rand(-.001, .001), rand(0, .001)).scale(range), 100)));
      game.addEntity(new AttackProjectile(PhysicsLayer.FRIENDLY_STILL_PROJECTILE, this.physique!.position, this.physique!.size.multiply(new Vector(range, 1.5)), new Vector(), 1, damage));
    }
    this.wasGrounded = !!this.physique!.grounded;

    this.tooltipHealth.fill = this.life!.value / this.life!.max;
    this.uiHealth.fill = this.life!.value / this.life!.max;
    this.uiExperience.fill = this.experience / 20;
    super.update(game);
  }

  addExperience(amount: number) {
    this.experience += amount;
    // todo level up
    this.experience = this.experience % 20;
  }
}
