import {Entity} from '../entities/Entity.js';
import {Tick} from '../util/Tick.js';
import {Game} from './Game.js';

type Runnable<T> = () => T;
type When = Runnable<boolean>;
type Then = Runnable<void>;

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

  delay(duration: number): Rule {
    let delay = Tick.countdown(duration);
    let done = false;
    return this.when(() => {
      delay.update();
      let d = done;
      if (!delay.value)
        done = true;
      return done && !d;
    });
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
