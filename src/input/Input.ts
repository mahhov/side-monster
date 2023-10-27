import {State} from './State.js';

export class Input {
  private keys: Record<string, State> = {};

  constructor() {
    document.addEventListener('keydown', e =>
      !e.repeat && this.handleKeyPress(e.key.toLowerCase(), e));
    document.addEventListener('keyup', e =>
      this.handleKeyRelease(e.key.toLowerCase()));
    window.addEventListener('blur', () =>
      this.handleBlur());
  }

  // map key (e.g. 'z') to state
  getKeyState(key: string) {
    return this.keys[key] || (this.keys[key] = new State());
  }

  update() {
    Object.values(this.keys).forEach(state => state.update());
  }

  private handleKeyPress(key: string, e: KeyboardEvent) {
    if (key === 'tab')
      e.preventDefault();

    this.getKeyState(key).press();
  }

  private handleKeyRelease(key: string) {
    this.getKeyState(key).release();
  }

  private handleBlur() {
    Object.values(this.keys)
      .filter(state => state.active)
      .forEach(state => state.release());
  }
}
