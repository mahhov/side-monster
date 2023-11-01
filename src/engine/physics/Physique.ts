import {Entity} from '../entities/Entity.js';
import {Vector} from '../util/Vector.js';
import {PhysicsLayer} from './IntersectionMetadata.js';
import {Rect} from './Rect.js';

export enum GroundedType {
  FALSE,
  TRUE,
  TRUE_PASSIVE,
}

export class Physique {
  owner?: Entity;
  layer: PhysicsLayer;
  private position_: Vector;
  private size_: Vector;
  velocity: Vector;
  grounded: GroundedType = GroundedType.FALSE;
  climbing: boolean = false;
  intersectingPhysiques: Physique[] = [];
  rect_?: Rect;

  constructor(layer: PhysicsLayer, position: Vector = new Vector(), size: Vector = new Vector(), velocity = new Vector()) {
    this.layer = layer;
    this.position_ = position;
    this.size_ = size;
    this.velocity = velocity;
  }

  get position() {
    return this.position_;
  }

  set position(position: Vector) {
    this.rect_ = undefined;
    this.position_ = position;
  }

  get size() {
    return this.size_;
  }

  set size(size: Vector) {
    this.rect_ = undefined;
    this.size_ = size;
  }

  get rect(): Rect {
    return this.rect_ ||= new Rect(this.position, this.size);
  }
}
