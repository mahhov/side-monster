import {Brain} from '../../engine/Brain.js';
import {Entity} from '../../engine/entities/Entity.js';
import {Particle} from '../../engine/entities/Particle.js';
import {Game} from '../../engine/Game.js';
import {PhysicsLayer} from '../../engine/physics/IntersectionMetadata.js';
import {Physique} from '../../engine/physics/Physique.js';
import {rand} from '../../engine/util/util.js';
import {Vector} from '../../engine/util/Vector.js';

export class Spearman extends Entity {
  private brain?: Brain;

  constructor(position: Vector) {
    super(true, false, new Physique(PhysicsLayer.HOSTILE_UNIT, position, new Vector(.1)), 1);
    this.addSpriteAndAdjustSize('../../resources/spearman.png');
  }

  static initBrain(game: Game) {
    let brain = new Brain();
    brain
      .when(brain.near(brain.player(), .2))
      .then(brain.setStateWithTimer('hold', 100));
    brain
      .when(brain.stateChange('hold'))
      .then(brain.emote('../../resources/exclaim.png'))
      .then(brain.face(brain.player(), true));
    brain
      .when(brain.isState('hold'))
      .when(brain.isGrounded())
      .then(brain.attack())
      .then(brain.walk(.0001));
    brain
      .when(brain.isState(''))
      .then(brain.turnOnCollision())
      .then(brain.walk(.0001));
    return brain;
  }

  override update(game: Game) {
    this.brain ||= Spearman.initBrain(game);
    this.brain.run(game, this);
    super.update(game);
  }

  protected override death(game: Game) {
    [...Array(6)].forEach(() =>
      game.addEntity(new Particle('../../resources/blood.png',
        this.physique!.position,
        new Vector(.01),
        new Vector(rand(-.001, .001), rand(-.001, .001)), 300)));
    super.death(game);
  }
}
