import {PlayerData} from '../../content/data/PlayerData.js';
import {UiCamera} from '../camera/UiCamera.js';
import {Rect} from '../ui/Rect.js';
import {Vector} from '../util/Vector.js';
import {TabMenuFrame, TabMenuFrameTab} from './TabMenuFrame.js';

export class EncounterFrame extends TabMenuFrame {
  constructor(camera: UiCamera, playerData: PlayerData) {
    super(camera, TabMenuFrameTab.Encounter);

    let encounterPanes = this.centerPane.divideGrid(camera.xy(TabMenuFrame.margin).scale(.5), new Vector(3, 10), false);
    encounterPanes.flat().forEach(pane =>
      this.container.addChild(new Rect(pane.position, pane.size, '#fff', '#000').container));
  }
}
