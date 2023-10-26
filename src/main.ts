import {Game} from './Game.js';
import {Input} from './input/Input.js';
import * as PIXI from 'pixi.js';
import {Camera} from './graphics/Camera.js';
import {Vector} from './util/Vector.js';

const app = new PIXI.Application<HTMLCanvasElement>({width: 600, height: 600});
document.body.appendChild(app.view);

let input = new Input();
let camera = new Camera(new Vector(), new Vector(1, 1), new Vector(app.view.width, app.view.height));
let game = Game.CreateWalkGame(input, app.stage);

app.ticker.add(delta => {
  game.update(camera);
  input.update();
});
