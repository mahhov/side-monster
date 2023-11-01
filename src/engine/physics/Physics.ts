import {Entity} from '../entities/Entity.js';
import {Game} from '../Game.js';
import {epsilon} from '../util/util.js';
import {Vector} from '../util/Vector.js';
import {Intersection} from './Intersection.js';
import {IntersectionInteraction, layerInteractions, PhysicsLayer} from './IntersectionMetadata.js';
import {GroundedType, Physique} from './Physique.js';
import {Line, Orientation, Rect, Side} from './Rect.js';

type Xy = 'x' | 'y';

export class Physics extends Entity {
  private readonly physiques: Record<PhysicsLayer, Physique[]> = {
    [PhysicsLayer.PASSIVE]: [],
    [PhysicsLayer.FRIENDLY_PROJECTILE]: [],
    [PhysicsLayer.FRIENDLY_STILL_PROJECTILE]: [],
    [PhysicsLayer.FRIENDLY_UNIT]: [],
    [PhysicsLayer.HOSTILE_PROJECTILE]: [],
    [PhysicsLayer.HOSTILE_STILL_PROJECTILE]: [],
    [PhysicsLayer.HOSTILE_UNIT]: [],
    [PhysicsLayer.NEUTRAL_PROJECTILE]: [],
    [PhysicsLayer.PARTICLE]: [],
  };

  private static findIntersectionOfStillRectAndRect(rect1: Rect, rect2: Rect): Intersection | undefined {
    const signs = [-1, -1, 1, 1];
    let contains = [Side.LEFT, Side.TOP, Side.RIGHT, Side.BOTTOM].every((side) =>
      rect1.getEdge(side) * signs[side] > rect2.getEdge(Rect.getOppositeSide(side)) * signs[side]);
    return contains ? new Intersection(0, Side.LEFT) : undefined;
  }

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

  override update(game: Game) {
    // Clear intersectingPhysiques
    [
      PhysicsLayer.FRIENDLY_PROJECTILE,
      PhysicsLayer.FRIENDLY_STILL_PROJECTILE,
      PhysicsLayer.FRIENDLY_UNIT,
      PhysicsLayer.HOSTILE_PROJECTILE,
      PhysicsLayer.HOSTILE_STILL_PROJECTILE,
      PhysicsLayer.HOSTILE_UNIT,
      PhysicsLayer.NEUTRAL_PROJECTILE,
    ].forEach(layer => this.physiques[layer].forEach(physique => physique.intersectingPhysiques = []));

    // todo move gravity and friciton to brain
    // Gravity & friction
    [
      PhysicsLayer.FRIENDLY_UNIT,
      PhysicsLayer.HOSTILE_UNIT,
    ].forEach(layer =>
      this.physiques[layer].forEach(physique =>
        physique.velocity = physique.velocity.add(new Vector(0, .0015)).scale(physique.grounded ? .9 : .99)));

    // Friction only
    [
      PhysicsLayer.PARTICLE,
    ].forEach(layer =>
      this.physiques[layer].forEach(physique =>
        physique.velocity = physique.velocity.scale(.98)));

    // Check still positions of projectiles
    [
      PhysicsLayer.FRIENDLY_STILL_PROJECTILE,
      PhysicsLayer.HOSTILE_STILL_PROJECTILE,
    ].forEach(layer =>
      this.physiques[layer].forEach(physique => {
        let intersections = this.findIntersectionAndPartiallyMove(physique, 0, true);
        this.addIntersections(physique, intersections);
      }));

    // Check movements
    [
      PhysicsLayer.FRIENDLY_PROJECTILE,
      PhysicsLayer.FRIENDLY_UNIT,
      PhysicsLayer.HOSTILE_PROJECTILE,
      PhysicsLayer.HOSTILE_UNIT,
      PhysicsLayer.NEUTRAL_PROJECTILE,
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
        physique.climbing = false;
        let intersections = this.findIntersectionAndPartiallyMove(physique, 1, false);
        if (intersections[0]?.interaction === IntersectionInteraction.SLIDE) {
          let intersections2 = this.findIntersectionAndPartiallyMove(physique, 1 - intersections[0].ratio, false);
          intersections = intersections.concat(intersections2);
        }
        this.addIntersections(physique, intersections);
      }));
  }

  private findIntersectionAndPartiallyMove(physique: Physique, maxRatio: number, notifyStill: boolean): Intersection[] {
    let intersections: Intersection[] = [];
    [IntersectionInteraction.STOP, IntersectionInteraction.SLIDE].forEach(interaction => {
      layerInteractions[physique.layer][interaction].forEach(layer2 => {
        let intersections2 = this.findIntersectionOfRectAndLayer(physique.rect, physique.velocity, layer2, maxRatio, false, false);
        if (intersections2.length) {
          intersections2[0].interaction = interaction;
          intersections = intersections2;
          maxRatio = intersections[0].ratio;
        }
      });
    });
    layerInteractions[physique.layer][IntersectionInteraction.NOTIFY_ONLY].forEach(layer2 => {
      let intersections2 = this.findIntersectionOfRectAndLayer(physique.rect, physique.velocity, layer2, maxRatio, true, notifyStill);
      intersections2.forEach(intersection => intersection.interaction = IntersectionInteraction.NOTIFY_ONLY);
      intersections = intersections.concat(intersections2);
    });
    this.move(physique, intersections[0], maxRatio);
    return intersections;
  }

  private findIntersectionOfRectAndLayer(rect: Rect, delta: Vector, layer: PhysicsLayer, maxRatio: number, wantAll: boolean, wantStill: boolean): Intersection[] {
    let intersections: Intersection[] = [];
    this.physiques[layer].forEach(physique => {
      let intersection = wantStill ?
        Physics.findIntersectionOfStillRectAndRect(rect, physique.rect) :
        Physics.findIntersectionOfMovingRectAndRect(rect, delta, physique.rect, maxRatio);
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

  private move(physique: Physique, intersection: Intersection | undefined, maxRatio: number) {
    physique.position = physique.position.add(physique.velocity.scale(Math.max((intersection?.ratio ?? maxRatio) - epsilon, 0)));
    if (intersection?.interaction !== IntersectionInteraction.STOP && intersection?.interaction !== IntersectionInteraction.SLIDE)
      return;
    if (intersection.side === Side.BOTTOM)
      physique.grounded = Math.max(physique.grounded, intersection.physique!.layer === PhysicsLayer.PASSIVE ? GroundedType.TRUE_PASSIVE : GroundedType.TRUE);
    physique.climbing = Rect.getSideOrientation(intersection.side) === Orientation.VERTICAL;
    if (intersection?.interaction === IntersectionInteraction.STOP)
      physique.velocity = new Vector();
    else if (Rect.getSideOrientation(intersection.side) === Orientation.VERTICAL)
      physique.velocity = physique.velocity.setX(0);
    else
      physique.velocity = physique.velocity.setY(0);
  }

  private addIntersections(physique: Physique, intersections: Intersection[]) {
    let physiques = intersections.map(intersection => intersection.physique!);
    physique.intersectingPhysiques = physique.intersectingPhysiques.concat(physiques);
    physiques
      .filter(physique2 => Object.values(layerInteractions[physique2.layer]).flat().includes(physique.layer))
      .forEach(physique2 => physique2.intersectingPhysiques.push(physique));
  }
}
