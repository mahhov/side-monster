import {Vector} from '../util/Vector.js';
import {Rect} from './Rect.js';
import {TextUi} from './TextUi.js';
import {Ui} from './Ui.js';

export class TextBox extends Ui {
  private unclampedPosition: Vector = new Vector();

  private readonly rect: Rect;
  private texts: TextUi [] = [];

  constructor() {
    super();

    this.rect = new Rect(new Vector(), new Vector(), '#fff', '#000');
    this.container.addChild(this.rect.container);
    this.lines = [];
  }

  set lines(lines: DeepReadonlyArray<string>) {
    while (this.texts.length > lines.length)
      this.container.removeChild(this.texts.pop()!.container);

    while (this.texts.length < lines.length) {
      let text = new TextUi('text', new Vector(), new Vector(), {fill: '#fff', fontSize: 14});
      this.texts.push(text);
      this.container.addChild(text.container);
    }

    lines.forEach((line, i) => this.texts[i].string = line);
    this.position = this.unclampedPosition;
  }

  set position(position: Vector) {
    this.unclampedPosition = position;

    let padding = new Vector(.01);
    let width = this.texts.reduce((max, text) => Math.max(text.container.width, max), 0);
    let textSize = new Vector(width, this.texts[0]?.container?.height ?? 0);
    let rectSize = textSize.multiply(new Vector(1, this.texts.length)).add(padding.scale(2));
    let rectPosition = position.clamp(new Vector(), new Vector(1).subtract(rectSize));

    this.rect.position = rectPosition;
    this.rect.size = rectSize;

    this.texts.forEach((text, i) => text.position = rectPosition.add(padding).add(textSize.setX(0).scale(i)));
  }
}
