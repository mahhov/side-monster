import {State} from './State.js';
import {Vector} from '../util/Vector.js';

enum MouseButton {
  LEFT,
  MIDDLE,
  RIGHT,
}

export class Input {
  private readonly mouseTarget: HTMLCanvasElement;
  private readonly keys: Record<string, State> = {};
  private readonly mouseButtons: Record<MouseButton, State> = {
    [MouseButton.LEFT]: new State(),
    [MouseButton.MIDDLE]: new State(),
    [MouseButton.RIGHT]: new State(),
  };
  private readonly mousePosition: Vector = new Vector();

  constructor(mouseTarget: HTMLCanvasElement) {
    this.mouseTarget = mouseTarget;
    document.addEventListener('keydown', e => !e.repeat && this.handleKeyPress(e.key.toLowerCase(), e));
    document.addEventListener('keyup', e => this.handleKeyRelease(e.key.toLowerCase()));
    mouseTarget.addEventListener('mousedown', e => this.handleMousePress(e.button));
    mouseTarget.addEventListener('mouseup', e => this.handleMouseRelease(e.button));
    mouseTarget.addEventListener('mousemove', e => this.handleMouseMove(e.x, e.y));
    window.addEventListener('blur', () => this.handleBlur());
    document.addEventListener('contextmenu', e => e.preventDefault());
  }

  // map key (e.g. 'z') to state
  getKeyState(key: string) {
    return this.keys[key] ||= new State();
  }

  update() {
    [...Object.values(this.keys), ...Object.values(this.mouseButtons)].forEach(state => state.update());
  }

  private handleKeyPress(key: string, e: KeyboardEvent) {
    if (key === 'tab')
      e.preventDefault();

    this.getKeyState(key).press();
  }

  private handleKeyRelease(key: string) {
    this.getKeyState(key).release();
  }

  private handleMousePress(button: MouseButton) {
    this.mouseButtons[button].press();
  }

  private handleMouseRelease(button: MouseButton) {
    this.mouseButtons[button].release();
  }

  private handleMouseMove(x: number, y: number) {
    this.mousePosition.x = (x - this.mouseTarget.offsetLeft) / this.mouseTarget.width;
    this.mousePosition.y = (y - this.mouseTarget.offsetTop) / this.mouseTarget.height;
  }

  private handleBlur() {
    Object.values(this.keys)
      .filter(state => state.active)
      .forEach(state => state.release());
  }
}
