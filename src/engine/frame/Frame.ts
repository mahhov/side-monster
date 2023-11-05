import {Emitter} from '../util/Emitter.js';

export abstract class Frame extends Emitter {
  abstract update(): void;
}
