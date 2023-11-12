import * as PIXI from 'pixi.js';
import {Game} from '../../engine/game/Game.js';
import {Map} from '../../engine/maps/Map.js';
import {rand, round} from '../../engine/util/util.js';
import {Vector} from '../../engine/util/Vector.js';
import {Archer} from '../entities/Archer.js';
import {JumpyVillager} from '../entities/JumpyVillager.js';
import {Spearman} from '../entities/Spearman.js';
import {Villager} from '../entities/Villager.js';
import {ProceduralChunkMap} from './ProceduralChunkMap.js';

export class SurviveMap extends Map {
  private readonly text: PIXI.Text;
  private size?: Vector;

  constructor(game: Game, width: number, height: number) {
    super(false, true);

    ProceduralChunkMap.load(game, width, height).then(size => this.size = size);

    this.text = new PIXI.Text('', {fill: '#fff'});
    this.text.anchor.set(.5);
    this.text.position = game.camera.uiXy(new Vector(.5, .05));
    this.uiContainer!.addChild(this.text);
  }

  private get randPosition() {
    return this.size!.multiply(new Vector(rand(), rand()));
  }

  override update(game: Game) {
    if (this.size && this.timer.value % 300 === 60) {
      let iteration = (this.timer.value - 60) / 300;
      this.addEnemy(game, Villager, 5 + iteration);
      this.addEnemy(game, JumpyVillager, -5 + iteration);
      this.addEnemy(game, Spearman, 1 + 2 * iteration);
      this.addEnemy(game, Archer, -3 + 2 * iteration);
    }

    this.text.text = round(this.timer.value / 60);
    super.update(game);
  }

  private addEnemy(game: Game, EntityClass: typeof Villager, count: number) {
    count = Math.max(Math.floor(count), 0);
    [...Array(count)].forEach(() => game.addEntity(new EntityClass(this.randPosition)));
  }
}
