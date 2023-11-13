import {Entity} from '../../engine/entities/Entity.js';
import {Brain} from '../../engine/game/Brain.js';
import {PhysicsLayer} from '../../engine/physics/IntersectionMetadata.js';
import {Physique} from '../../engine/physics/Physique.js';
import {Vector} from '../../engine/util/Vector.js';
import {ItemDrop} from './ItemDrop.js';

export class Villager extends Entity {
  constructor(position: Vector) {
    super(true, false, false, new Physique(PhysicsLayer.HOSTILE_UNIT, position, new Vector(.1)), 1, Villager.initBrain());
    this.addSpriteAndAdjustSize('../../resources/images/villager.png');
  }

  static initBrain() {
    let brain = new Brain();
    brain
      .then(brain.gravity())
      .then(brain.friction());
    brain
      .when(brain.zeroXVelocity())
      .then(brain.turn());
    brain
      .when(brain.isState(''))
      .when(brain.atCliff())
      .then(brain.turn());
    brain
      .when(brain.isState(''))
      .then(brain.walk(.0002));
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
      .then(brain.bleed(3));
    brain
      .when(brain.death())
      .when(brain.rand(.1))
      .then(brain.itemDrop(ItemDrop.generateItem));
    return brain;
  }
}
