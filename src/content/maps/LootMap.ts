import {DelayRepeat} from '../../engine/game/Brain.js';
import {Game} from '../../engine/game/Game.js';
import {Map} from '../../engine/maps/Map.js';
import {Vector} from '../../engine/util/Vector.js';
import {ItemDrop} from '../entities/ItemDrop.js';
import {Player} from '../entities/Player.js';
import {StatItemGenerator} from '../generators/StatItemGenerator.js';
import {ProceduralChunkMap} from './ProceduralChunkMap.js';

export class LootMap extends Map {
  constructor(game: Game, size: Vector, multiplier: number) {
    super(ProceduralChunkMap.getScaledSize(size), false);
    ProceduralChunkMap.loadWalls(game, size);
    game.addPlayer(new Player(ProceduralChunkMap.getScaledSize(size.scale(.5)), game));

    let itemDrops = [];
    let margin = new Vector(.07);
    for (let x = 0; x < 2; x++)
      for (let y = 1; y < 2; y++) {
        let corner = new Vector(x, y).multiply(new Vector(1).subtract(margin.scale(multiplier + 1)));
        for (let xx = 0; xx < multiplier; xx++)
          for (let yy = 0; yy < multiplier; yy++) {
            let offset = margin.add(margin.multiply(new Vector(xx, yy)));
            let itemDrop = new ItemDrop(ProceduralChunkMap.getScaledSize(corner.add(offset)), StatItemGenerator.generate(game.encounter.lootMods, 2));
            game.addEntity(itemDrop);
            itemDrops.push(itemDrop);
          }
      }

    game.brain2.rule
      .entitiesRemoved(itemDrops)
      .delay(100, DelayRepeat.EVERY_N)
      .then(() => game.triggerExtraction());
  }
}
