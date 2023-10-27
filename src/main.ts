import {Input} from './input/Input.js';
import * as PIXI from 'pixi.js';
import {Vector} from './util/Vector.js';
import {Game} from './Game.js';
import {FlatPeaceMap} from './maps/FlatPeaceMap.js';

const app = new PIXI.Application<HTMLCanvasElement>({width: 600, height: 600});
document.body.appendChild(app.view);

let input = new Input();
let game = new Game();
game.reset(FlatPeaceMap, input, app.stage, new Vector(app.view.width, app.view.height));

app.ticker.add(delta => {
  game.update();
  input.update();
});
