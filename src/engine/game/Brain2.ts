import {Entity} from '../entities/Entity.js';
import {Tick} from '../util/Tick.js';
import {DelayRepeat} from './Brain.js';
import {Game} from './Game.js';

type Runnable<T> = () => T;
type When = Runnable<boolean>;
type Then = Runnable<void>;

export class State {
  private state: string = '';
  private previousState: string = '';

  update() {
    this.previousState = this.state;
  }

  is(state: string): boolean {
    return this.state === state;
  }

  was(state: string): boolean {
    return this.previousState === state;
  }

  stateChangedFrom(state: string): boolean {
    return this.previousState === state && this.state !== state;
  }

  stateChangedTo(state: string): boolean {
    return this.previousState !== state && this.state === state;
  }

  set(state: string) {
    this.state = state;
  }
}

class Rule {
  private readonly whens: When[] = [];
  private readonly thens: Then[] = [];

  run() {
    if (this.whens.every(when => when()))
      this.thens.forEach(then => then());
  }

  when(when: When): Rule {
    this.whens.push(when);
    return this;
  }

  then(then: Then): Rule {
    this.thens.push(then);
    return this;
  }

  // when

  delay(duration: number, repeat: DelayRepeat): Rule {
    let delay = Tick.countdown(duration);
    let stop = false;
    return this.when(() => {
      let done = !delay.value && !stop;
      delay.update();
      if (done && repeat === DelayRepeat.EVERY_N)
        delay.update(Infinity);
      if (done && repeat === DelayRepeat.ONCE_AFTER_N)
        stop = true;
      return done;
    });
  }

  entitiesRemoved(entities: Entity[]): Rule {
    return this.when(() =>
      entities.every(entity => entity.removed));
  }

  near(entity1: Entity, entity2: Entity, distanceSqr: number): Rule {
    return this.when(() =>
      entity1.physique!.position.subtract(entity2.physique!.position).magnitudeSqr <= distanceSqr);
  }

  // then

  walk(entity: Entity, speed: number): Rule {
    return this.then(() =>
      entity.physique!.velocity.x += speed * (entity.flipped ? -1 : 1));
  }
}

export class Brain2 extends Entity {
  private readonly rules: Rule[] = [];

  get rule(): Rule {
    let rule = new Rule();
    this.rules.push(rule);
    return rule;
  }

  override update(game: Game) {
    this.rules.forEach(rule => rule.run());
  }
}
