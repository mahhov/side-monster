import {Button, ButtonState} from '../ui/Button.js';
import {PaneLayout} from '../ui/PaneLayout.js';
import {enumEntries} from '../util/util.js';
import {Vector} from '../util/Vector.js';
import {Frame} from './Frame.js';

export enum TabMenuFrameTab {
  Character,
  Encounter,
}

const tabMenuFrameTabEntries = enumEntries<TabMenuFrameTab>(TabMenuFrameTab);

export abstract class TabMenuFrame extends Frame {
  protected static margin = new Vector(.03);
  protected centerPane: PaneLayout;
  private tabButtons: Button[];

  protected constructor(selectedTab: TabMenuFrameTab) {
    super();

    let paneLayout = new PaneLayout(new Vector(), new Vector(1)).inset(TabMenuFrame.margin);
    let [tabsPane, centerPane] = paneLayout.splitVertically(TabMenuFrame.margin, .03);
    this.centerPane = centerPane;
    let tabsPanes = tabsPane.divideGrid(TabMenuFrame.margin, new Vector(5, 1), false).flat();

    this.tabButtons = tabsPanes
      .filter((_, i) => i < tabMenuFrameTabEntries.length)
      .map((pane, i) => {
        let button = new Button(tabMenuFrameTabEntries[i][0], pane.position, pane.size);
        button.enabled = i !== selectedTab;
        this.container.addChild(button.container);
        button.addListener('click', () => this.emit('tabSwitch', tabMenuFrameTabEntries[i][1]));
        return button;
      });
  }

  override onActivate() {
    this.tabButtons.forEach(button => button.state = ButtonState.UP);
  }
}
