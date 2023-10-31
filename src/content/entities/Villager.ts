import {Entity} from '../../engine/entities/Entity.js';
import {Particle} from '../../engine/entities/Particle.js';
import {Game} from '../../engine/Game.js';
import {PhysicsLayer} from '../../engine/physics/IntersectionMetadata.js';
import {Physique} from '../../engine/physics/Physique.js';
import {Tick} from '../../engine/util/Tick.js';
import {rand} from '../../engine/util/util.js';
import {Vector} from '../../engine/util/Vector.js';

export class Villager extends Entity {
  private fear: Tick;

  constructor(position: Vector) {
    super(true, false, new Physique(PhysicsLayer.HOSTILE_UNIT, position, new Vector(.1)), 1);
    this.addSpriteAndAdjustSize('../../resources/villager.png');
    this.fear = new Tick(0, 100, -1, 0);
  }

  update(game: Game) {
    this.fear.update();

    let playerDelta = game.brain.playerDelta(game, this);

    if (playerDelta.magnitudeSqr < .2) {
      if (!this.fear.value)
        game.addEntity(new Particle('../../resources/fear.png',
          this.physique!.position.subtract(this.physique!.size.setX(0)),
          new Vector(.05), new Vector(), 100));
      this.fear.update(Infinity);
    }

    if (this.physique!.grounded) {
      let speed;
      if (this.fear.value) {
        this.flipped = playerDelta.x > 0;
        speed = .002;
      } else {
        if (!this.physique!.velocity.x)
          this.flipped = !this.flipped;
        speed = .0002;
      }
      this.physique!.velocity.x += speed * (this.flipped ? -1 : 1);
    }

    super.update(game);
  }

  protected override death(game: Game) {
    [...Array(3)].forEach(() =>
      game.addEntity(new Particle('../../resources/blood.png',
        this.physique!.position,
        new Vector(.01),
        new Vector(rand(-.001, .001), rand(-.001, .001)), 300)));
    super.death(game);
  }
}
