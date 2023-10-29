import {Vector} from '../util/Vector.js';
import {Intersection} from './Intersection.js';
import {PhysicsLayer} from './IntersectionMetadata.js';

export class Physique {
  layer: PhysicsLayer;
  position: Vector;
  size: Vector;
  velocity: Vector;
  grounded: boolean = false;
  intersections: Intersection[] = [];

  constructor(layer: PhysicsLayer, position: Vector = new Vector(), size: Vector = new Vector(), velocity = new Vector()) {
    this.layer = layer;
    this.position = position;
    this.size = size;
    this.velocity = velocity;
  }
}
