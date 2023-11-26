import {EncounterData} from '../../content/data/EncounterData.js';
import {PlayerData} from '../../content/data/PlayerData.js';
import {StatSet} from '../../content/data/StatSet.js';
import {controls} from '../../content/input/Control.js';
import {Input} from '../input/Input.js';
import {Button, ButtonState} from '../ui/Button.js';
import {PaneLayout} from '../ui/PaneLayout.js';
import {Rect} from '../ui/Rect.js';
import {SelectableImageButton} from '../ui/SelectableImageButton.js';
import {TextUi} from '../ui/TextUi.js';
import {Vector} from '../util/Vector.js';
import {Frame} from './Frame.js';
import {GameFrame} from './GameFrame.js';
import {GameOverlayFrame} from './GameOverlayFrame.js';
import {TabMenuFrame} from './TabMenuFrame.js';

export class ExtractFrame extends GameOverlayFrame {
  private readonly modsTexts: TextUi[];
  private readonly rewardItemButtons: SelectableImageButton[];
  private readonly rewardPortalEnergyText: TextUi;
  private readonly continueButton: Button;
  private readonly abandonButton: Button;
  private readonly extractButton: Button;

  constructor(input: Input, playerData: PlayerData, encounterData: EncounterData, gameFrame: GameFrame) {
    super(gameFrame);

    let paneLayout = new PaneLayout(new Vector(), new Vector(1)).inset(TabMenuFrame.margin);
    let [titlePane, descriptionPane, modsPane, rewardsTextPane, rewardItemsPane, rewardPortalEnergyPane, buttonsPane] = paneLayout.splitVertically(TabMenuFrame.margin, .03, .03, .305, .03, .305, .03);
    let modsPanes = modsPane.divideGrid(TabMenuFrame.margin, new Vector(3, 1), false).flat();
    let rewardItemsPanes = rewardItemsPane.divideGrid(TabMenuFrame.margin, new Vector(10, 3), true).flat();
    let buttonsPanes = buttonsPane.divideGrid(TabMenuFrame.margin, new Vector(2, 1), false).flat();

    let titleText = new TextUi('Extraction', titlePane.position.add(titlePane.size.scale(.5)), new Vector(.5), {fill: '#fff'});
    this.container.addChild(titleText.container);

    let descriptionText = new TextUi('Extract now to secure rewards, or continue fighting for even greater rewards.',
      descriptionPane.position, new Vector(0), {fill: '#fff', fontSize: 14});
    this.container.addChild(descriptionText.container);

    this.modsTexts = modsPanes.map(pane => {
      let rect = new Rect(pane.position, pane.size, '#777', '#0000');
      this.container.addChild(rect.container);
      let text = new TextUi('', pane.inset(TabMenuFrame.margin.scale(.5)).position, new Vector(), {fill: '#fff', fontSize: 14});
      this.container.addChild(text.container);
      return text;
    });

    let rewardsText = new TextUi('Rewards', rewardsTextPane.position, new Vector(), {fill: '#fff'});
    this.container.addChild(rewardsText.container);

    this.rewardItemButtons = rewardItemsPanes.map((pane, i) => {
      let button = new SelectableImageButton(pane.position, pane.size);
      button.enabled = false;
      this.container.addChild(button.container);
      return button;
    });

    this.rewardPortalEnergyText = new TextUi('', rewardPortalEnergyPane.position, new Vector(), {fill: '#fff'});
    this.container.addChild(this.rewardPortalEnergyText.container);

    let buttonSize = new Vector(.14, .03);
    this.continueButton = new Button('Continue', buttonsPanes[0].position.add(buttonsPanes[0].size.scale(.5)).subtract(buttonSize.scale(.5)), buttonSize);
    this.container.addChild(this.continueButton.container);
    this.continueButton.addListener('click', () => {
      gameFrame.game!.encounter.intensify();
      this.emit('continue');
    });

    this.abandonButton = new Button('Abandon', buttonsPanes[1].position.add(buttonsPanes[1].size.scale(.5)).subtract(buttonSize.scale(.5)), buttonSize);
    this.container.addChild(this.abandonButton.container);
    this.abandonButton.addListener('click', () => this.emit('leave'));

    this.extractButton = new Button('Extract', buttonsPanes[1].position.add(buttonsPanes[1].size.scale(.5)).subtract(buttonSize.scale(.5)), buttonSize);
    this.container.addChild(this.extractButton.container);
    this.extractButton.addListener('click', () => {
      gameFrame.game!.encounter.rewardItems.forEach(statItem => playerData.addInventoryItem(statItem));
      encounterData.portalEnergy += gameFrame.game!.encounter.rewardPortalEnergy;
      this.emit('leave');
    });

    let rewardHoverTextBox = Frame.createHoverTextBox(input, this.rewardItemButtons,
      i => gameFrame.game!.encounter.rewardItems[i].lines);
    this.container.addChild(rewardHoverTextBox.container);
  }

  set extractionAllowed(allowed: boolean) {
    allowed = true;
    this.abandonButton.container.visible = !allowed;
    this.extractButton.container.visible = allowed;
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
      this.rewardItemButtons[i].enabled = true;
      this.rewardItemButtons[i].texturePath = '../../resources/images/item.png';
    });

    this.rewardPortalEnergyText.string = `Portal energy collected: $${this.gameFrame.game!.encounter.rewardPortalEnergy}`;

    this.continueButton.state = ButtonState.UP;
    this.abandonButton.state = ButtonState.UP;
    this.extractButton.state = ButtonState.UP;
    super.onActivate();
  }

  override update(input: Input) {
    if (controls.unpause.get(input))
      this.emit('unpause');
  }
}
