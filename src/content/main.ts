import * as PIXI from 'pixi.js';
import {Game} from '../engine/Game.js';
import {Input} from '../engine/input/Input.js';
import {Vector} from '../engine/util/Vector.js';
import {FlatPeaceMap} from './maps/FlatPeaceMap.js';

const app = new PIXI.Application<HTMLCanvasElement>({
  width: 1200,
  height: 1200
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
  let frames = 0;
  let start = performance.now();
  document.body.appendChild(app.view);
  app.ticker.add(delta => {
    frames++;
    if (performance.now() - start > 1000) {
      // console.log('FPS', frames);
      frames = 0;
      start = performance.now();
    }
    game.update();
    input.update();
  });
};

run();
// measure();
