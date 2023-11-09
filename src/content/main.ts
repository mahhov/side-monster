import * as PIXI from 'pixi.js';
import {UiCamera} from '../engine/camera/UiCamera.js';
import {CharacterFrame} from '../engine/frame/CharacterFrame.js';
import {Frame} from '../engine/frame/Frame.js';
import {GameFrame} from '../engine/frame/GameFrame.js';
import {PauseFrame} from '../engine/frame/PauseFrame.js';
import {Input} from '../engine/input/Input.js';
import {Vector} from '../engine/util/Vector.js';
import {PlayerData} from './data/PlayerData.js';
import {LoadedMap} from './maps/LoadedMap.js';

class Main {
  private readonly app: PIXI.Application<HTMLCanvasElement>;
  private readonly input: Input;
  private readonly gameFrame: GameFrame;
  private readonly pauseFrame: PauseFrame;
  private readonly characterFrame: CharacterFrame;
  private activeFrame!: Frame;

  constructor() {
    this.app = new PIXI.Application<HTMLCanvasElement>({
      width: 1200,
      height: 1200,
      eventMode: 'passive',
    });
    let screenSize = new Vector(this.app.view.width, this.app.view.height);
    document.body.appendChild(this.app.view);

    this.input = new Input(this.app.view);
    let camera = new UiCamera(screenSize);
    let playerData = new PlayerData();
    this.gameFrame = new GameFrame(this.input, playerData, screenSize, LoadedMap);
    this.pauseFrame = new PauseFrame(camera, this.gameFrame);
    this.characterFrame = new CharacterFrame(camera, playerData);

    this.activateFrame(this.characterFrame);
    // this.activateFrame(this.pauseFrame);

    this.gameFrame.addListener('pause', () => this.activateFrame(this.pauseFrame));
    this.pauseFrame.addListener('unpause', () => this.activateFrame(this.gameFrame));

    this.app.ticker.add(delta => {
      this.activeFrame.update(this.input);
      this.input.update();
    });
  }

  private activateFrame(frame: Frame) {
    this.activeFrame = frame;
    frame.onActivate();
    this.app.stage.removeChildren();
    this.app.stage.addChild(frame.container);
  }
}

new Main();

// todo
// experience and upgrades
// spawn in stages
// bosses
// random landmarks in maps
// animations, particles, sounds, parallel scrolling, other effects
