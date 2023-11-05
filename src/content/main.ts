import * as PIXI from 'pixi.js';
import {Frame} from '../engine/frame/Frame.js';
import {GameFrame} from '../engine/frame/GameFrame.js';
import {PauseFrame} from '../engine/frame/PauseFrame.js';
import {Input} from '../engine/input/Input.js';
import {Vector} from '../engine/util/Vector.js';
import {LoadedMap} from './maps/LoadedMap.js';

class Main {
  private readonly app: PIXI.Application<HTMLCanvasElement>;
  private readonly input: Input;
  private readonly gameFrame: GameFrame;
  private readonly pauseFrame: PauseFrame;
  private activeFrame: Frame;

  constructor() {
    this.app = new PIXI.Application<HTMLCanvasElement>({
      width: 1200,
      height: 1200
    });
    let screenSize = new Vector(this.app.view.width, this.app.view.height);
    document.body.appendChild(this.app.view);

    this.input = new Input(this.app.view);
    this.gameFrame = new GameFrame(this.input, this.app.stage, screenSize, LoadedMap);
    this.pauseFrame = new PauseFrame(this.input, this.app.stage, screenSize);
    this.activeFrame = this.gameFrame;

    this.gameFrame.addListener('pause', () => this.activeFrame = this.pauseFrame);
    this.pauseFrame.addListener('pause', () => this.activeFrame = this.gameFrame);

    this.app.ticker.add(delta => {
      this.activeFrame.update();
      this.input.update();
    });
  }
}

new Main();

// todo
// experience and upgrades
// spawn in stages
// bosses
// random landmarks in maps
// animations, particles, sounds, parallel scrolling, other effects
