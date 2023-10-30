import {Input} from './input/Input.js';
import * as PIXI from 'pixi.js';
import {Vector} from './util/Vector.js';
import {Game} from './Game.js';
import {FlatPeaceMap} from './maps/FlatPeaceMap.js';

const app = new PIXI.Application<HTMLCanvasElement>({
  width: 1000,
  height: 1000
});

let input = new Input(app.view);
let game = new Game(FlatPeaceMap, input, app.stage, new Vector(app.view.width, app.view.height));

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

// todo performance with 400 sprites is bad
