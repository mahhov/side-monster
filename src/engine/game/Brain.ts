import {StatItem} from '../../content/data/StatItem.js';
import {BloodProjectile} from '../../content/entities/BloodProjectile.js';
import {ItemDrop} from '../../content/entities/ItemDrop.js';
import {Player} from '../../content/entities/Player.js';
import {Entity} from '../entities/Entity.js';
import {Particle} from '../entities/Particle.js';
import {AllPhysicsLayers, PhysicsLayer} from '../physics/IntersectionMetadata.js';
import {GroundedType} from '../physics/Physique.js';
import {Rect} from '../physics/Rect.js';
import {Tick} from '../util/Tick.js';
import {rand} from '../util/util.js';
import {Vector} from '../util/Vector.js';
import {Game} from './Game.js';

export enum DelayRepeat {
  ONCE_AFTER_N,
  EVERY_N,
  CONTINUOUS_AFTER_N,
}

type Runnable<T> = (game: Game, self: Entity) => T;
type When = Runnable<boolean>;
type Then = Runnable<void>;

type Fetcher<T> = Runnable<T[]>;
type EntityFetcher = Fetcher<Entity>;
type VectorFetcher = Fetcher<Vector>;
type NumberFetcher = Fetcher<number>;
type StatItemFetcher = Fetcher<StatItem>;

class FetcherBuilder<T> {
  fetcher: Fetcher<T>;

  constructor(fetcher: Fetcher<T> = () => []) {
    this.fetcher = fetcher;
  }

  and<S>(converter: (game: Game, self: Entity, input: T[]) => S[]): FetcherBuilder<S> {
    return new FetcherBuilder<S>((game: Game, self: Entity) => converter(game, self, this.fetcher(game, self)));
  }
}

class Rule {
  private whens: When[] = [];
  private thens: Then[] = [];

  rule(rule: Rule): Rule {
    this.whens = this.whens.concat(rule.whens);
    this.thens = this.thens.concat(rule.thens);
    return this;
  }

  when(when: When): Rule {
    this.whens.push(when);
    return this;
  }

  then(then: Then): Rule {
    this.thens.push(then);
    return this;
  }

  run(game: Game, self: Entity) {
    if (this.whens.every(when => when(game, self)))
      this.thens.forEach(then => then(game, self));
  }
}

export class Brain {
  private rules: Rule[] = [];
  private previousState: string = '';
  private state: string = '';
  private stateTimer?: Tick = undefined;

  // helpers

  static deltaFrom(entityFetcher: EntityFetcher, game: Game, self: Entity): Vector {
    let entity = entityFetcher(game, self)[0];
    return entity ? entity.physique!.position.subtract(self!.physique!.position) : new Vector(Infinity);
  }

  static inFront(self: Entity, scale: number) {
    return self.physique!.position.add(self.physique!.size.setY(0).scale(self.flipped ? -scale : scale));
  }

  static under(self: Entity) {
    return self.physique!.position.add(self.physique!.size.setX(0));
  }

  // core

  brain(brain: Brain) {
    this.rules = this.rules.concat(brain.rules);
  }

  rule(rule: Rule): Rule {
    rule = new Rule().rule(rule);
    this.rules.push(rule);
    return rule;
  }

  when(when: When): Rule {
    let rule = new Rule();
    this.rules.push(rule);
    return rule.when(when);
  }

  then(then: Then): Rule {
    let rule = new Rule();
    this.rules.push(rule);
    return rule.then(then);
  }

  run(game: Game, self: Entity) {
    let state = this.state;
    this.rules.forEach(rule => rule.run(game, self));
    this.previousState = state;

    if (this.stateTimer) {
      this.stateTimer.update();
      if (!this.stateTimer.value) {
        this.state = '';
        this.stateTimer = undefined;
      }
    }
  }

  and<T, S = T>(original: Runnable<T>, converter: (game: Game, self: Entity, input: T) => S): Runnable<S> {
    return (game, self) => converter(game, self, original(game, self));
  }

  // EntityFetchers

  getPlayer(): EntityFetcher {
    return (game, self) =>
      [game.player].filter(e => e) as Player[];
  }

  getSelf(): EntityFetcher {
    return (game, self) =>
      [self];
  }

