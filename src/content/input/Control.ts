import {Binding, BlurBinding, KeyBinding, MouseBinding, MultiBinding} from '../../engine/input/Binding.js';
import {MouseButton} from '../../engine/input/Input.js';

export const controls = {
  moveLeft: new KeyBinding('a', true),
  moveRight: new KeyBinding('d', true),
  jump: new KeyBinding('w', false),
  hover: new KeyBinding('w', true),
  hoverDown: new KeyBinding('s', true),
  ability: new MultiBinding(new KeyBinding(' ', true), new MouseBinding(MouseButton.LEFT, true)),
  pause: new MultiBinding(new KeyBinding('p', false), new KeyBinding('escape', false), new BlurBinding(true)),
  unpause: new MultiBinding(new KeyBinding('p', false), new KeyBinding('escape', false), new BlurBinding(false)),
} satisfies Record<string, Binding>;
