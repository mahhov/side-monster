import {Entity} from '../entities/Entity.js';
import {Game} from '../Game.js';
import {PositionalEntity} from '../entities/PositionalEntity.js';
import {Vector} from '../util/Vector.js';
import {Line, Orientation, Rect, Side} from './Rect.js';
import {epsilon} from '../util/util.js';

type Xy = 'x' | 'y';

class Intersection {
  readonly ratio: number;
  readonly sides: Side[];

  constructor(ratio: number, side: Side[]) {
    this.ratio = ratio;
    this.sides = side;
  }

  get orientations() {
    return this.sides.map(s => Rect.getSideOrientation(s));
  }

  static minMerge(intersections: Intersection[]) {
    let minRatio = Math.min(...intersections.map(int => int.ratio));
    let sides = intersections
      .filter(int => int.ratio === minRatio)
      .flatMap(int => int.sides);
    return new Intersection(minRatio, sides);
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
  private layers!: Record<PhysicsLayer, PositionalEntity[]>;
  private intersectionTable!: Record<PhysicsLayer, Record<PhysicsLayer, boolean>>;

  constructor() {
    super();

    this.layers = {} as Record<PhysicsLayer, PositionalEntity[]>;
    layers.forEach(layer => this.layers[layer] = []);
    this.intersectionTable = {} as Record<PhysicsLayer, Record<PhysicsLayer, boolean>>;
    layers.forEach(layer1 => {
      this.intersectionTable[layer1] = {} as Record<PhysicsLayer, boolean>;
      layers.forEach(layer2 => this.intersectionTable[layer1][layer2] = false);
    });

    this.addIntersectionType(PhysicsLayer.PASSIVE, PhysicsLayer.FRIENDLY_UNIT);
    this.addIntersectionType(PhysicsLayer.PASSIVE, PhysicsLayer.FRIENDLY_PROJECTILE);
    this.addIntersectionType(PhysicsLayer.PASSIVE, PhysicsLayer.FRIENDLY_UNIT);
    this.addIntersectionType(PhysicsLayer.PASSIVE, PhysicsLayer.HOSTILE_PROJECTILE);
    this.addIntersectionType(PhysicsLayer.PASSIVE, PhysicsLayer.HOSTILE_UNIT);

    // Projectiles intersect with opposing units un-symmetrically
    this.addIntersectionType(PhysicsLayer.FRIENDLY_PROJECTILE, PhysicsLayer.HOSTILE_UNIT, false);
    this.addIntersectionType(PhysicsLayer.HOSTILE_PROJECTILE, PhysicsLayer.FRIENDLY_UNIT, false);

    // friendly units intersect with hostile units
    this.addIntersectionType(PhysicsLayer.FRIENDLY_UNIT, PhysicsLayer.HOSTILE_UNIT);

    // hostile units intersects with hostile units
    this.addIntersectionType(PhysicsLayer.HOSTILE_UNIT, PhysicsLayer.HOSTILE_UNIT);

    // units trackers intersect with friendly and hostile units un-symmetrically
    this.addIntersectionType(PhysicsLayer.UNIT_TRACKER, PhysicsLayer.FRIENDLY_UNIT, false);
    this.addIntersectionType(PhysicsLayer.UNIT_TRACKER, PhysicsLayer.HOSTILE_UNIT, false);
  }

  private static findIntersectionOfMovingRectAndRect(rect1: Rect, delta: Vector, rect2: Rect): Intersection {
    let intersections = [new Intersection(Infinity, [])];
    if (delta.x < 0)
      intersections.push(Physics.findIntersectionOfMovingRectSideAndRect(rect1, delta, rect2, Side.LEFT));
    if (delta.y < 0)
      intersections.push(Physics.findIntersectionOfMovingRectSideAndRect(rect1, delta, rect2, Side.TOP));
    if (delta.x > 0)
      intersections.push(Physics.findIntersectionOfMovingRectSideAndRect(rect1, delta, rect2, Side.RIGHT));
    if (delta.y > 0)
      intersections.push(Physics.findIntersectionOfMovingRectSideAndRect(rect1, delta, rect2, Side.BOTTOM));
    return Intersection.minMerge(intersections);
  }

  private static findIntersectionOfMovingRectSideAndRect(rect1: Rect, delta: Vector, rect2: Rect, side: Side): Intersection {
    return new Intersection(Physics.findIntersectionOfMovingLineAndLine(rect1.getLine(side), delta, rect2.getLine(Rect.getOppositeSide(side)), Rect.getSideOrientation(side)), [side]);
  }

  private static findIntersectionOfMovingLineAndLine(l1: Line, l1Delta: Vector, l2: Line, orientation: Orientation): number {
    let xy: Xy = orientation === Orientation.VERTICAL ? 'x' : 'y';
    let distance = l2[0][xy] - l1[0][xy];
    let delta = l1Delta[xy];
    let ratio = distance / delta;
    if (ratio < 0)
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
    let intersections: Intersection[] = layers
      .filter(layer2 => this.intersectionTable[layer][layer2])
      .flatMap(layer2 =>
        this.layers[layer2].map(e2 =>
          Physics.findIntersectionOfMovingRectAndRect(rect, delta, new Rect(e2.position, e2.size))));
    return Intersection.minMerge(intersections);
  }
}