  getIntersections(firstIntersectionOnly: boolean, layers: PhysicsLayer[] = AllPhysicsLayers): EntityFetcher {
    return (game, self) =>
      self.physique!.intersectingPhysiques
        .filter((physique, i) => (!i || !firstIntersectionOnly) && layers.includes(physique.layer))
        .map(physique => physique.owner!);
  }

  // todo replace with getIntersections
  getIntersectionsWithLife(firstIntersectionOnly: boolean, layers: PhysicsLayer[] = AllPhysicsLayers): EntityFetcher {
    return (game, self) =>
      self.physique!.intersectingPhysiques
        .filter((physique, i) => physique.owner!.life && (!i || !firstIntersectionOnly) && layers.includes(physique.layer))
        .map(physique => physique.owner!);
  }

  // VectorFetchers

  getPlayerPosition(): VectorFetcher {
    return (game, self) => this.getPlayer()(game, self).map(player => player.physique!.position);
  }

  getPlayerPositionBuilder(): FetcherBuilder<Vector> {
    return new FetcherBuilder<Vector>(this.getPlayerPosition());
  }

  // Brains
  baseUnit(bleedCount: number): Brain {
    // baseUnit(bleedCount: number, walkState: string, walkSpeed: number, activeDistance: number, activeState: string): Brain {
    let brain = new Brain();
    brain
      .then(brain.gravity())
      .then(brain.friction());
    brain
      .when(brain.death())
      .then(brain.bleed(bleedCount))
      .then(brain.removeSelf());
    brain
      .when(brain.outOfBounds())
      .then(brain.removeSelf());
    return brain;
  }

  // Rules

  // Whens

  not(when: When): When {
    return (game, self) =>
      !when(game, self);
  }

  stateChange(state: string): When {
    return (game, self) =>
      this.previousState !== this.state && this.state === state;
  }

  stateChangeFrom(state: string): When {
    return (game, self) =>
      this.previousState !== this.state && this.previousState === state;
  }

  isState(state: string): When {
    return (game, self) =>
      this.state === state;
  }

  delay(duration: number, repeat: DelayRepeat): When {
    let delay = Tick.countdown(duration);
    let stop = false;
    return (game, self) => {
      let done = !delay.value && !stop;
      delay.update();
      if (done && repeat === DelayRepeat.EVERY_N)
        delay.update(Infinity);
      if (done && repeat === DelayRepeat.ONCE_AFTER_N)
        stop = true;
      return done;
    };
  }

  near(entityFetcher: EntityFetcher, distance: number): When {
    return (game, self) =>
      Brain.deltaFrom(entityFetcher, game, self).magnitudeSqr < distance;
  }

  canSee(entityFetcher: EntityFetcher, bothDirections: boolean = false, distance: number = .5): When {
    return (game, self) => {
      let delta = Brain.deltaFrom(entityFetcher, game, self);
      return Math.abs(delta.x) < distance && (delta.x < 0 === self.flipped || bothDirections) && Math.abs(delta.y) < self.physique!.size.y;
    };
  }

  isGrounded(): When {
    return (game, self) =>
      self.physique!.grounded !== GroundedType.FALSE;
  }

  outOfBounds(): When {
    return (game, self) =>
      self.physique!.position.x < 0 || self.physique!.position.y < 0 ||
      self.physique!.position.x > game.map.size.x || self.physique!.position.y > game.map.size.y;
  }

  zeroVelocity(): When {
    return (game, self) =>
      self.physique!.velocity.zero;
  }

  zeroXVelocity(): When {
    return (game, self) =>
      !self.physique!.velocity.x;
  }

  atCliff(): When {
    return (game, self) => {
      let rect = new Rect(Brain.inFront(self, 2).add(new Vector(0, .1)), self.physique!.size);
      return !game.physics.findIntersectionOfRectAndLayer(rect, new Vector(), PhysicsLayer.PASSIVE, 1, false, true).length;
    };
  }

  isFacing(entityFetcher: EntityFetcher): When {
    return (game, self) =>
      Brain.deltaFrom(entityFetcher, game, self).x > 0 !== self.flipped;
  }

