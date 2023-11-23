import {PlayerData} from '../../content/data/PlayerData.js';
import {StatItem} from '../../content/data/StatItem.js';
import {StatSet} from '../../content/data/StatSet.js';
import {controls} from '../../content/input/Control.js';
import {Input} from '../input/Input.js';
import {Button, ButtonState} from '../ui/Button.js';
import {PaneLayout} from '../ui/PaneLayout.js';
import {Rect} from '../ui/Rect.js';
import {SelectableImageButton} from '../ui/SelectableImageButton.js';
import {TextBox} from '../ui/TextBox.js';
import {TextUi} from '../ui/TextUi.js';
import {Vector} from '../util/Vector.js';
import {GameFrame} from './GameFrame.js';
import {GameOverlayFrame} from './GameOverlayFrame.js';

export class ExtractFrame extends GameOverlayFrame {
  private readonly modsTexts: TextUi[];
  private readonly rewardButtons: SelectableImageButton[];
  private readonly rewardHoverTextBox: TextBox;
  private readonly continueButton: Button;
  private readonly extractButton: Button;

  constructor(input: Input, playerData: PlayerData, gameFrame: GameFrame) {
    super(gameFrame);

    let margin = new Vector(.03);
    let paneLayout = new PaneLayout(new Vector(), new Vector(1)).inset(margin);
    let [titlePane, descriptionPane, modsPane, rewardsPane, buttonsPane] = paneLayout.splitVertically(margin, .03, .03, .365, .365);
    let modsPanes = modsPane.divideGrid(margin, new Vector(3, 1), false).flat();
    let rewardsPanes = rewardsPane.divideGrid(margin, new Vector(10, 3), true).flat();
    let buttonsPanes = buttonsPane.divideGrid(margin, new Vector(2, 1), false).flat();

    let titleText = new TextUi('Extraction', titlePane.position.add(titlePane.size.scale(.5)), new Vector(.5), {fill: '#fff'});
    this.container.addChild(titleText.container);

    let descriptionText = new TextUi('Extract now to secure rewards, or continue fighting for even greater rewards.',
      descriptionPane.position, new Vector(0), {fill: '#fff', fontSize: 14});
    this.container.addChild(descriptionText.container);

    this.modsTexts = modsPanes.map(pane => {
      let rect = new Rect(pane.position, pane.size, '#777', '#0000');
      this.container.addChild(rect.container);
      let text = new TextUi('', pane.inset(margin.scale(.5)).position, new Vector(), {fill: '#fff', fontSize: 14});
      this.container.addChild(text.container);
      return text;
    });

    this.rewardButtons = rewardsPanes.map((pane, i) => {
      let button = new SelectableImageButton(pane.position, pane.size);
      button.enabled = false;
      this.container.addChild(button.container);
      button.addListener('hover', () => this.hoverSlot(input.mousePosition, gameFrame.game!.encounter.rewardItems[i]));
      button.addListener('hoverEnd', () => this.unHoverSlot());
      return button;
    });

    let buttonSize = new Vector(.14, .03);
    this.continueButton = new Button('Continue', buttonsPanes[0].position.add(buttonsPanes[0].size.scale(.5)).subtract(buttonSize.scale(.5)), buttonSize);
    this.continueButton.addListener('click', () => {
      gameFrame.game!.encounter.intensify();
      this.emit('continue');
    });
    this.container.addChild(this.continueButton.container);

    this.extractButton = new Button('Extract', buttonsPanes[1].position.add(buttonsPanes[0].size.scale(.5)).subtract(buttonSize.scale(.5)), buttonSize);
    this.extractButton.addListener('click', () => {
      gameFrame.game!.encounter.rewardItems.forEach(statItem => playerData.addInventoryItem(statItem));
      this.emit('extract');
    });
    this.container.addChild(this.extractButton.container);

    this.rewardHoverTextBox = new TextBox();
    this.rewardHoverTextBox.container.visible = false;
    this.container.addChild(this.rewardHoverTextBox.container);
  }

  private hoverSlot(position: Vector, item: StatItem) {
    this.rewardHoverTextBox.lines = item.lines;
    this.rewardHoverTextBox.position = position.add(new Vector(.008, 0));
    this.rewardHoverTextBox.container.visible = true;
  }

  private unHoverSlot() {
    this.rewardHoverTextBox.container.visible = false;
  }

  override onActivate() {
    ([
      ['Loot mods:', this.gameFrame.game!.encounter.lootMods],
      ['Player mods:', this.gameFrame.game!.encounter.playerMods],
      ['Enemy mods:', this.gameFrame.game!.encounter.enemyMods],
    ] as [string, StatSet][])
      .forEach(([title, statSet], i) =>
        this.modsTexts[i].string = [title, ...statSet.lines].join('\n'));

    this.gameFrame.game!.encounter.rewardItems.forEach((statItem, i) => {
      this.rewardButtons[i].enabled = true;
      this.rewardButtons[i].texturePath = '../../resources/images/item.png';
    });

    this.continueButton.state = ButtonState.UP;
    this.extractButton.state = ButtonState.UP;
    super.onActivate();
  }

  override update(input: Input) {
    if (controls.unpause.get(input))
      this.emit('unpause');
  }
}
