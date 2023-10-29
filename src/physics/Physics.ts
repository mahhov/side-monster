import {Entity} from '../entities/Entity.js';
import {Game} from '../Game.js';
import {PositionalEntity} from '../entities/PositionalEntity.js';
import {Vector} from '../util/Vector.js';
import {Line, Orientation, Rect, Side} from './Rect.js';
import {epsilon, unique} from '../util/util.js';

type Xy = 'x' | 'y';

class Intersection {
  readonly ratio: number;
  sides: Side[];

  constructor(ratio: number, side: Side[]) {
    this.ratio = ratio;
    this.sides = side;
  }

  get orientations() {
    return this.sides.map(s => Rect.getSideOrientation(s));
  }

  merge(intersection: Intersection) {
    if (this.ratio > intersection.ratio) {
      return intersection;
    }
    if (this.ratio === intersection.ratio) {
      this.sides.push(...intersection.sides);
      this.sides = unique(this.sides);
    }
    return this;
  }
}

export enum PhysicsLayer {
  PASSIVE,             // intersects with everything
  FRIENDLY_PROJECTILE, // intersects with hostile units and passives
  FRIENDLY_UNIT,       // intersects with hostile units, hostile projectiles, and passives
  HOSTILE_PROJECTILE,  // intersects with friendly units and passives
  HOSTILE_UNIT,        // intersects with friendly units, hostile units, friendly projectiles, and passives
  UNIT_TRACKER,        // intersects with friendly and hostile units
  IGNORE,              // intersects with nothing
}

const layers = Object.values(PhysicsLayer).filter(v => typeof v == 'number') as PhysicsLayer[];

export class Physics extends Entity {
  private readonly layers!: Record<PhysicsLayer, PositionalEntity[]>;
  private readonly intersectionTable!: Record<PhysicsLayer, Record<PhysicsLayer, boolean>>;

  constructor() {
    super();

    this.layers = {} as Record<PhysicsLayer, PositionalEntity[]>;
    layers.forEach(layer => this.layers[layer] = []);
    this.intersectionTable = {} as Record<PhysicsLayer, Record<PhysicsLayer, boolean>>;
    layers.forEach(layer1 => {
      this.intersectionTable[layer1] = {} as Record<PhysicsLayer, boolean>;
      layers.forEach(layer2 => this.intersectionTable[layer1][layer2] = false);
    });

    // units and projectiles intersects with passives
    this.addIntersectionType(PhysicsLayer.PASSIVE, PhysicsLayer.FRIENDLY_UNIT);
    this.addIntersectionType(PhysicsLayer.PASSIVE, PhysicsLayer.FRIENDLY_PROJECTILE);
    this.addIntersectionType(PhysicsLayer.PASSIVE, PhysicsLayer.HOSTILE_PROJECTILE);
    this.addIntersectionType(PhysicsLayer.PASSIVE, PhysicsLayer.HOSTILE_UNIT);

    // projectiles intersect with opposing units un-symmetrically
    this.addIntersectionType(PhysicsLayer.FRIENDLY_PROJECTILE, PhysicsLayer.HOSTILE_UNIT, false);
    this.addIntersectionType(PhysicsLayer.HOSTILE_PROJECTILE, PhysicsLayer.FRIENDLY_UNIT, false);

    // units intersect with units
    this.addIntersectionType(PhysicsLayer.FRIENDLY_UNIT, PhysicsLayer.FRIENDLY_UNIT);
    this.addIntersectionType(PhysicsLayer.FRIENDLY_UNIT, PhysicsLayer.HOSTILE_UNIT);
    this.addIntersectionType(PhysicsLayer.HOSTILE_UNIT, PhysicsLayer.HOSTILE_UNIT);

    // units trackers intersect with friendly and hostile units un-symmetrically
    this.addIntersectionType(PhysicsLayer.UNIT_TRACKER, PhysicsLayer.FRIENDLY_UNIT, false);
    this.addIntersectionType(PhysicsLayer.UNIT_TRACKER, PhysicsLayer.HOSTILE_UNIT, false);
  }

  private static findIntersectionOfMovingRectAndRect(rect1: Rect, delta: Vector, rect2: Rect, intersection: Intersection): Intersection {
    if (delta.x < -epsilon)
      intersection = intersection.merge(Physics.findIntersectionOfMovingRectSideAndRect(rect1, delta, rect2, Side.LEFT, intersection.ratio));
    if (delta.y < -epsilon)
      intersection = intersection.merge(Physics.findIntersectionOfMovingRectSideAndRect(rect1, delta, rect2, Side.TOP, intersection.ratio));
    if (delta.x > epsilon)
      intersection = intersection.merge(Physics.findIntersectionOfMovingRectSideAndRect(rect1, delta, rect2, Side.RIGHT, intersection.ratio));
    if (delta.y > epsilon)
      intersection = intersection.merge(Physics.findIntersectionOfMovingRectSideAndRect(rect1, delta, rect2, Side.BOTTOM, intersection.ratio));
    return intersection;
  }

