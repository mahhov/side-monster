import {Container} from 'pixi.js';
import {Game} from '../Game.js';

export class Entity {
  readonly graphic?: Container;

  constructor() {
    this.graphic = this.createGraphic();
  }

  createGraphic(): Container | undefined {
    return undefined;
  }

  update(game: Game) {
  }
}
