import * as PIXI from 'pixi.js';
import {Entity} from '../../engine/entities/Entity.js';
import {Particle} from '../../engine/entities/Particle.js';
import {Brain} from '../../engine/game/Brain.js';
import {Game} from '../../engine/game/Game.js';
import {PhysicsLayer} from '../../engine/physics/IntersectionMetadata.js';
import {Physique} from '../../engine/physics/Physique.js';
import {Bar} from '../../engine/ui/Bar.js';
import {Tick} from '../../engine/util/Tick.js';
import {rand} from '../../engine/util/util.js';
import {Vector} from '../../engine/util/Vector.js';
import {Ability} from '../abilities/Ability.js';
import {TurretChannel} from '../abilities/TurretChannel.js';
import {StatId} from '../data/StatId.js';
import {StatSet} from '../data/StatSet.js';
import {controls} from '../input/Control.js';

export class Player extends Entity {
  readonly statSet: StatSet;
  readonly jumps: Tick;
  private readonly ability: Ability;

  private readonly tooltipHealth: Bar;
  private readonly tooltipJump: Bar;
  private readonly tooltipAbility: Bar;

  private readonly uiHealth: Bar;

  constructor(position: Vector, game: Game) {
    let statSet = StatSet.merge(game.playerStatSet, game.encounter.playerMods);
    super(true, true, true, new Physique(PhysicsLayer.FRIENDLY_UNIT, position, new Vector(.1)), statSet.get(StatId.LIFE), Player.initBrain());

    this.addSpriteAndAdjustSize2('../../resources/images2/transparent/player.png');

    this.tooltipHealth = new Bar(new Vector(), new Vector(.1, .02), '#c44', '#300', '#c44');
    this.tooltipContainer!.addChild(this.tooltipHealth.container);

    this.tooltipJump = new Bar(new Vector(0, .025), new Vector(.1, .02), '#44b', '#003', '#44b');
    this.tooltipContainer!.addChild(this.tooltipJump.container);

    this.tooltipAbility = new Bar(new Vector(0, .05), new Vector(.1, .02), '#4cc', '#033', '#4cc');
    this.tooltipContainer!.addChild(this.tooltipAbility.container);

    this.uiHealth = Player.createUiBar(1, '#c00', '#300');
    this.uiContainer!.addChild(this.uiHealth.container);

    this.statSet = statSet;
    this.jumps = Tick.countdown(statSet.get(StatId.JUMP_COUNT));
    this.ability = new TurretChannel(this);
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

  private static createUiBar(rowUp: number, color: PIXI.ColorSource, bgColor: PIXI.ColorSource) {
    let margin = new Vector(.01);
    let size = new Vector(.4, .02);
    let position = new Vector(1)
      .subtract(size.multiply(new Vector(1, rowUp + 1)))
      .subtract(margin.multiply(new Vector(1, rowUp + 1)));
    return new Bar(position, size, '#aaa', bgColor, color);
  }

  override update(game: Game) {
    this.flipped = game.input.mousePosition.x < .5;

    let horizAcc = this.physique!.grounded ? this.statSet.get(StatId.HORIZ_ACC) : this.statSet.get(StatId.HORIZ_ACC_AIR);
    let jumpPower = this.statSet.get(StatId.JUMP_POWER);
    let jumpHorizBoost = this.statSet.get(StatId.JUMP_HORIZONTAL_BOOST);
    let hoverPower = this.statSet.get(StatId.HOVER_POWER);
    let downHoverPower = this.statSet.get(StatId.DOWN_HOVER_POWER);

    this.ability.runBefore(game, this);

    // walk
    if (controls.moveLeft.get(game.input))
      this.physique!.velocity.x -= horizAcc;
    if (controls.moveRight.get(game.input))
      this.physique!.velocity.x += horizAcc;

    // jump
    if (this.physique!.grounded)
      this.jumps.update(Infinity);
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

    this.ability.runAfter(game, this);

    this.tooltipHealth.fill = this.life!.ratio;
    this.tooltipJump.fill = this.jumps.ratio;
    this.tooltipAbility.fill = this.ability.tooltipFill;

    this.uiHealth.fill = this.life!.ratio;

    super.update(game);
  }
}
