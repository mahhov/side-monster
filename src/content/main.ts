import * as PIXI from 'pixi.js';
import {CharacterFrame} from '../engine/frame/CharacterFrame.js';
import {EncounterFrame} from '../engine/frame/EncounterFrame.js';
import {ExtractFrame} from '../engine/frame/ExtractFrame.js';
import {Frame} from '../engine/frame/Frame.js';
import {GameFrame} from '../engine/frame/GameFrame.js';
import {TabMenuFrame, TabMenuFrameTab} from '../engine/frame/TabMenuFrame.js';
import {Input} from '../engine/input/Input.js';
import {Vector} from '../engine/util/Vector.js';
import {Data} from './data/Data.js';
import {Encounter} from './data/Encounter.js';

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
    let data = new Data();
    try {
      data.read();
    } catch (e) {
    }
    let gameFrame = new GameFrame();
    let extractFrame = new ExtractFrame(input, data.playerData, data.encounterData, gameFrame);
    let characterFrame = new CharacterFrame(input, data.playerData);
    let encounterFrame = new EncounterFrame(input, data.encounterData);

    gameFrame.addListener('pause', () => {
      extractFrame.extractionAllowed = false;
      this.activateFrame(extractFrame);
    });
    gameFrame.addListener('extractionPoint', () => {
      extractFrame.extractionAllowed = true;
      this.activateFrame(extractFrame);
    });
    extractFrame.addListener('continue', () => this.activateFrame(gameFrame));
    extractFrame.addListener('leave', () => {
      data.write();
      this.activateFrame(encounterFrame);
    });

    [characterFrame, encounterFrame].forEach((tabMenuFrame: TabMenuFrame, _, tabMenuFrames) =>
      tabMenuFrame.addListener('tabSwitch', (tab: TabMenuFrameTab) => this.activateFrame(tabMenuFrames[tab])));

    encounterFrame.addListener('encounterStart', (encounter: Encounter) => {
      data.write();
      gameFrame.init(input, data.playerData, encounter);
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
// animations, particles, sounds, backgrounds, parallel scrolling, other effects
// more enemy types and player abilities
// `| undefined`, `readonlyobject`, writable errors
