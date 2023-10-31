import {IntersectionInteraction} from './IntersectionMetadata.js';
import {Physique} from './Physique.js';
import {Side} from './Rect.js';

export class Intersection {
  readonly ratio: number;
  readonly side: Side;
  physique?: Physique;
  interaction?: IntersectionInteraction;

  constructor(ratio: number, side: Side, physique: Physique | undefined = undefined, interaction: IntersectionInteraction | undefined = undefined) {
    this.ratio = ratio;
    this.side = side;
    this.physique = physique;
    this.interaction = interaction;
  }
}
