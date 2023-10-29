import {Entity} from '../entities/Entity.js';
import {Game} from '../Game.js';
import {PositionalEntity} from '../entities/PositionalEntity.js';
import {Vector} from '../util/Vector.js';
import {Line, Orientation, Rect, Side} from './Rect.js';
import {epsilon} from '../util/util.js';
import {IntersectionInteraction, layerInteractions, PhysicsLayer} from './IntersectionMetadata.js';

type Xy = 'x' | 'y';

class Intersection {
  readonly ratio: number;
  readonly side: Side;
  entity?: Entity;
  interaction?: IntersectionInteraction;

  constructor(ratio: number, side: Side, entity: Entity | undefined = undefined, interaction: IntersectionInteraction | undefined = undefined) {
    this.ratio = ratio;
    this.side = side;
    this.entity = entity;
    this.interaction = interaction;
  }
}

export class Physics extends Entity {
  private readonly entities: Record<PhysicsLayer, PositionalEntity[]> = {
    [PhysicsLayer.PASSIVE]: [],
    [PhysicsLayer.FRIENDLY_PROJECTILE]: [],
    [PhysicsLayer.FRIENDLY_UNIT]: [],
    [PhysicsLayer.HOSTILE_PROJECTILE]: [],
    [PhysicsLayer.HOSTILE_UNIT]: [],
    [PhysicsLayer.IGNORE]: [],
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

  addEntity(layer: PhysicsLayer, entity: Entity) {
    if (layer !== PhysicsLayer.IGNORE)
      this.entities[layer]!.push(entity as PositionalEntity);
  }

  removeEntity(entity: Entity) {
    (Object.keys(this.entities) as unknown as PhysicsLayer[])
      .forEach(layer => this.entities[layer] = this.entities[layer].filter(e => e !== entity));
  }

  update(game: Game) {
    // Gravity & friction
    [
      PhysicsLayer.FRIENDLY_UNIT,
      PhysicsLayer.HOSTILE_UNIT,
    ].forEach(layer =>
      this.entities[layer].forEach(entity =>
        entity.velocity = entity.velocity.add(new Vector(0, .0015)).scale(entity.grounded ? .9 : .99)));

    [
      PhysicsLayer.FRIENDLY_PROJECTILE,
      PhysicsLayer.FRIENDLY_UNIT,
      PhysicsLayer.HOSTILE_PROJECTILE,
      PhysicsLayer.HOSTILE_UNIT,
    ].forEach(layer =>
      this.entities[layer].forEach(entity => {
        entity.grounded = false;
        if (Math.abs(entity.velocity.x) < epsilon)
          entity.velocity.x = 0;
        if (Math.abs(entity.velocity.y) < epsilon)
          entity.velocity.y = 0;
        let intersections = this.partiallyMoveEntity(layer, entity, 1);
        if (intersections[0]?.interaction === IntersectionInteraction.SLIDE) {
          let intersections2 = this.partiallyMoveEntity(layer, entity, 1 - intersections[0].ratio);
          intersections.concat(intersections2);
        }
      }));
  }

  private partiallyMoveEntity(layer: PhysicsLayer, entity: PositionalEntity, maxRatio: number): Intersection[] {
    let rect = new Rect(entity.position, entity.size);
    let intersections: Intersection[] = [];
    [IntersectionInteraction.STOP, IntersectionInteraction.SLIDE].forEach(interaction => {
      layerInteractions[layer][interaction].forEach(layer2 => {
        let intersections2 = this.findIntersectionOfMovingRectAndLayer(rect, entity.velocity, layer2, maxRatio, false);
        if (intersections2.length) {
          intersections2[0].interaction = interaction;
          intersections = intersections2;
          maxRatio = intersections[0].ratio;
        }
      });
    });
    layerInteractions[layer][IntersectionInteraction.NOTIFY_ONLY].forEach(layer2 => {
      let intersections2 = this.findIntersectionOfMovingRectAndLayer(rect, entity.velocity, layer2, maxRatio, true);
      intersections2.forEach(intersection => intersection.interaction = IntersectionInteraction.NOTIFY_ONLY);
      intersections.concat(intersections2);
    });
    this.moveEntity(entity, intersections[0], maxRatio);
    return intersections;
  }

  private findIntersectionOfMovingRectAndLayer(rect: Rect, delta: Vector, layer: PhysicsLayer, maxRatio: number, wantAll: boolean): Intersection[] {
    let intersections: Intersection[] = [];
    this.entities[layer].forEach(entity => {
      let rect2 = new Rect(entity.position, entity.size);
      let intersection = Physics.findIntersectionOfMovingRectAndRect(rect, delta, rect2, maxRatio);
      if (intersection) {
        intersection.entity = entity;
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

  private moveEntity(entity: PositionalEntity, intersection: Intersection | undefined, maxRatio: number) {
    entity.position = entity.position.add(entity.velocity.scale(Math.max((intersection?.ratio ?? maxRatio) - epsilon, 0)));
    if (intersection?.interaction === IntersectionInteraction.STOP) {
      entity.velocity = new Vector();
      if (intersection.side === Side.BOTTOM)
        entity.grounded = true;
    } else if (intersection?.interaction === IntersectionInteraction.SLIDE) {
      if (Rect.getSideOrientation(intersection.side) === Orientation.VERTICAL)
        entity.velocity = entity.velocity.setX(0);
      else
        entity.velocity = entity.velocity.setY(0);
      if (intersection.side === Side.BOTTOM)
        entity.grounded = true;
    }
  }
}
