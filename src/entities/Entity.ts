import * as PIXI from 'pixi.js';
import {Container} from 'pixi.js';
import {Game} from '../Game.js';

export class Entity {
  readonly graphic?: Container;

  constructor(hasGraphic: boolean = false) {
    if (hasGraphic)
      this.graphic = new PIXI.Container();
  }

  update(game: Game) {
  }
}
