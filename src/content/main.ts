import * as PIXI from 'pixi.js';
import {UiCamera} from '../engine/camera/UiCamera.js';
import {CharacterFrame} from '../engine/frame/CharacterFrame.js';
import {EncounterFrame} from '../engine/frame/EncounterFrame.js';
import {Frame} from '../engine/frame/Frame.js';
import {GameFrame} from '../engine/frame/GameFrame.js';
import {PauseFrame} from '../engine/frame/PauseFrame.js';
import {TabMenuFrame, TabMenuFrameTab} from '../engine/frame/TabMenuFrame.js';
import {Input} from '../engine/input/Input.js';
import {Vector} from '../engine/util/Vector.js';
import {EncounterData} from './data/EncounterData.js';
import {PlayerData} from './data/PlayerData.js';
import {LoadedMap} from './maps/LoadedMap.js';

class Main {
  private readonly app: PIXI.Application<HTMLCanvasElement>;
  private activeFrame!: Frame;

  constructor() {
    this.app = new PIXI.Application<HTMLCanvasElement>({
      width: 1200,
      height: 1200,
      eventMode: 'passive',
    });
    let screenSize = new Vector(this.app.view.width, this.app.view.height);
    document.body.appendChild(this.app.view);

    let input = new Input(this.app.view);
    let camera = new UiCamera(screenSize);
    let playerData = new PlayerData();
    let encounterData = new EncounterData();
    let gameFrame = new GameFrame();
    let pauseFrame = new PauseFrame(camera, gameFrame);
    let characterFrame = new CharacterFrame(camera, playerData);
    let encounterFrame = new EncounterFrame(camera, encounterData);

    gameFrame.addListener('pause', () => this.activateFrame(pauseFrame));
    pauseFrame.addListener('unpause', () => this.activateFrame(gameFrame));
    pauseFrame.addListener('leave', () => this.activateFrame(characterFrame));

    [characterFrame, encounterFrame].forEach((tabMenuFrame: TabMenuFrame, _, tabMenuFrames) =>
      tabMenuFrame.addListener('tabSwitch', (tab: TabMenuFrameTab) => this.activateFrame(tabMenuFrames[tab])));

    characterFrame.addListener('start', () => {
      gameFrame.init(input, playerData, screenSize, LoadedMap);
      this.activateFrame(gameFrame);
    });

    gameFrame.init(input, playerData, screenSize, LoadedMap);
    this.activateFrame(gameFrame);
    // this.activateFrame(encounterFrame);

    this.app.ticker.add(delta => {
      this.activeFrame.update(input);
      input.update();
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
