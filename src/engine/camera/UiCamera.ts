import {Vector} from '../util/Vector.js';
import {Camera} from './Camera.js';

export class UiCamera extends Camera {
  constructor(renderSize: Vector) {
    super(new Vector(), new Vector(1), renderSize);
  }
}
