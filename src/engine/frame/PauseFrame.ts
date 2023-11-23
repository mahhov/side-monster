import {controls} from '../../content/input/Control.js';
import {Input} from '../input/Input.js';
import {Button, ButtonState} from '../ui/Button.js';
import {TextUi} from '../ui/TextUi.js';
import {Vector} from '../util/Vector.js';
import {GameFrame} from './GameFrame.js';
import {GameOverlayFrame} from './GameOverlayFrame.js';

export class PauseFrame extends GameOverlayFrame {
  private readonly resumeButton: Button;
  private readonly leaveButton: Button;

  constructor(gameFrame: GameFrame) {
    super(gameFrame);

    let text = new TextUi('Paused', new Vector(.5, .3), new Vector(.5), {fill: '#fff'});
    this.container.addChild(text.container);

    let buttonSize = new Vector(.14, .03);
    this.resumeButton = new Button('Resume', new Vector(.5, .4).subtract(buttonSize.scale(.5)), buttonSize);
    this.resumeButton.addListener('click', () => this.emit('unpause'));
    this.container.addChild(this.resumeButton.container);

    this.leaveButton = new Button('Leave', new Vector(.5, .45).subtract(buttonSize.scale(.5)), buttonSize);
    this.leaveButton.addListener('click', () => this.emit('leave'));
    this.container.addChild(this.leaveButton.container);
  }

  override onActivate() {
    this.resumeButton.state = ButtonState.UP;
    this.leaveButton.state = ButtonState.UP;
    super.onActivate();
  }

  override update(input: Input) {
    if (controls.unpause.get(input))
      this.emit('unpause');
  }
}
