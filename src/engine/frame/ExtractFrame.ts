import {controls} from '../../content/input/Control.js';
import {Input} from '../input/Input.js';
import {Button, ButtonState} from '../ui/Button.js';
import {PaneLayout} from '../ui/PaneLayout.js';
import {Rect} from '../ui/Rect.js';
import {TextUi} from '../ui/TextUi.js';
import {Vector} from '../util/Vector.js';
import {GameFrame} from './GameFrame.js';
import {GameOverlayFrame} from './GameOverlayFrame.js';

export class ExtractFrame extends GameOverlayFrame {
  private readonly continueButton: Button;
  private readonly extractButton: Button;

  constructor(gameFrame: GameFrame) {
    super(gameFrame);

    let margin = new Vector(.03);
    let paneLayout = new PaneLayout(new Vector(), new Vector(1)).inset(margin);
    let [titlePane, descriptionPane, modsPane, rewardsPane, buttonsPane] = paneLayout.splitVertically(margin, .03, .03, .365, .365);
    let buttonsPanes = buttonsPane.divideGrid(margin, new Vector(2, 1), false).flat();

    [titlePane, descriptionPane, modsPane, rewardsPane, ...buttonsPanes].forEach(pane => this.container.addChild(new Rect(pane.position, pane.size, '#fff', '#444').container));

    let titleText = new TextUi('Extraction', titlePane.position.add(titlePane.size.scale(.5)), new Vector(.5), {fill: '#fff'});
    this.container.addChild(titleText.container);

    let descriptionText = new TextUi('Extract now to secure rewards, or continue fighting for even greater rewards.', descriptionPane.position, new Vector(0), {fill: '#fff'});
    this.container.addChild(descriptionText.container);

    let buttonSize = new Vector(.14, .03);
    this.continueButton = new Button('Continue', buttonsPanes[0].position.add(buttonsPanes[0].size.scale(.5)).subtract(buttonSize.scale(.5)), buttonSize);
    this.continueButton.addListener('click', () => this.emit('unpause'));
    this.container.addChild(this.continueButton.container);

    this.extractButton = new Button('Extract', buttonsPanes[1].position.add(buttonsPanes[0].size.scale(.5)).subtract(buttonSize.scale(.5)), buttonSize);
    this.extractButton.addListener('click', () => this.emit('leave'));
    this.container.addChild(this.extractButton.container);
  }

  override onActivate() {
    this.continueButton.state = ButtonState.UP;
    this.extractButton.state = ButtonState.UP;
    super.onActivate();
  }

  override update(input: Input) {
    if (controls.unpause.get(input))
      this.emit('unpause');
  }
}
