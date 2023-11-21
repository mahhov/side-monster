import {Entity} from '../../engine/entities/Entity.js';
import {Game} from '../../engine/game/Game.js';
import {rand, randInt} from '../../engine/util/util.js';
import {Vector} from '../../engine/util/Vector.js';
import {Archer} from '../entities/Archer.js';
import {JumpyVillager} from '../entities/JumpyVillager.js';
import {Spawner} from '../entities/Spawner.js';
import {Spearman} from '../entities/Spearman.js';
import {Villager} from '../entities/Villager.js';
import {SpawningMap} from './SpawningMap.js';

export class WavesMap extends SpawningMap {
  private spawners: Entity[] = [];
  private spawned: Entity[] = [];
  private wave: number = 0;

  override update(game: Game) {
    this.spawned = this.spawned.filter(spawned => spawned.life!.value);

    if (!this.spawned.length) {
      this.wave++;

      let spawner = new Spawner(this.randPosition);
      this.spawners.push(spawner);
      game.addEntity(spawner);

      let spawned = this.spawners.flatMap(spawner =>
        this.addSpawned(game, this.wave, spawner.physique!.position));
      this.spawned = this.spawned.concat(spawned);

      this.text.string = this.wave;
    }

    super.update(game);
  }

  private addSpawned(game: Game, count: number, basePosition: Vector) {
    count = Math.max(Math.floor(count), 0);
    let entities = [...Array(count)].map(() => {
      let EntityClass = [
        Villager,
        JumpyVillager,
        Spearman,
        Archer,
      ][randInt(4)];
      return new EntityClass(basePosition.add(new Vector(rand(), rand()).scale(.1)));
    });
    entities.forEach(entity => game.addEntity(entity));
    return entities;
  }
}
