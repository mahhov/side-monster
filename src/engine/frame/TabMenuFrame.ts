import {UiCamera} from '../camera/UiCamera.js';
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

  protected constructor(camera: UiCamera, selectedTab: TabMenuFrameTab) {
    super();

    let margin = camera.xy(TabMenuFrame.margin);
    let paneLayout = new PaneLayout(camera.xy(new Vector()), camera.xy(new Vector(1))).inset(margin);
    let [tabsPane, centerPane] = paneLayout.splitVertically(margin, camera.xy(new Vector(.03)).y);
    this.centerPane = centerPane;
    let tabsPanes = tabsPane.divideGrid(margin, new Vector(5, 1), false).flat();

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
