import {Encounter} from '../../content/data/Encounter.js';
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

class Slot {
  readonly index: number;
  readonly button: SelectableImageButton;

  constructor(index: number, pane: PaneLayout) {
    this.index = index;
    this.button = new SelectableImageButton(pane.position, pane.size);
  }

  update(encounter: Encounter) {
    this.button.enabled = encounter.hasRewardItem(this.index);
    this.button.texturePath = encounter.hasRewardItem(this.index) ? '../../resources/images/item.png' : '';
  }
}

export class ExtractFrame extends GameOverlayFrame {
  private extractionAllowed_!: boolean;
  private readonly modsTexts: TextUi[];
  private readonly slots: Slot[];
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

    this.slots = rewardItemsPanes.map((pane, i) => {
      let slot = new Slot(i, pane);
      this.container.addChild(slot.button.container);
      return slot;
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
      gameFrame.game!.encounter.extractEncounter(playerData, encounterData);
      this.emit('leave');
    });

    let rewardHoverTextBox = Frame.createHoverTextBox(input, this.slots.map(slot => slot.button),
      i => gameFrame.game!.encounter.getRewardItemsLines(i));
    this.container.addChild(rewardHoverTextBox.container);
  }

  set extractionAllowed(allowed: boolean) {
    this.extractionAllowed_ = allowed;
    this.abandonButton.container.visible = !allowed;
    this.extractButton.container.visible = allowed;
  }

  private get encounter(): Encounter {
    return this.gameFrame.game!.encounter;
  }

  override onActivate() {
    ([
      ['Loot mods:', this.encounter.lootMods],
      ['Player mods:', this.encounter.playerMods],
      ['Enemy mods:', this.encounter.enemyMods],
    ] as [string, StatSet][])
      .forEach(([title, statSet], i) =>
        this.modsTexts[i].string = [title, ...statSet.lines].join('\n'));

    this.slots.forEach(slot => slot.update(this.encounter));

    this.rewardPortalEnergyText.string = `Portal energy collected: $${this.encounter.rewardPortalEnergy}`;

    this.continueButton.state = ButtonState.UP;
    this.abandonButton.state = ButtonState.UP;
    this.extractButton.state = ButtonState.UP;
    super.onActivate();
  }

  override update(input: Input) {
    if (!this.extractionAllowed_ && controls.unpause.get(input))
      this.emit('continue');
  }
}
