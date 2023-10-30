import {State} from './State.js';
import {Vector} from '../util/Vector.js';

export enum MouseButton {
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
  readonly mousePosition: Vector = new Vector();
  mouseScroll: number = 0;

  constructor(mouseTarget: HTMLCanvasElement) {
    this.mouseTarget = mouseTarget;
    document.addEventListener('keydown', e => this.handleKeyPress(e));
    document.addEventListener('keyup', e => this.handleKeyRelease(e));
    mouseTarget.addEventListener('mousedown', e => this.handleMousePress(e));
    mouseTarget.addEventListener('mouseup', e => this.handleMouseRelease(e));
    mouseTarget.addEventListener('mousemove', e => this.handleMouseMove(e));
    mouseTarget.addEventListener('wheel', e => this.handleMouseWheel(e));
    window.addEventListener('blur', () => this.handleBlur());
    document.addEventListener('contextmenu', e => e.preventDefault());
  }

  // map key (e.g. 'z') to state
  getKeyState(key: string) {
    return this.keys[key.toLowerCase()] ||= new State();
  }

  getMouseState(mouseButton: MouseButton) {
    return this.mouseButtons[mouseButton];
  }

  update() {
    [...Object.values(this.keys), ...Object.values(this.mouseButtons)].forEach(state => state.update());
    this.mouseScroll = 0;
  }

  private handleKeyPress(e: KeyboardEvent) {
    if (e.repeat)
      return;
    if (e.key === 'Tab')
      e.preventDefault();
    this.getKeyState(e.key).press();
  }

  private handleKeyRelease(e: KeyboardEvent) {
    this.getKeyState(e.key).release();
  }

  private handleMousePress(e: MouseEvent) {
    this.mouseButtons[e.button as MouseButton].press();
  }

  private handleMouseRelease(e: MouseEvent) {
    this.mouseButtons[e.button as MouseButton].release();
  }

  private handleMouseMove(e: MouseEvent) {
    this.mousePosition.x = (e.x - this.mouseTarget.offsetLeft) / this.mouseTarget.width;
    this.mousePosition.y = (e.y - this.mouseTarget.offsetTop) / this.mouseTarget.height;
  }

  private handleMouseWheel(e: WheelEvent) {
    this.mouseScroll = Math.sign(e.deltaY);
  }

  private handleBlur() {
    Object.values(this.keys)
      .filter(state => state.active)
      .forEach(state => state.release());
  }
}
