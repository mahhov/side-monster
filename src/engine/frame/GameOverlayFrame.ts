import {Rect} from '../ui/Rect.js';
import {Vector} from '../util/Vector.js';
import {Frame} from './Frame.js';
import {GameFrame} from './GameFrame.js';

export class GameOverlayFrame extends Frame {
  protected readonly gameFrame: GameFrame;

  constructor(gameFrame: GameFrame) {
    super();
    this.gameFrame = gameFrame;
    let background = new Rect(new Vector(), new Vector(1), '#000a');
    this.container.addChild(background.container);
  }

  override onActivate() {
    this.container.addChildAt(this.gameFrame.container, 0);
  }
}
