import {Entity} from '../../engine/entities/Entity.js';
import {Brain} from '../../engine/game/Brain.js';
import {Game} from '../../engine/game/Game.js';
import {PhysicsLayer} from '../../engine/physics/IntersectionMetadata.js';
import {Physique} from '../../engine/physics/Physique.js';
import {Vector} from '../../engine/util/Vector.js';
import {StatId} from '../data/StatId.js';
import {StatItemGenerator} from '../generators/StatItemGenerator.js';

export class Villager extends Entity {
  constructor(game: Game, position: Vector) {
    super(true, false, false, new Physique(PhysicsLayer.HOSTILE_UNIT, position, new Vector(.1)), 1, Villager.initBrain(game));
    this.addSpriteAndAdjustSize('../../resources/images/villager.png');
  }

  static initBrain(game: Game) {
    let brain = new Brain();
    brain.brain(brain.baseUnit(3));
    brain
      .when(brain.zeroXVelocity())
      .then(brain.turn());
    brain
      .when(brain.isState(''))
      .when(brain.atCliff())
      .then(brain.turn());
    brain
      .when(brain.isState(''))
      .then(brain.walk(.0002 + game.encounter.enemyMods.get(StatId.HORIZ_ACC)));
    brain
      .when(brain.canSee(brain.getPlayer()))
      .then(brain.setStateWithTimer('fear', 100));
    brain
      .when(brain.stateChange('fear'))
      .then(brain.emote('../../resources/images/fear.png'))
      .then(brain.face(brain.getPlayer(), false));
    brain
      .when(brain.isState('fear'))
      .when(brain.canSee(brain.getPlayer(), true))
      .then(brain.setStateWithTimer('fear', 100));
    brain
      .when(brain.isState('fear'))
      .then(brain.walk(.002));
    brain
      .when(brain.death())
      .when(brain.rand(.1))
      .then(brain.itemDrop((game, self) => [StatItemGenerator.generate(game.encounter.lootMods, 2)]));
    return brain;
  }
}
