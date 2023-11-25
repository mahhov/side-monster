import {Entity} from '../../engine/entities/Entity.js';
import {Game} from '../../engine/game/Game.js';
import {rand, randPick} from '../../engine/util/util.js';
import {Vector} from '../../engine/util/Vector.js';
import {Archer} from '../entities/Archer.js';
import {JumpyVillager} from '../entities/JumpyVillager.js';
import {Rifle} from '../entities/Rifle.js';
import {Spawner} from '../entities/Spawner.js';
import {Spearman} from '../entities/Spearman.js';
import {Villager} from '../entities/Villager.js';
import {SpawningMap} from './SpawningMap.js';

export class WavesMap extends SpawningMap {
  private spawners: Entity[] = [];
  private spawned: Entity[] = [];
  private wave: number = 0;

  constructor(game: Game, size: Vector) {
    super(game, size);
    this.addSpawner(game, 5);
  }

  override update(game: Game) {
    this.spawned = this.spawned.filter(spawned => spawned.life!.value);

    if (!this.spawned.length) {
      if (this.wave && !(this.wave % 5))
        game.triggerExtraction();
      this.wave++;
      this.addSpawner(game, 1);
      this.spawners.forEach(spawner => this.addSpawned(game, this.wave + 5, spawner.physique!.position));
      this.text.string = this.wave;
    }

    super.update(game);
  }

  private addSpawner(game: Game, count: number) {
    [...Array(count)].forEach(() => {
      let spawner = new Spawner(this.randPosition);
      this.spawners.push(spawner);
      game.addEntity(spawner);
    });
  }

  private addSpawned(game: Game, count: number, basePosition: Vector) {
    // todo weighted spawn
    [...Array(count)].forEach(() => {
      let EntityClass = randPick([
        Villager,
        JumpyVillager,
        Spearman,
        Archer,
        Rifle,
      ]);
      let spawned = new EntityClass(game, basePosition.add(new Vector(rand(), rand()).scale(.1)));
      this.spawned.push(spawned);
      game.addEntity(spawned);
    });
  }
}
