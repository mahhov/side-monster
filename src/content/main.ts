import * as PIXI from 'pixi.js';
import {CharacterFrame} from '../engine/frame/CharacterFrame.js';
import {EncounterFrame} from '../engine/frame/EncounterFrame.js';
import {ExtractFrame} from '../engine/frame/ExtractFrame.js';
import {Frame} from '../engine/frame/Frame.js';
import {GameFrame} from '../engine/frame/GameFrame.js';
import {PauseFrame} from '../engine/frame/PauseFrame.js';
import {TabMenuFrame, TabMenuFrameTab} from '../engine/frame/TabMenuFrame.js';
import {Input} from '../engine/input/Input.js';
import {Vector} from '../engine/util/Vector.js';
import {Encounter} from './data/Encounter.js';
import {EncounterData} from './data/EncounterData.js';
import {PlayerData} from './data/PlayerData.js';

class Main {
  private readonly app: PIXI.Application<HTMLCanvasElement>;
  private activeFrame!: Frame;

  constructor() {
    this.app = new PIXI.Application<HTMLCanvasElement>({
      width: 1200,
      height: 1200,
      eventMode: 'passive',
    });
    document.body.appendChild(this.app.view);
    this.app.stage.scale = new Vector(1200);

    let input = new Input(this.app.view);
    let playerData = new PlayerData();
    let encounterData = new EncounterData();
    let gameFrame = new GameFrame();
    let pauseFrame = new PauseFrame(gameFrame);
    let extractFrame = new ExtractFrame(input, playerData, gameFrame);
    let characterFrame = new CharacterFrame(input, playerData);
    let encounterFrame = new EncounterFrame(input, encounterData);

    gameFrame.addListener('pause', () => this.activateFrame(pauseFrame));
    pauseFrame.addListener('unpause', () => this.activateFrame(gameFrame));
    pauseFrame.addListener('leave', () => this.activateFrame(encounterFrame));

    gameFrame.addListener('extractionPoint', () => this.activateFrame(extractFrame));
    extractFrame.addListener('continue', () => this.activateFrame(gameFrame));
    extractFrame.addListener('extract', () => this.activateFrame(encounterFrame));

    [characterFrame, encounterFrame].forEach((tabMenuFrame: TabMenuFrame, _, tabMenuFrames) =>
      tabMenuFrame.addListener('tabSwitch', (tab: TabMenuFrameTab) => this.activateFrame(tabMenuFrames[tab])));

    encounterFrame.addListener('encounterStart', (encounter: Encounter) => {
      gameFrame.init(input, playerData, encounter);
      this.activateFrame(gameFrame);
    });

    this.activateFrame(encounterFrame);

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

// grow map modifiers at each extract stage
// require keys to start encounters
