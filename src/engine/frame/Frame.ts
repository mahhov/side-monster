import {Input} from '../input/Input.js';
import {Button} from '../ui/Button.js';
import {TextBox} from '../ui/TextBox.js';
import {Ui} from '../ui/Ui.js';
import {Vector} from '../util/Vector.js';

export abstract class Frame extends Ui {
  static createHoverTextBox(input: Input, buttons: Button[], getLines: (i: number) => DeepReadonlyArray<string> | undefined) {
    let textBox = new TextBox();
    textBox.container.visible = false;

    buttons.forEach((button, i) => {
      button.addListener('hover', () => {
        let lines = getLines(i);
        if (lines) {
          textBox.lines = lines;
          textBox.position = input.mousePosition.add(new Vector(.008, 0));
          textBox.container.visible = true;
        }
      });
      button.addListener('hoverEnd', () =>
        textBox.container.visible = false);
    });

    return textBox;
  }

  onActivate() {
    /* override */
  }
}
