import {Entity} from '../../engine/entities/Entity.js';
import {Brain} from '../../engine/game/Brain.js';
import {Game} from '../../engine/game/Game.js';
import {PhysicsLayer} from '../../engine/physics/IntersectionMetadata.js';
import {Physique} from '../../engine/physics/Physique.js';
import {Bar} from '../../engine/ui/Bar.js';
import {Vector} from '../../engine/util/Vector.js';

export class Boss1 extends Entity {
  private readonly bossLifeBar: Bar;

  constructor(game: Game, position: Vector) {
    super(true, false, true, new Physique(PhysicsLayer.HOSTILE_UNIT, position, new Vector(1)), 1000, Boss1.initBrain());
    this.addSpriteAndAdjustSize('../../resources/images/boss1.png');

    let barSize = new Vector(.6, .02);
    this.bossLifeBar = new Bar(game.camera.uiXy(new Vector(.5, .05).subtract(barSize.multiply(new Vector(.5, 0)))), game.camera.uiXy(barSize), '#c00', '#300', '#c00');
    this.uiContainer!.addChild(this.bossLifeBar.container);
  }

  static initBrain() {
    let brain = new Brain();
    brain
      .then(brain.gravity())
      .then(brain.friction());
    return brain;
  }

  override update(game: Game) {
    this.bossLifeBar.fill = this.life!.value / this.life!.max;
    super.update(game);
  }
}
