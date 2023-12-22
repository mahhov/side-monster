import {Entity} from '../../engine/entities/Entity.js';
import {Game} from '../../engine/game/Game.js';
import {Tick} from '../../engine/util/Tick.js';
import {rand} from '../../engine/util/util.js';
import {Vector} from '../../engine/util/Vector.js';
import {Spawner} from '../entities/Spawner.js';
import {SpawnTableGenerator} from '../generators/SpawnTableGenerator.js';
import {SpawningMap} from './SpawningMap.js';
import {SpawnTable} from './SpawnTable.js';

export class WavesMap extends SpawningMap {
  private readonly spawnTable: SpawnTable = SpawnTableGenerator.generate();
  private spawners: Entity[] = [];
  private spawned: Entity[] = [];
  private wave: number = 0;
  private waveTimer = Tick.countdown(20 * 60);

  constructor(game: Game, size: Vector) {
    super(game, size);
    this.addSpawner(game, 5);
  }

  override update(game: Game) {
    this.spawned = this.spawned.filter(spawned => spawned.life!.value);
    this.waveTimer.update();
    let isExtractionWave = this.wave && !(this.wave % 5);
    if (!this.spawned.length && isExtractionWave)
      game.triggerExtraction();
    if (!this.spawned.length || !isExtractionWave && !this.waveTimer.value)
      this.nextWave(game);
    super.update(game);
  }

  private nextWave(game: Game) {
    this.wave++;
    this.waveTimer.update(Infinity);
    this.addSpawner(game, 1);
    this.spawners.forEach(spawner => this.addSpawned(game, (this.wave + 5) * (game.encounter.tier + 1), spawner.physique!.position));
    this.text.string = this.wave;
  }

  private addSpawner(game: Game, count: number) {
    [...Array(count)].forEach(() => {
      let spawner = new Spawner(this.randPosition);
      this.spawners.push(spawner);
      game.addEntity(spawner);
    });
  }

  private addSpawned(game: Game, count: number, basePosition: Vector) {
    [...Array(count)].forEach(() => {
      let spawnType = this.spawnTable.pick();
      let spawned = new spawnType(game, basePosition.add(new Vector(rand(-.5, .5), rand(-.5, .5))));
      this.spawned.push(spawned);
      game.addEntity(spawned);
    });
  }
}
