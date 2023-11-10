import {Vector} from '../util/Vector.js';
import {ButtonState} from './Button.js';
import {ImageButton} from './ImageButton.js';

export class SelectableImageButton extends ImageButton {
  private selected_: boolean = false;

  constructor(position: Vector, size: Vector) {
    super(position, size);
  }

  set selected(selected: boolean) {
    this.selected_ = selected;
    this.state = ButtonState.UP;
  }

  protected override set state(state: ButtonState) {
    super.state = this.selected_ ? ButtonState.DOWN : state;
  }
}
