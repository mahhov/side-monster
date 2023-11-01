enum State {
  DOWN, UP, PRESSED, RELEASED,
}

export class InputState {
  private value: State = State.UP;

  get active() {
    return this.value === State.PRESSED || this.value === State.DOWN;
  }

  get pressed() {
    return this.value === State.PRESSED;
  }

  press() {
    this.value = State.PRESSED;
  }

  release() {
    this.value = State.RELEASED;
  }

  update() {
    if (this.value === State.RELEASED)
      this.value = State.UP;
    else if (this.value === State.PRESSED)
      this.value = State.DOWN;
  }
}
