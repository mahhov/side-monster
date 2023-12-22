import {Entity} from '../../engine/entities/Entity.js';
import {Particle} from '../../engine/entities/Particle.js';
import {Brain, DelayRepeat} from '../../engine/game/Brain.js';
import {Game} from '../../engine/game/Game.js';
import {PhysicsLayer} from '../../engine/physics/IntersectionMetadata.js';
import {Physique} from '../../engine/physics/Physique.js';
import {Bar} from '../../engine/ui/Bar.js';
import {Vector} from '../../engine/util/Vector.js';
import {StatItemGenerator} from '../generators/StatItemGenerator.js';
import {AttackProjectile} from './AttackProjectile.js';

export class Boss1 extends Entity {
  private readonly bossLifeBar: Bar;

  constructor(game: Game, position: Vector) {
    super(true, false, true, new Physique(PhysicsLayer.HOSTILE_UNIT, position, new Vector(.5)), 300, Boss1.initBrain());
    this.addSpriteAndAdjustSize('../../resources/images/boss1.png');

    let barSize = new Vector(.6, .02);
    this.bossLifeBar = new Bar(new Vector(.5, .05).subtract(barSize.multiply(new Vector(.5, 0))), barSize, '#c00', '#300', '#c00');
    this.uiContainer!.addChild(this.bossLifeBar.container);
  }

  static initBrain() {
    let brain = Brain.baseUnit(100);

    brain
      .when(brain.isState(''))
      .when(brain.canSee(brain.getPlayer(), true, Infinity))
      .then(brain.face(brain.getPlayer(), true));

    brain
      .when(brain.isState(''))
      .then(brain.walk(.001));

    brain
      .when(brain.isState(''))
      .when(brain.zeroXVelocity())
      .then(brain.turn());

    brain
      .when(brain.isState(''))
      .when(brain.not(brain.canSee(brain.getPlayer(), true, Infinity)))
      .when(brain.delay(200, DelayRepeat.EVERY_N))
      .then(brain.moveTo(
        brain.getPlayerPositionBuilder().and((game, self, vectors) => vectors.map(v =>
          v.subtract(self.physique!.size.multiply(new Vector(0, .5))))).fetcher));

    // under-smash

    brain
      .when(brain.isState(''))
      .when(brain.canSee(brain.getPlayer(), true, .4))
      .then(brain.setState('under-smash'));

    brain
      .when(brain.isState('under-smash'))
      .then(brain.addEntity((game, self) =>
        new Particle('../../resources/images/warning.png', self.physique!.position, new Vector(3, 1), new Vector(), 1)));

    brain
      .when(brain.isState('under-smash'))
      .when(brain.delay(100, DelayRepeat.EVERY_N))
      .then(brain.addEntity((game, self) =>
        new AttackProjectile(PhysicsLayer.HOSTILE_STILL_PROJECTILE, self.physique!.position, new Vector(3, 1), new Vector(), 1, 20)))
      .then(brain.setState(''));

    // forward-smash

    brain
      .when(brain.isState(''))
      .when(brain.canSee(brain.getPlayer(), true, .6))
      .then(brain.setState('forward-smash'));

    brain
      .when(brain.isState('forward-smash'))
      .then(brain.addEntity((game, self) =>
        new Particle('../../resources/images/warning.png', Brain.inFront(self, 1.5), new Vector(1), new Vector(), 1)));

    brain
      .when(brain.isState('forward-smash'))
      .when(brain.delay(100, DelayRepeat.EVERY_N))
      .then(brain.addEntity((game, self) =>
        new AttackProjectile(PhysicsLayer.HOSTILE_STILL_PROJECTILE, Brain.inFront(self, 1.5), new Vector(1), new Vector(), 1, 20)))
      .then(brain.setState(''));

    // death

    brain
      .when(brain.death())
      .then(brain.itemDrop((game, self) => [StatItemGenerator.generate(game.encounter.lootMods, 4)]));

    return brain;
  }

  override update(game: Game) {
    this.bossLifeBar.fill = this.life!.value / this.life!.max;
    super.update(game);
  }
}
