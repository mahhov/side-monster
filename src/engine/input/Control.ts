import {Binding, BlurBinding, KeyBinding, MouseBinding, MultiBinding} from './Binding.js';
import {MouseButton} from './Input.js';

export const controls = {
  moveLeft: new KeyBinding('a', true),
  moveRight: new KeyBinding('d', true),
  jump: new KeyBinding('w', false),
  hover: new KeyBinding('w', true),
  hoverDown: new KeyBinding('s', true),
  hook: new MultiBinding(new KeyBinding(' ', true), new MouseBinding(MouseButton.LEFT, true)),
  pause: new MultiBinding(new KeyBinding('p', false), new KeyBinding('escape', false), new BlurBinding(true)),
  unpause: new MultiBinding(new KeyBinding('p', false), new KeyBinding('escape', false), new BlurBinding(false)),
} satisfies Record<string, Binding>;

// export enum ControlName {
//   MOVE_LEFT,
//   MOVE_RIGHT,
//   JUMP,
//   HOVER,
//   HOVER_DOWN,
//   HOOK,
// }
//
// export class Control extends Entity {
//   controls: Record<ControlName, Binding> = {
//     [ControlName.MOVE_LEFT]: new KeyBinding('a', true),
//     [ControlName.MOVE_RIGHT]: new KeyBinding('d', true),
//     [ControlName.JUMP]: new KeyBinding('w', false),
//     [ControlName.HOVER]: new KeyBinding('w', true),
//     [ControlName.HOVER_DOWN]: new KeyBinding('s', true),
//     [ControlName.HOOK]: new MultiBinding(new KeyBinding(' ', true), new MouseBinding(MouseButton.LEFT, true)),
//   };
//
//   override update(game: Game) {
//     Object.values(this.controls).forEach(binding => binding.get(game.input));
//   }
// }
