import {Input} from '../engine/input/Input.js';
import * as PIXI from 'pixi.js';
import {Vector} from '../engine/util/Vector.js';
import {Game} from '../engine/Game.js';
import {FlatPeaceMap} from './maps/FlatPeaceMap.js';

const app = new PIXI.Application<HTMLCanvasElement>({
  width: 1400,
  height: 1400
});

let input = new Input(app.view);
let game = new Game(input, app.stage, new Vector(app.view.width, app.view.height), FlatPeaceMap);

let measure = () => {
  let sum = 0, count = 0;
  setInterval(() => {
    let start = performance.now();
    game.update();
    input.update();
    let passed = performance.now() - start;
    sum += passed;
    count++;
    console.log(Math.round(passed), Math.round(sum / count));
  }, 0);
};

let run = () => {
  app.ticker.add(delta => {
    document.body.appendChild(app.view);
    game.update();
    input.update();
  });
};

run();
// measure();

// todo
// extract common logic for villager and spearman into logic modules
// blue blood on player death
// heal on kill
// spearman only approach if at least x delta away
// villagers and spearman communicate
// eat to heal which takes time
// grappling hook
// particles for jetpack
// smash attack
// more enemy types
// brian to use last "seen" position
