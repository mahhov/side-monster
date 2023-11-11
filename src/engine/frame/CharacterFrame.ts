import * as PIXI from 'pixi.js';
import {PlayerData} from '../../content/data/PlayerData.js';
import {StatId, statIdEntries} from '../../content/data/Stat.js';
import {StatItem} from '../../content/data/StatItem.js';
import {UiCamera} from '../camera/UiCamera.js';
import {Button, ButtonState} from '../ui/Button.js';
import {PaneLayout} from '../ui/PaneLayout.js';
import {SelectableImageButton} from '../ui/SelectableImageButton.js';
import {TextBox} from '../ui/TextBox.js';
import {round} from '../util/util.js';
import {Vector} from '../util/Vector.js';
import {Frame} from './Frame.js';

export class CharacterFrame extends Frame {
  private readonly startButton: Button;

  constructor(camera: UiCamera, playerData: PlayerData) {
    super();

    let margin = camera.xy(new Vector(.03));
    let paneLayout = new PaneLayout(camera.xy(new Vector()), camera.xy(new Vector(1))).inset(margin);
    let [titlePane, bottomPane] = paneLayout.splitVertically(margin, camera.xy(new Vector(.03)).y);
    let [leftPane, rightPane] = bottomPane.splitHorizontally(margin, camera.xy(new Vector(.4)).x);
    let [statNamesPane, statValuesPane] = leftPane.splitHorizontally(margin, camera.xy(new Vector(.2)).x);
    let [equipmentPane, inventoryPane, buttonPane] = rightPane.splitVertically(margin, camera.xy(new Vector(.1)).y, camera.xy(new Vector(.62)).y);
    let slotMargin = margin.scale(.5);
    let equipmentSlotPanes = equipmentPane.divideGrid(slotMargin, new Vector(PlayerData.equippedSlots, 1), true).flat();
    let inventorySlotPanes = inventoryPane.divideGrid(slotMargin, new Vector(PlayerData.equippedSlots, Math.ceil(PlayerData.inventorySlots / PlayerData.equippedSlots)), true).flat();

    // [equipmentPane, inventoryPane, buttonPane].forEach(pane => this.container.addChild(new Rect(pane.position, pane.size, '#fff', '#000').container))

    let text = new PIXI.Text('Character', {fill: '#fff'});
    text.anchor.set(0, 0);
    text.position = titlePane.position;
    this.container.addChild(text);

    statIdEntries.forEach(([name, statId], i) => {
      let statNameText = new PIXI.Text(name, {fill: '#fff', fontSize: 14});
      statNameText.anchor.set(0, 0);
      statNameText.position = statNamesPane.position.add(margin.setX(0).scale(i / 2));
      this.container.addChild(statNameText);

      let statValueText = new PIXI.Text(round(playerData.get(statId), 3), {fill: '#fff', fontSize: 14});
      statValueText.anchor.set(0, 0);
      statValueText.position = statValuesPane.position.add(margin.setX(0).scale(i / 2));
      this.container.addChild(statValueText);
    });

    let buttonSize = camera.xy(new Vector(.14, .03));
    this.startButton = new Button('Ready', buttonPane.position.add(buttonPane.size).subtract(buttonSize), buttonSize);
    this.startButton.addListener('click', () => this.emit('start'));
    this.container.addChild(this.startButton.container);

    let selected: { i: number, j: number, button: SelectableImageButton } | undefined = undefined;
    let buttons = ([[equipmentSlotPanes, playerData.equippedItems], [inventorySlotPanes, playerData.inventoryItems]] as [PaneLayout[], (StatItem | undefined)[]][])
      .map(([panes, items], i, a) =>
        panes.map((pane, j) => {
          let button = new SelectableImageButton(pane.position, pane.size);
          button.texturePath = items[j] ? '../../resources/images/item.png' : '';
          this.container.addChild(button.container);
          button.addListener('hover', position => {
            if (!items[j])
              return;
            slotHoverTextBox.lines = [items[j]!.name, ...items[j]!.stats.map(stat => `${StatId[stat.id]}: ${stat.value}`)];
            slotHoverTextBox.position = position.add(new Vector(8, 0));
            slotHoverTextBox.container.visible = true;
          });
          button.addListener('hoverEnd', () =>
            slotHoverTextBox.container.visible = false);
          button.addListener('click', (secondary: boolean) => {
            if (button === selected?.button) {
              // unselect
              button.selected = false;
              selected = undefined;
            } else if (!secondary && !selected && items[j]) {
              // select
              button.selected = true;
              selected = {i, j, button};
            } else if (!secondary && selected) {
              // swap
              [items[j], a[selected.i][1][selected.j]] = [items[j], a[selected.i][1][selected.j]].reverse();
              button.texturePath = items[j] ? '../../resources/images/item.png' : '';
              buttons[selected.i][selected.j].texturePath = a[selected.i][1][selected.j] ? '../../resources/images/item.png' : '';
              selected.button.selected = false;
              selected = undefined;
              slotHoverTextBox.container.visible = false;
            } else if (secondary && selected && items[j]) {
              // merge
              items[j]!.merge(a[selected.i][1][selected.j]!);
              a[selected.i][1][selected.j] = undefined;
              selected.button.texturePath = '';
              selected.button.selected = false;
              selected = undefined;
              slotHoverTextBox.container.visible = false;
            }
          });
          return button;
        }));

    let slotHoverTextBox = new TextBox();
    slotHoverTextBox.container.visible = false;
    this.container.addChild(slotHoverTextBox.container);
  }

  override onActivate() {
    this.startButton.state = ButtonState.UP;
  }
}
