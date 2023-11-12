import {Encounter, EncounterType} from '../../content/data/Encounter.js';
import {EncounterData} from '../../content/data/EncounterData.js';
import {UiCamera} from '../camera/UiCamera.js';
import {Button} from '../ui/Button.js';
import {TextBox} from '../ui/TextBox.js';
import {Vector} from '../util/Vector.js';
import {TabMenuFrame, TabMenuFrameTab} from './TabMenuFrame.js';

export class EncounterFrame extends TabMenuFrame {
  private readonly encounterHoverTextBox: TextBox;

  constructor(camera: UiCamera, encounterData: EncounterData) {
    super(camera, TabMenuFrameTab.Encounter);

    let encounterPanes = this.centerPane.divideGrid(camera.xy(TabMenuFrame.margin).scale(.5), new Vector(3, 10), false);
    encounterPanes.flat()
      .filter((_, i) => i < encounterData.encounters.length)
      .forEach((pane, i) => {
        let encounter = encounterData.encounters[i];
        let button = new Button(encounter.name, pane.position, pane.size);
        this.container.addChild(button.container);
        button.addListener('hover', position => this.hoverEncounter(position, encounter));
        button.addListener('hoverEnd', () => this.unHoverEncounter());
        button.addListener('click', () => this.emit('encounterStart', encounter));
      });

    this.encounterHoverTextBox = new TextBox();
    this.encounterHoverTextBox.container.visible = false;
    this.container.addChild(this.encounterHoverTextBox.container);
  }

  private hoverEncounter(position: Vector, encounter: Encounter) {
    this.encounterHoverTextBox.lines = [
      `Type: ${EncounterType[encounter.encounterType]}`,
      'Loot mods:',
      ...encounter.lootMods.map(stat => stat.string),
      'Player mods:',
      ...encounter.playerMods.map(stat => stat.string),
      'Enemy mods:',
      ...encounter.enemyMods.map(stat => stat.string),
    ];
    this.encounterHoverTextBox.position = position.add(new Vector(8, 0));
    this.encounterHoverTextBox.container.visible = true;
  }

  private unHoverEncounter() {
    this.encounterHoverTextBox.container.visible = false;
  }
}
