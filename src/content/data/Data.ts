import {writableExpand} from '../../engine/util/Writable.js';
import {EncounterData} from './EncounterData.js';
import {PlayerData} from './PlayerData.js';

export class Data {
  playerData: PlayerData;
  encounterData: EncounterData;

  constructor() {
    this.playerData = new PlayerData();
    this.encounterData = new EncounterData();
  }

  static read(): Data {
    let data = new Data();
    try {
      writableExpand(JSON.parse(localStorage.getItem('data')!), this);
    } catch (e) {
      console.log('Failed to read:', e);
    }
    return data;
  }

  write() {
    try {
      localStorage.setItem('data', JSON.stringify(this));
    } catch (e) {
      console.log('Failed to write:', e);
    }
  }
}
