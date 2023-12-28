import {Entity} from '../../engine/entities/Entity.js';
import {Brain} from '../../engine/game/Brain.js';
import {Game} from '../../engine/game/Game.js';
import {PhysicsLayer} from '../../engine/physics/IntersectionMetadata.js';
import {Physique} from '../../engine/physics/Physique.js';
import {Vector} from '../../engine/util/Vector.js';
import {AreaDamage} from './AreaDamage.js';

export class Spearman extends Entity {
  constructor(game: Game, position: Vector) {
    super(true, false, false, new Physique(PhysicsLayer.HOSTILE_UNIT, position, new Vector(.1)), 3, Spearman.initBrain());
    this.addSpriteAndAdjustSize2('../../resources/images2/transparent/spearman.png');
  }

  static initBrain() {
    let brain = new Brain();
    brain.brain(brain.baseUnit(6));
    brain
      .when(brain.isState(''))
      .when(brain.not(brain.stateChangeFrom('attack')))
      .when(brain.zeroXVelocity())
      .then(brain.turn());
    brain
      .when(brain.isState(''))
      .then(brain.walk(.0001));
    brain
      .when(brain.isState(''))
      .when(brain.near(brain.getPlayer(), .2))
      .then(brain.setStateWithTimer('attack', 100));
    brain
      .when(brain.stateChange('attack'))
      .then(brain.emote('../../resources/images/exclaim.png'))
      .then(brain.face(brain.getPlayer(), true));
    brain
      .when(brain.isState('attack'))
      .when(brain.near(brain.getPlayer(), .2))
      .when(brain.isFacing(brain.getPlayer()))
      .then(brain.setStateWithTimer('attack', 100));
    brain
      .when(brain.isState('attack'))
      .when(brain.isGrounded())
      .then(brain.addEntity((game, self) =>
        new AreaDamage(PhysicsLayer.FRIENDLY_UNIT, Brain.inFront(self, 1), new Vector(.1), 1, 1)));
    brain
      .when(brain.isState('attack'))
      .when(brain.isGrounded())
      .when(brain.isFacing(brain.getPlayer()))
      .then(brain.walk(.0001));
    return brain;
  }
}
