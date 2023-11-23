import {Encounter, EncounterType} from '../../content/data/Encounter.js';
import {EncounterData} from '../../content/data/EncounterData.js';
import {Input} from '../input/Input.js';
import {Button} from '../ui/Button.js';
import {PaneLayout} from '../ui/PaneLayout.js';
import {Vector} from '../util/Vector.js';
import {Frame} from './Frame.js';
import {TabMenuFrame, TabMenuFrameTab} from './TabMenuFrame.js';

class Slot {
  readonly encounter: Encounter;
  readonly button: Button;

  constructor(pane: PaneLayout, encounter: Encounter) {
    this.encounter = encounter;
    this.button = new Button(encounter.name, pane.position, pane.size);
  }

  update() {
    this.button.enabled = this.encounter.unlocked;
  }
}

export class EncounterFrame extends TabMenuFrame {
  private readonly slots: Slot[];

  constructor(input: Input, encounterData: EncounterData) {
    super(TabMenuFrameTab.Encounter);

    let encounterPanes = this.centerPane.divideGrid(TabMenuFrame.margin.scale(.5), new Vector(3, 10), false);
    this.slots = encounterPanes.flat()
      .filter((_, i) => i < encounterData.encounters.length)
      .map((pane, i) => {
        let slot = new Slot(pane, encounterData.encounters[i]);
        this.container.addChild(slot.button.container);
        slot.button.addListener('click', () => {
          slotHoverTextBox.container.visible = false;
          this.emit('encounterStart', slot.encounter);
        });
        return slot;
      });

    let slotHoverTextBox = Frame.createHoverTextBox(input, this.slots.map(slot => slot.button),
      i => [
        `Type: ${EncounterType[this.slots[i].encounter.encounterType]}`,
        'Loot mods:',
        ...this.slots[i].encounter.lootMods.lines,
        'Player mods:',
        ...this.slots[i].encounter.playerMods.lines,
        'Enemy mods:',
        ...this.slots[i].encounter.enemyMods.lines,
      ]);
    this.container.addChild(slotHoverTextBox.container);
  }

  private updateButtons() {
    this.slots.forEach(slot => slot.update());
  }

  override onActivate() {
    super.onActivate();
    this.updateButtons();
  }
}
