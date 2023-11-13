import {Entity} from '../../engine/entities/Entity.js';
import {DelayRepeat} from '../../engine/game/Brain.js';
import {PhysicsLayer} from '../../engine/physics/IntersectionMetadata.js';
import {Physique} from '../../engine/physics/Physique.js';
import {Vector} from '../../engine/util/Vector.js';
import {Villager} from './Villager.js';

export class JumpyVillager extends Entity {
  constructor(position: Vector) {
    super(true, false, false, new Physique(PhysicsLayer.HOSTILE_UNIT, position, new Vector(.1)), 1, JumpyVillager.initBrain());
    this.addSpriteAndAdjustSize('../../resources/images/jumpyVillager.png');
  }

  static initBrain() {
    let brain = Villager.initBrain();
    brain
      .when(brain.near(brain.getPlayer(), .2))
      .when(brain.delay(80, DelayRepeat.EVERY_N))
      .then(brain.jump(.017));
    return brain;
  }
}
