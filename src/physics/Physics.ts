import {Entity} from '../entities/Entity.js';
import {Game} from '../Game.js';
import {Vector} from '../util/Vector.js';
import {Line, Orientation, Rect, Side} from './Rect.js';
import {epsilon} from '../util/util.js';
import {IntersectionInteraction, layerInteractions, PhysicsLayer} from './IntersectionMetadata.js';
import {Intersection} from './Intersection.js';
import {GroundedType, Physique} from './Physique.js';

type Xy = 'x' | 'y';

export class Physics extends Entity {
  private readonly physiques: Record<PhysicsLayer, Physique[]> = {
    [PhysicsLayer.PASSIVE]: [],
    [PhysicsLayer.FRIENDLY_PROJECTILE]: [],
    [PhysicsLayer.FRIENDLY_UNIT]: [],
    [PhysicsLayer.HOSTILE_PROJECTILE]: [],
    [PhysicsLayer.HOSTILE_UNIT]: [],
  };

  private static findIntersectionOfMovingRectAndRect(rect1: Rect, delta: Vector, rect2: Rect, maxRatio: number): Intersection | undefined {
    let sides = [
      delta.x < 0 ? Side.LEFT : null,
      delta.y < 0 ? Side.TOP : null,
      delta.x > 0 ? Side.RIGHT : null,
      delta.y > 0 ? Side.BOTTOM : null,
    ].filter(s => s !== null) as Side[];
    for (let side of sides) {
      let ratio = Physics.findIntersectionOfMovingRectSideAndRect(rect1, delta, rect2, side, maxRatio);
      if (ratio < Infinity)
        return new Intersection(ratio, side);
    }
    return undefined;
  }

  private static findIntersectionOfMovingRectSideAndRect(rect1: Rect, delta: Vector, rect2: Rect, side: Side, maxRatio: number): number {
    let l1: Line = rect1.getLine(side);
    let l2: Line = rect2.getLine(Rect.getOppositeSide(side));
    let orientation: Orientation = Rect.getSideOrientation(side);

    let xy: Xy = orientation === Orientation.VERTICAL ? 'x' : 'y';
    let ratio = (l2[0][xy] - l1[0][xy]) / delta[xy];
    if (ratio < 0 || ratio > 1 || ratio > maxRatio)
      return Infinity;
    delta = delta.scale(ratio);

    xy = orientation === Orientation.VERTICAL ? 'y' : 'x';
    let l1s = [l1[0].add(delta)[xy], l1[1].add(delta)[xy]];
    let l2s = [l2[0][xy], l2[1][xy]];
    if (Math.max(...l1s) < Math.min(...l2s) || Math.min(...l1s) > Math.max(...l2s))
      return Infinity;

    return ratio;
  }

  addPhysique(physique: Physique) {
    this.physiques[physique.layer]!.push(physique);
  }

  removePhysique(physique: Physique) {
    this.physiques[physique.layer] = this.physiques[physique.layer].filter(p => p !== physique);
  }

  update(game: Game) {
    // Gravity & friction
    [
      PhysicsLayer.FRIENDLY_UNIT,
      PhysicsLayer.HOSTILE_UNIT,
    ].forEach(layer =>
      this.physiques[layer].forEach(physique =>
        physique.velocity = physique.velocity.add(new Vector(0, .0015)).scale(physique.grounded ? .9 : .99)));

    [
      PhysicsLayer.FRIENDLY_PROJECTILE,
      PhysicsLayer.FRIENDLY_UNIT,
      PhysicsLayer.HOSTILE_PROJECTILE,
      PhysicsLayer.HOSTILE_UNIT,
    ].forEach(layer =>
      this.physiques[layer].forEach(physique => {
        if (Math.abs(physique.velocity.x) < epsilon)
          physique.velocity.x = 0;
        if (Math.abs(physique.velocity.y) < epsilon)
          physique.velocity.y = 0;
        if (physique.grounded === GroundedType.TRUE_PASSIVE && !physique.velocity.x && physique.velocity.y > 0)
          physique.velocity.y = 0;
        else
          physique.grounded = GroundedType.FALSE;
        let intersections = this.partiallyMoveEntity(layer, physique, 1);
        if (intersections[0]?.interaction === IntersectionInteraction.SLIDE) {
          let intersections2 = this.partiallyMoveEntity(layer, physique, 1 - intersections[0].ratio);
          intersections = intersections.concat(intersections2);
        }
        physique.intersections = intersections;
      }));
  }

  private partiallyMoveEntity(layer: PhysicsLayer, physique: Physique, maxRatio: number): Intersection[] {
    if ((!physique.velocity.x && !physique.velocity.y) || maxRatio < epsilon)
      return [];
    physique.lastRect ||= new Rect(physique.position, physique.size);
    let intersections: Intersection[] = [];
    [IntersectionInteraction.STOP, IntersectionInteraction.SLIDE].forEach(interaction => {
      if (maxRatio < epsilon) return;
      layerInteractions[layer][interaction].forEach(layer2 => {
        if (maxRatio < epsilon) return;
        let intersections2 = this.findIntersectionOfMovingRectAndLayer(physique.lastRect!, physique.velocity, layer2, maxRatio, false);
        if (intersections2.length) {
          intersections2[0].interaction = interaction;
          intersections = intersections2;
          maxRatio = intersections[0].ratio;
        }
      });
    });
    if (maxRatio > epsilon)
      layerInteractions[layer][IntersectionInteraction.NOTIFY_ONLY].forEach(layer2 => {
        let intersections2 = this.findIntersectionOfMovingRectAndLayer(physique.lastRect!, physique.velocity, layer2, maxRatio, true);
        intersections2.forEach(intersection => intersection.interaction = IntersectionInteraction.NOTIFY_ONLY);
        intersections.concat(intersections2);
      });
    this.moveEntity(physique, intersections[0], maxRatio);
    return intersections;
  }

  private findIntersectionOfMovingRectAndLayer(rect: Rect, delta: Vector, layer: PhysicsLayer, maxRatio: number, wantAll: boolean): Intersection[] {
    let intersections: Intersection[] = [];
    this.physiques[layer].forEach(physique => {
      physique.lastRect ||= new Rect(physique.position, physique.size);
      let intersection = Physics.findIntersectionOfMovingRectAndRect(rect, delta, physique.lastRect, maxRatio);
      if (intersection) {
        intersection.physique = physique;
        if (wantAll)
          intersections.push(intersection);
        else {
          intersections = [intersection];
          maxRatio = intersection.ratio;
        }
      }
    });
    return intersections;
  }

  private moveEntity(physique: Physique, intersection: Intersection | undefined, maxRatio: number) {
    let ratio = Math.max((intersection?.ratio ?? maxRatio) - epsilon, 0);
    if (ratio > epsilon) {
      physique.position = physique.position.add(physique.velocity.scale(ratio));
      physique.lastRect = undefined;
    }
    if (intersection?.interaction !== IntersectionInteraction.STOP && intersection?.interaction !== IntersectionInteraction.SLIDE)
      return;
    if (intersection.side === Side.BOTTOM)
      physique.grounded = Math.max(physique.grounded, intersection.physique!.layer === PhysicsLayer.PASSIVE ? GroundedType.TRUE_PASSIVE : GroundedType.TRUE);
    if (intersection?.interaction === IntersectionInteraction.STOP)
      physique.velocity = new Vector();
    else if (Rect.getSideOrientation(intersection.side) === Orientation.VERTICAL)
      physique.velocity = physique.velocity.setX(0);
    else
      physique.velocity = physique.velocity.setY(0);
  }
}