  private static findIntersectionOfMovingRectSideAndRect(rect1: Rect, delta: Vector, rect2: Rect, side: Side, maxRatio: number): Intersection {
    let ratio = Physics.findIntersectionOfMovingLineAndLine(rect1.getLine(side), delta, rect2.getLine(Rect.getOppositeSide(side)), Rect.getSideOrientation(side), maxRatio);
    return new Intersection(ratio, ratio < Infinity ? [side] : []);
  }

  private static findIntersectionOfMovingLineAndLine(l1: Line, l1Delta: Vector, l2: Line, orientation: Orientation, maxRatio: number): number {
    let xy: Xy = orientation === Orientation.VERTICAL ? 'x' : 'y';
    let distance = l2[0][xy] - l1[0][xy];
    let delta = l1Delta[xy];
    let ratio = distance / delta;
    if (ratio < 0 || ratio > 1 || ratio > maxRatio)
      return Infinity;
    l1Delta = l1Delta.scale(ratio);

    xy = orientation === Orientation.VERTICAL ? 'y' : 'x';
    let l1s = [l1[0].add(l1Delta)[xy], l1[1].add(l1Delta)[xy]];
    let l2s = [l2[0][xy], l2[1][xy]];
    if (Math.max(...l1s) < Math.min(...l2s) || Math.min(...l1s) > Math.max(...l2s))
      return Infinity;

    return ratio;
  }

  addIntersectionType(layer1: PhysicsLayer, layer2: PhysicsLayer, symmetric = true) {
    this.intersectionTable[layer1]![layer2] = true;
    this.intersectionTable[layer2]![layer1] = symmetric;
  }

  addEntity(layer: PhysicsLayer, entity: Entity) {
    if (layer !== PhysicsLayer.IGNORE)
      this.layers[layer]!.push(entity as PositionalEntity);
  }

  removeEntity(entity: Entity) {
    layers.forEach(layer =>
      this.layers[layer] = this.layers[layer].filter(e => e !== entity));
  }

  update(game: Game) {
    // Gravity & friction
    [
      PhysicsLayer.FRIENDLY_UNIT,
      PhysicsLayer.HOSTILE_UNIT,
    ].forEach(layer =>
      this.layers[layer].forEach(entity =>
        entity.velocity = entity.velocity.add(new Vector(0, .0015)).scale(entity.grounded ? .9 : .99)));

    [
      PhysicsLayer.FRIENDLY_PROJECTILE,
      PhysicsLayer.FRIENDLY_UNIT,
      PhysicsLayer.HOSTILE_PROJECTILE,
      PhysicsLayer.HOSTILE_UNIT,
    ].forEach(layer =>
      this.layers[layer].forEach(entity => {
        entity.grounded = false;
        let ratioMoved = this.moveEntity(layer, entity, entity.velocity);
        if (ratioMoved < 1)
          this.moveEntity(layer, entity, entity.velocity.scale(1 - ratioMoved));
      }));
  }

  private moveEntity(layer: PhysicsLayer, entity: PositionalEntity, delta: Vector): number {
    let intersection = this.findIntersectionOfMovingRect(layer, new Rect(entity.position, entity.size), delta);
    let ratio = Math.min(intersection.ratio, 1);
    entity.position = entity.position.add(delta.scale(Math.max(ratio - epsilon, 0)));

    if (ratio < 1) {
      if (intersection.orientations.includes(Orientation.VERTICAL))
        entity.velocity = entity.velocity.setX(0);
      if (intersection.orientations.includes(Orientation.HORIZONTAL))
        entity.velocity = entity.velocity.setY(0);
      if (intersection.sides.includes(Side.BOTTOM))
        entity.grounded = true;
    }

    // Returns ratio moved.
    return ratio;
  }

  private findIntersectionOfMovingRect(layer: PhysicsLayer, rect: Rect, delta: Vector): Intersection {
    let intersection = new Intersection(Infinity, []);
    layers
      .filter(layer2 => this.intersectionTable[layer][layer2])
      .forEach(layer2 =>
        this.layers[layer2].forEach(e2 =>
          intersection = Physics.findIntersectionOfMovingRectAndRect(rect, delta, new Rect(e2.position, e2.size), intersection)));
    return intersection;
  }
}
