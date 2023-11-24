import {EncounterData} from '../../content/data/EncounterData.js';
import {Input} from '../input/Input.js';
import {Button} from '../ui/Button.js';
import {PaneLayout} from '../ui/PaneLayout.js';
import {TextUi} from '../ui/TextUi.js';
import {Vector} from '../util/Vector.js';
import {Frame} from './Frame.js';
import {TabMenuFrame, TabMenuFrameTab} from './TabMenuFrame.js';

class Slot {
  readonly encounterIndex: number;
  readonly button: Button;

  constructor(pane: PaneLayout, encounterIndex: number) {
    this.encounterIndex = encounterIndex;
    this.button = new Button('', pane.position, pane.size);
  }

  update(encounterData: EncounterData) {
    this.button.string = this.getEncounter(encounterData).name;
    this.button.enabled = this.getEncounter(encounterData).enabled;
  }

  getEncounter(encounterData: EncounterData) {
    return encounterData.encounters[this.encounterIndex];
  }
}

export class EncounterFrame extends TabMenuFrame {
  private readonly encounterData: EncounterData; // unowned
  private readonly slots: Slot[];
  private readonly refreshText: TextUi;
  private readonly refreshButtons: Button[];

  constructor(input: Input, encounterData: EncounterData) {
    super(TabMenuFrameTab.Encounter);
    this.encounterData = encounterData;

    let [encountersPane, refreshTextPane, refreshesPane] = this.centerPane.splitVertically(TabMenuFrame.margin, .76, .03);
    let encountersPanes = encountersPane.divideGrid(TabMenuFrame.margin.scale(.5), new Vector(3, 10), false).flat();
    let refreshesPanes = refreshesPane.divideGrid(TabMenuFrame.margin, new Vector(EncounterData.costs.length, 1), false).flat();

    this.slots = encountersPanes
      .filter((_, i) => i < encounterData.encounters.length)
      .map((pane, i) => {
        let slot = new Slot(pane, i);
        this.container.addChild(slot.button.container);
        slot.button.addListener('click', () => {
          slotHoverTextBox.container.visible = false;
          slot.getEncounter(encounterData).enabled = false;
          this.emit('encounterStart', slot.getEncounter(encounterData));
        });
        return slot;
      });

    this.refreshText = new TextUi('', refreshTextPane.position, new Vector(), {fill: '#fff'});
    this.container.addChild(this.refreshText.container);

    this.refreshButtons = refreshesPanes.map((pane, i) => {
      let button = new Button(`Tier ${i}, $${EncounterData.costs[i]}`, pane.position, pane.size);
      this.container.addChild(button.container);
      button.addListener('click', () => {
        encounterData.refresh(i);
        this.refresh();
      });
      return button;
    });

    let slotHoverTextBox = Frame.createHoverTextBox(input, this.slots.map(slot => slot.button),
      i => this.slots[i].getEncounter(encounterData).lines);
    this.container.addChild(slotHoverTextBox.container);
  }

  private refresh() {
    this.slots.forEach(slot => slot.update(this.encounterData));
    this.refreshText.string = `Travel to new zone. Available portal energy: $${this.encounterData.portalEnergy}`;
    this.refreshButtons.forEach((button, i) =>
      button.enabled = this.encounterData.portalEnergy >= EncounterData.costs[i]);
  }

  override onActivate() {
    this.refresh();
    super.onActivate();
  }
}
