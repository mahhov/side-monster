import {PlayerData} from '../../content/data/PlayerData.js';
import {statIdEntries} from '../../content/data/StatId.js';
import {StatItem} from '../../content/data/StatItem.js';
import {Input} from '../input/Input.js';
import {ImageButton} from '../ui/ImageButton.js';
import {PaneLayout} from '../ui/PaneLayout.js';
import {SelectableImageButton} from '../ui/SelectableImageButton.js';
import {TextBox} from '../ui/TextBox.js';
import {TextUi} from '../ui/TextUi.js';
import {round} from '../util/util.js';
import {Vector} from '../util/Vector.js';
import {TabMenuFrame, TabMenuFrameTab} from './TabMenuFrame.js';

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

export class CharacterFrame extends TabMenuFrame {
  private readonly playerData: PlayerData; // unowned
  private readonly slots: Slot[];
  private selectedSlot?: Slot;
  private readonly slotHoverTextBox: TextBox;
  private readonly trashButton: ImageButton;
  private readonly organizeButton: ImageButton;

  constructor(input: Input, playerData: PlayerData) {
    super(TabMenuFrameTab.Character);

    this.playerData = playerData;

    let [leftPane, rightPane] = this.centerPane.splitHorizontally(TabMenuFrame.margin, .4);
    let [statNamesPane, statValuesPane] = leftPane.splitHorizontally(TabMenuFrame.margin, .2);
    let [equipmentPane, inventoryPane, extraButtonsPane] = rightPane.splitVertically(TabMenuFrame.margin, .1, .55);
    let slotMargin = TabMenuFrame.margin.scale(.5);
    let equipmentSlotPanes = equipmentPane.divideGrid(slotMargin, new Vector(PlayerData.equippedSlots, 1), true).flat();
    let inventorySlotPanes = inventoryPane.divideGrid(slotMargin, new Vector(PlayerData.equippedSlots, Math.ceil(PlayerData.inventorySlots / PlayerData.equippedSlots)), true).flat();
    let extraButtonsPanes = extraButtonsPane.divideGrid(slotMargin, new Vector(PlayerData.equippedSlots, 1), true).flat();

    statIdEntries.forEach(([name, statId], i) => {
      let statNameText = new TextUi(name,
        statNamesPane.position.add(TabMenuFrame.margin.setX(0).scale(i / 2)), new Vector(), {fill: '#fff', fontSize: 14});
      this.container.addChild(statNameText.container);

      let statSet = playerData.statSet;
      let statValueText = new TextUi(round(statSet.get(statId), 3),
        statValuesPane.position.add(TabMenuFrame.margin.setX(0).scale(i / 2)), new Vector(), {fill: '#fff', fontSize: 14});
      this.container.addChild(statValueText.container);
    });

    this.slots = ([[equipmentSlotPanes, playerData.equippedItems], [inventorySlotPanes, playerData.inventoryItems]] as [PaneLayout[], (StatItem | undefined)[]][])
      .flatMap(([panes, items], i) => panes
        .filter((_, j) => j < items.length)
        .map((pane, j) => {
          let slot = new Slot(pane, i, j);
          this.container.addChild(slot.button.container);
          slot.button.addListener('hover', () => {
            if (slot.getItem(playerData))
              this.hoverSlot(input.mousePosition, slot.getItem(playerData)!);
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
  }

  private hoverSlot(position: Vector, item: StatItem) {
    this.slotHoverTextBox.lines = item.lines;
    this.slotHoverTextBox.position = position.add(new Vector(.008, 0));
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
    super.onActivate();
    this.maybeUnselectSlot();
  }
}
