import {Entity} from '../../engine/entities/Entity.js';
import {Brain} from '../../engine/game/Brain.js';
import {PhysicsLayer} from '../../engine/physics/IntersectionMetadata.js';
import {Physique} from '../../engine/physics/Physique.js';
import {Vector} from '../../engine/util/Vector.js';

export class ItemDrop extends Entity {
  constructor(position: Vector) {
    super(true, false, new Physique(PhysicsLayer.HOSTILE_STILL_PROJECTILE, position, new Vector(.1)), 0, ItemDrop.initBrain());
    this.addSpriteAndAdjustSize('../../resources/images/item.png');
  }

  static initBrain() {
    let brain = new Brain();
    brain
      .when(brain.rand(.1))
      .then(brain.emitParticle(1, '../../resources/images/blueBlood.png'));
    brain
      .when(brain.entityExists(brain.getIntersectionsWithLife(true)))
      .then(brain.itemPickup())
      .then(brain.removeSelf());
    return brain;
  }
}
