import * as PIXI from 'pixi.js';
import {Vector} from '../util/Vector.js';
import {Ui} from './Ui.js';

export class TextUi extends Ui {
  private readonly text: PIXI.Text;

  constructor(string: string | number, position: Vector, anchor: Vector, style: Partial<PIXI.TextStyle>) {
    super();
    this.text = new PIXI.Text(string, style);
    this.text.scale = new Vector(.001);
    this.text.anchor.set(...anchor.array);
    this.container.position = position;
    this.container.addChild(this.text);
  }

  set string(string: string | number) {
    this.text.text = string;
  }

  set position(position: Vector) {
    this.container.position = position;
  }
}
