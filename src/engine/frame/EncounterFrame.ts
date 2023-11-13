import {Encounter, EncounterType} from '../../content/data/Encounter.js';
import {EncounterData} from '../../content/data/EncounterData.js';
import {Camera} from '../camera/Camera.js';
import {Button} from '../ui/Button.js';
import {PaneLayout} from '../ui/PaneLayout.js';
import {TextBox} from '../ui/TextBox.js';
import {Vector} from '../util/Vector.js';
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
  private readonly slotHoverTextBox: TextBox;

  constructor(camera: Camera, encounterData: EncounterData) {
    super(camera, TabMenuFrameTab.Encounter);

    let encounterPanes = this.centerPane.divideGrid(camera.xy(TabMenuFrame.margin).scale(.5), new Vector(3, 10), false);
    this.slots = encounterPanes.flat()
      .filter((_, i) => i < encounterData.encounters.length)
      .map((pane, i) => {
        let slot = new Slot(pane, encounterData.encounters[i]);
        this.container.addChild(slot.button.container);
        slot.button.addListener('hover', position => this.hoverSlot(position, slot.encounter));
        slot.button.addListener('hoverEnd', () => this.unHoverSlot());
        slot.button.addListener('click', () => {
          this.unHoverSlot();
          this.emit('encounterStart', slot.encounter);
        });
        return slot;
      });

    this.slotHoverTextBox = new TextBox();
    this.slotHoverTextBox.container.visible = false;
    this.container.addChild(this.slotHoverTextBox.container);
  }

  private hoverSlot(position: Vector, encounter: Encounter) {
    this.slotHoverTextBox.lines = [
      `Type: ${EncounterType[encounter.encounterType]}`,
      'Loot mods:',
      ...encounter.lootMods.map(stat => stat.string),
      'Player mods:',
      ...encounter.playerMods.map(stat => stat.string),
      'Enemy mods:',
      ...encounter.enemyMods.map(stat => stat.string),
    ];
    this.slotHoverTextBox.position = position.add(new Vector(8, 0));
    this.slotHoverTextBox.container.visible = true;
  }

  private unHoverSlot() {
    this.slotHoverTextBox.container.visible = false;
  }

  private updateButtons() {
    this.slots.forEach(slot => slot.update());
  }

  override onActivate() {
    super.onActivate();
    this.updateButtons();
  }
}
