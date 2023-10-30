import {Input} from './input/Input.js';
import * as PIXI from 'pixi.js';
import {Vector} from './util/Vector.js';
import {Game} from './Game.js';
import {FlatPeaceMap} from './maps/FlatPeaceMap.js';

const app = new PIXI.Application<HTMLCanvasElement>({
  width: 1000,
  height: 1000
});
document.body.appendChild(app.view);

let input = new Input(app.view);
let game = new Game(FlatPeaceMap, input, app.stage, new Vector(app.view.width, app.view.height));

let sum = 0, count = 0;
app.ticker.add(delta => {
  game.update();
  input.update();

  sum += delta;
  count++;
  // console.log(Math.round(delta * 100), Math.round(sum / count * 100));
});

// todo performance with 400 sprites is bad
