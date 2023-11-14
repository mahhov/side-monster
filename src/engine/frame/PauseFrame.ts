import {controls} from '../../content/input/Control.js';
import {Input} from '../input/Input.js';
import {Button, ButtonState} from '../ui/Button.js';
import {Rect} from '../ui/Rect.js';
import {TextUi} from '../ui/TextUi.js';
import {Vector} from '../util/Vector.js';
import {Frame} from './Frame.js';
import {GameFrame} from './GameFrame.js';

export class PauseFrame extends Frame {
  private readonly resumeButton: Button;
  private readonly leaveButton: Button;
  private readonly gameFrame: GameFrame;

  constructor(gameFrame: GameFrame) {
    super();
    this.gameFrame = gameFrame;

    let background = new Rect(new Vector(), new Vector(1), '#000a');
    this.container.addChild(background.container);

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
    this.container.addChildAt(this.gameFrame.container, 0);
  }

  override update(input: Input) {
    if (controls.unpause.get(input))
      this.emit('unpause');
  }
}
