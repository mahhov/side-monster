import {Entity} from '../../engine/entities/Entity.js';
import {Brain} from '../../engine/game/Brain.js';
import {PhysicsLayer} from '../../engine/physics/IntersectionMetadata.js';
import {Physique} from '../../engine/physics/Physique.js';
import {TextUi} from '../../engine/ui/TextUi.js';
import {randInt} from '../../engine/util/util.js';
import {Vector} from '../../engine/util/Vector.js';
import {Stat, statIdEntries} from '../data/Stat.js';
import {StatItem} from '../data/StatItem.js';

export class ItemDrop extends Entity {
  constructor(position: Vector, item: StatItem) {
    super(true, true, false, new Physique(PhysicsLayer.HOSTILE_STILL_PROJECTILE, position, new Vector(.1)), 0, ItemDrop.initBrain(item));
    this.addSpriteAndAdjustSize('../../resources/images/item.png');

    let text = new TextUi(item.name, new Vector(), new Vector(), {fill: '#fff'});
    this.tooltipContainer!.addChild(text.container);
  }

  static generateItem(baseStats: Stat[]): StatItem {
    let stats = [...new Array(randInt(4) + 1)].map(_ =>
      new Stat(statIdEntries[randInt(statIdEntries.length)][1], randInt(100)));
    return new StatItem(`item ${randInt(9)}`, Stat.add(baseStats, stats));
  }

  static initBrain(item: StatItem) {
    let brain = new Brain();
    brain
      .when(brain.rand(.1))
      .then(brain.emitParticle(1, '../../resources/images/blueBlood.png'));
    brain
      .when(brain.entityExists(brain.getIntersectionsWithLife(true)))
      .then(brain.itemPickup(item))
      .then(brain.removeSelf());
    return brain;
  }
}
