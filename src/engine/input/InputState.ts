enum State {
  DOWN, UP, PRESSED, RELEASED,
}

export class InputState {
  private value: State = State.UP;

  get active(): boolean {
    return this.value === State.PRESSED || this.value === State.DOWN;
  }

  get pressed(): boolean {
    return this.value === State.PRESSED;
  }

  get released(): boolean {
    return this.value === State.RELEASED;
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
