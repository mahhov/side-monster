import * as PIXI from 'pixi.js';
import {PlayerData} from '../../content/data/PlayerData.js';
import {StatId} from '../../content/data/Stat.js';
import {UiCamera} from '../camera/UiCamera.js';
import {Button} from '../ui/Button.js';
import {PaneLayout} from '../ui/PaneLayout.js';
import {Vector} from '../util/Vector.js';
import {Frame} from './Frame.js';

export class CharacterFrame extends Frame {
  constructor(camera: UiCamera, playerData: PlayerData) {
    super();

    let margin = camera.xy(new Vector(.03));
    let paneLayout = new PaneLayout(camera.xy(new Vector()), camera.xy(new Vector(1))).inset(margin);
    let [titlePane, bottomPane] = paneLayout.splitVertically(margin, camera.xy(new Vector(.03)).y);
    let [leftPane, rightPane] = bottomPane.splitHorizontally(margin, camera.xy(new Vector(.4)).x);
    let [statNamesPane, statValuesPane] = leftPane.splitHorizontally(margin, camera.xy(new Vector(.2)).x);
    let [equipmentPane, inventoryPane] = rightPane.splitVertically(margin, camera.xy(new Vector(.1)).y);
    let slotMargin = margin.scale(.5);
    let equipmentSlotPanes = equipmentPane.divideGrid(slotMargin, new Vector(PlayerData.equippedSlots, 1), true);
    let inventorySlotPanes = inventoryPane.divideGrid(slotMargin, new Vector(PlayerData.equippedSlots, Math.ceil(PlayerData.inventorySlots / PlayerData.equippedSlots)), true);

    let text = new PIXI.Text('Character', {fill: '#fff'});
    text.anchor.set(0, 0);
    text.position = titlePane.position;
    this.container.addChild(text);

    Object.entries(StatId)
      .filter(([key, value]) => typeof value === 'number')
      .forEach(([key, value], i) => {
        let statNameText = new PIXI.Text(key, {fill: '#fff', fontSize: 14});
        statNameText.anchor.set(0, 0);
        statNameText.position = statNamesPane.position.add(margin.setX(0).scale(i / 2));
        this.container.addChild(statNameText);

        let statValueText = new PIXI.Text(playerData.get(value as StatId), {fill: '#fff', fontSize: 14});
        statValueText.anchor.set(0, 0);
        statValueText.position = statValuesPane.position.add(margin.setX(0).scale(i / 2));
        this.container.addChild(statValueText);
      });

    [equipmentSlotPanes, inventorySlotPanes,].flat(2).forEach(pane => {
      let button = new Button('', pane.position, pane.size);
      this.container.addChild(button.container);
    });
  }
}
