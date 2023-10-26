export enum StateValue {
  DOWN, UP, PRESSED, RELEASED,
}

export class State {
  private value: StateValue;

  constructor(value = StateValue.UP) {
    this.value = value;
  }

  press() {
    this.value = StateValue.PRESSED;
  }

  release() {
    this.value = StateValue.RELEASED;
  }

  update() {
    if (this.value === StateValue.RELEASED)
      this.value = StateValue.UP;
    else if (this.value === StateValue.PRESSED)
      this.value = StateValue.DOWN;
  }

  get active() {
    return this.value === StateValue.PRESSED || this.value === StateValue.DOWN;
  }

  get pressed() {
    return this.value === StateValue.PRESSED;
  }
}
