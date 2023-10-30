import {Entity} from '../../engine/entities/Entity.js';
import {Vector} from '../../engine/util/Vector.js';
import {Physique} from '../../engine/physics/Physique.js';
import {Game} from '../../engine/Game.js';
import {PhysicsLayer} from '../../engine/physics/IntersectionMetadata.js';
import {Tick} from '../../engine/util/Tick.js';

export class Villager extends Entity {
  private fear: Tick;

  constructor(position: Vector) {
    super(true, new Physique(PhysicsLayer.HOSTILE_UNIT, position, new Vector(.1, .1)), 1);
    this.addSpriteAndAdjustSize('../../resources/villager.png');
    this.fear = new Tick(0, 100, -1, 0);
  }

  update(game: Game) {
    this.fear.update();

    let playerDelta = game.brain.playerDelta(game, this);

    if (playerDelta.magnitudeSqr < .2)
      this.fear.update(Infinity);

    if (this.physique!.grounded)
      if (this.fear.value) {
        this.flipped = playerDelta.x > 0;
        this.physique!.velocity.x += .002 * (this.flipped ? -1 : 1);
      } else {
        if (!this.physique!.velocity.x)
          this.flipped = !this.flipped;
        this.physique!.velocity.x += .0005 * (this.flipped ? -1 : 1);
      }

    super.update(game);
  }
}
