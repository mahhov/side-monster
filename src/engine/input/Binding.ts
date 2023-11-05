import {Input, MouseButton} from './Input.js';
import {InputState} from './InputState.js';

export abstract class Binding {
  abstract get(input: Input): boolean
}

abstract class SingleBinding extends Binding {
  protected readonly hold: boolean; // if true, PRESSED state also counts, else only DOWN counts

  protected constructor(hold: boolean) {
    super();
    this.hold = hold;
  }

  override get(input: Input): boolean {
    return this.hold ? this.getState(input).active : this.getState(input).pressed;
  }

  abstract getState(input: Input): InputState
}

export class KeyBinding extends SingleBinding {
  private readonly key: string;

  constructor(key: string, hold: boolean) {
    super(hold);
    this.key = key;
  }

  override getState(input: Input): InputState {
    return input.getKeyState(this.key);
  }
}

export class MouseBinding extends SingleBinding {
  private readonly mouseButton: MouseButton;

  constructor(mouseButton: MouseButton, hold: boolean) {
    super(hold);
    this.mouseButton = mouseButton;
  }

  override getState(input: Input): InputState {
    return input.getMouseState(this.mouseButton);
  }
}

export class BlurBinding extends Binding {
  private readonly onBlur: boolean;

  constructor(onBlur: boolean) {
    super();
    this.onBlur = onBlur;
  }

  override get(input: Input): boolean {
    return this.onBlur ? input.blurState.pressed : input.blurState.released;
  }
}

export class MultiBinding extends Binding {
  private readonly bindings: Binding[];

  constructor(...bindings: Binding[]) {
    super();
    this.bindings = bindings;
  }

  override get(input: Input) {
    return this.bindings.some(binding => binding.get(input));
  }
}
