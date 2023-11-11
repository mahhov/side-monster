import * as PIXI from 'pixi.js';
import {PlayerData} from '../../content/data/PlayerData.js';
import {StatId, statIdEntries} from '../../content/data/Stat.js';
import {StatItem} from '../../content/data/StatItem.js';
import {UiCamera} from '../camera/UiCamera.js';
import {Button, ButtonState} from '../ui/Button.js';
import {ImageButton} from '../ui/ImageButton.js';
import {PaneLayout} from '../ui/PaneLayout.js';
import {SelectableImageButton} from '../ui/SelectableImageButton.js';
import {TextBox} from '../ui/TextBox.js';
import {round} from '../util/util.js';
import {Vector} from '../util/Vector.js';
import {Frame} from './Frame.js';

class Slot {
  readonly itemsIndex: number;
  readonly itemIndex: number;
  readonly button: SelectableImageButton;

  constructor(pane: PaneLayout, itemsIndex: number, itemIndex: number) {
    this.itemsIndex = itemsIndex;
    this.itemIndex = itemIndex;
    this.button = new SelectableImageButton(pane.position, pane.size);
  }

  update(playerData: PlayerData, hasSelected: boolean) {
    this.button.texturePath = this.getItem(playerData) ? '../../resources/images/item.png' : '';
    this.button.enabled = hasSelected || !!this.getItem(playerData);
  }

  getItem(playerData: PlayerData): StatItem | undefined {
    return [playerData.equippedItems, playerData.inventoryItems][this.itemsIndex][this.itemIndex];
  }

  setItem(playerData: PlayerData, item?: StatItem) {
    [playerData.equippedItems, playerData.inventoryItems][this.itemsIndex][this.itemIndex] = item;
  }
}

export class CharacterFrame extends Frame {
  private readonly playerData: PlayerData; // unowned
  private readonly slots: Slot[];
  private selectedSlot?: Slot;
  private readonly slotHoverTextBox: TextBox;
  private readonly trashButton: ImageButton;
  private readonly organizeButton: ImageButton;
  private readonly startButton: Button;

  constructor(camera: UiCamera, playerData: PlayerData) {
    super();

    this.playerData = playerData;

    let margin = camera.xy(new Vector(.03));
    let paneLayout = new PaneLayout(camera.xy(new Vector()), camera.xy(new Vector(1))).inset(margin);
    let [titlePane, bottomPane] = paneLayout.splitVertically(margin, camera.xy(new Vector(.03)).y);
    let [leftPane, rightPane] = bottomPane.splitHorizontally(margin, camera.xy(new Vector(.4)).x);
    let [statNamesPane, statValuesPane] = leftPane.splitHorizontally(margin, camera.xy(new Vector(.2)).x);
    let [equipmentPane, inventoryPane, extraButtonsPane, buttonPane] = rightPane.splitVertically(margin, camera.xy(new Vector(.1)).y, camera.xy(new Vector(.55)).y, camera.xy(new Vector(.1)).y);
    let slotMargin = margin.scale(.5);
    let equipmentSlotPanes = equipmentPane.divideGrid(slotMargin, new Vector(PlayerData.equippedSlots, 1), true).flat();
    let inventorySlotPanes = inventoryPane.divideGrid(slotMargin, new Vector(PlayerData.equippedSlots, Math.ceil(PlayerData.inventorySlots / PlayerData.equippedSlots)), true).flat();
    let extraButtonsPanes = extraButtonsPane.divideGrid(slotMargin, new Vector(PlayerData.equippedSlots, 1), true).flat();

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

    this.slots = ([[equipmentSlotPanes, playerData.equippedItems], [inventorySlotPanes, playerData.inventoryItems]] as [PaneLayout[], (StatItem | undefined)[]][])
      .flatMap(([panes, items], i, a) => panes
        .filter((_, j) => j < items.length)
        .map((pane, j) => {
          let slot = new Slot(pane, i, j);
          this.container.addChild(slot.button.container);
          slot.button.addListener('hover', position => {
            if (slot.getItem(playerData))
              this.hoverSlot(position, slot.getItem(playerData)!);
          });
          slot.button.addListener('hoverEnd', () =>
            this.unHoverSlot());
          slot.button.addListener('click', (secondary: boolean) => {
            if (slot === this.selectedSlot)
              this.unselectSlot();
            else if (!secondary && !this.selectedSlot)
              this.selectSlot(slot);
            else if (!secondary && this.selectedSlot) {
              // swap
              let swapItem = slot.getItem(playerData);
              slot.setItem(playerData, this.selectedSlot.getItem(playerData));
              this.selectedSlot.setItem(playerData, swapItem);
              this.unselectSlot();
              this.unHoverSlot();
            } else if (secondary && this.selectedSlot && slot.getItem(playerData)) {
              // merge
              slot.getItem(playerData)!.merge(this.selectedSlot.getItem(playerData)!);
              this.selectedSlot.setItem(playerData, undefined);
              this.unselectSlot();
              this.unHoverSlot();
            }
          });
          return slot;
        }));

    this.trashButton = new ImageButton(extraButtonsPanes[0].position, extraButtonsPanes[0].size);
    this.trashButton.texturePath = '../../resources/images/delete.png';
    this.container.addChild(this.trashButton.container);
    this.trashButton.addListener('click', () => {
      this.selectedSlot?.setItem(playerData, undefined);
      this.unselectSlot();
    });

    this.organizeButton = new ImageButton(extraButtonsPanes[1].position, extraButtonsPanes[1].size);
    this.organizeButton.texturePath = '../../resources/images/defrag.png';
    this.container.addChild(this.organizeButton.container);
    this.organizeButton.addListener('click', () => {
      this.playerData.inventoryItems.sort(() => 0);
      this.maybeUnselectSlot();
    });

    this.slotHoverTextBox = new TextBox();
    this.slotHoverTextBox.container.visible = false;
    this.container.addChild(this.slotHoverTextBox.container);

    let buttonSize = camera.xy(new Vector(.14, .03));
    this.startButton = new Button('Ready', buttonPane.position.add(buttonPane.size).subtract(buttonSize), buttonSize);
    this.startButton.addListener('click', () => this.emit('start'));
    this.container.addChild(this.startButton.container);
  }

  private hoverSlot(position: Vector, item: StatItem) {
    this.slotHoverTextBox.lines = [item.name, ...item.stats.map(stat => `${StatId[stat.id]}: ${stat.value}`)];
    this.slotHoverTextBox.position = position.add(new Vector(8, 0));
    this.slotHoverTextBox.container.visible = true;
  }

  private unHoverSlot() {
    this.slotHoverTextBox.container.visible = false;
  }

  private selectSlot(slot: Slot) {
    this.selectedSlot = slot;
    this.selectedSlot.button.selected = true;
    this.updateButtons();
  }

  private maybeUnselectSlot() {
    if (this.selectedSlot)
      this.unselectSlot();
    else
      this.updateButtons();
  }

  private unselectSlot() {
    this.selectedSlot!.button.selected = false;
    this.selectedSlot = undefined;
    this.updateButtons();
  }

  private updateButtons() {
    this.slots.forEach(slot => slot.update(this.playerData, !!this.selectedSlot));
    this.trashButton.enabled = !!this.selectedSlot;
  }

  override onActivate() {
    this.maybeUnselectSlot();
    this.startButton.state = ButtonState.UP;
  }
}