  entityExists(entityFetcher: EntityFetcher): When {
    return (game, self) =>
      entityFetcher(game, self).length > 0;
  }

  lifeBelow(entityFetcher: EntityFetcher, percent: number): When {
    return (game, self) => {
      let entity = entityFetcher(game, self)[0];
      return entity.life!.ratio < percent;
    };
  }

  death(): When {
    return (game, self) =>
      !self.life!.value;
  }

  rand(probability: number): When {
    return (game, self) =>
      rand() < probability;
  }

  // Thens

  setState(state: string): Then {
    return (game, self) =>
      this.state = state;
  }

  setStateWithTimer(state: string, duration: number): Then {
    return (game, self) => {
      this.state = state;
      this.stateTimer = Tick.countdown(duration);
    };
  }

  gravity(fg: number = .0015): Then {
    return (game, self) =>
      self.physique!.velocity.y += fg;
  }

  friction(groundedFk: number = .9, fk: number = .97): Then {
    return (game, self) =>
      self.physique!.velocity = self.physique!.velocity.scale(self.physique!.grounded ? groundedFk : fk);
  }

  setVelocity(velocity: Vector): Then {
    return (game, self) =>
      self.physique!.velocity = velocity;
  }

  computeSize(vectorFetcher: VectorFetcher): Then {
    return (game, self) =>
      self.physique!.size = vectorFetcher(game, self)[0];
  }

  computeOpacity(numberFetcher: NumberFetcher): Then {
    return (game, self) =>
      self.container!.alpha = numberFetcher(game, self)[0];
  }

  moveTo(vectorFetcher: VectorFetcher): Then {
    return (game, self) => self.physique!.position = vectorFetcher(game, self)[0];
  }

  face(entityFetcher: EntityFetcher, towards: boolean): Then {
    return (game, self) =>
      self.flipped = Brain.deltaFrom(entityFetcher, game, self).x > 0 !== towards;
  }

  walk(speed: number): Then {
    return (game, self) =>
      self.physique!.velocity.x += speed * (self.flipped ? -1 : 1);
  }

  gravitateTowards(entityFetcher: EntityFetcher, speed: number): Then {
    return (game, self) => {
      let delta = Brain.deltaFrom(entityFetcher, game, self);
      self.physique!.velocity = self.physique!.velocity.add(delta.scale(speed / Math.max(delta.magnitudeSqr, .15)));
    };
  }

  jump(power: number): Then {
    return (game, self) => {
      if (self.physique!.grounded)
        self.physique!.velocity.y = -power;
    };
  }

  turn(): Then {
    return (game, self) =>
      self.flipped = !self.flipped;
  }

  addEntity(entityCreator: (game: Game, self: Entity) => Entity): Then {
    return (game, self) =>
      game.addEntity(entityCreator(game, self));
  }

  updateLife(entityFetcher: EntityFetcher, amount: number): Then {
    return (game, self) =>
      entityFetcher(game, self).forEach(entity => entity.life!.update(amount));
  }

  emote(texturePath: string, scale: number = 1): Then {
    return (game, self) =>
      game.addEntity(new Particle(texturePath,
        self.physique!.position.subtract(self.physique!.size.setX(0)),
        new Vector(.05).scale(scale), new Vector(), 100));
  }

  emitParticle(particleCount: number, texturePath: string): Then {
    return (game, self) => {
      [...Array(particleCount)].forEach(() =>
        game.addEntity(new Particle(texturePath,
          self.physique!.position,
          new Vector(.01),
          new Vector(rand(-.001, .001), rand(-.001, .001)), 300)));
    };
  }

  bleed(bloodCount: number): Then {
    return (game, self) =>
      [...Array(bloodCount)].forEach(() => game.addEntity(new BloodProjectile(self.physique!.position)));
  }

  itemDrop(statItemFetcher: StatItemFetcher): Then {
    return (game, self) =>
      statItemFetcher(game, self).map(statItem => game.addEntity(new ItemDrop(self.physique!.position, statItem)));
  }

  itemPickup(item: StatItem): Then {
    return (game, self) =>
      game.encounter.addRewardItem(item);
  }

  removeSelf(): Then {
    return (game, self) => {
      self.life?.update?.(-Infinity);
      game.removeEntity(self);
    };
  }
}
