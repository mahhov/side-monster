import {Writable} from '../../engine/util/Writable.js';
import {EncounterData} from './EncounterData.js';
import {PlayerData} from './PlayerData.js';

export class Data extends Writable<Data> {
  playerData: PlayerData;
  encounterData: EncounterData;

  constructor() {
    super(['playerData', 'encounterData']);
    this.playerData = new PlayerData();
    this.encounterData = new EncounterData();
  }

  write() {
    try {
      localStorage.setItem('data', JSON.stringify(Writable.minify(this)));
    } catch (e) {
      console.log('Failed to write');
      console.log(e);
    }
  }

  read() {
    try {
      Writable.expand(JSON.parse(localStorage.getItem('data')!), this);
    } catch (e) {
      console.log('Failed to read');
      console.log(e);
    }
  }
}
