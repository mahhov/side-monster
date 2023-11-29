import {writableExpand} from '../../engine/util/Writable.js';
import {EncounterData} from './EncounterData.js';
import {PlayerData} from './PlayerData.js';

export class Data {
  playerData: PlayerData;
  encounterData: EncounterData;

  private constructor() {
    this.playerData = new PlayerData();
    this.encounterData = new EncounterData();
    [this.playerData, this.encounterData].forEach(data =>
      data.addListener('change', () => this.write()));
  }

  static read(): Data {
    try {
      let data = new Data();
      writableExpand(JSON.parse(localStorage.getItem('data')!), data);
      return data;
    } catch (e) {
      console.log('Failed to read:', e);
      return new Data();
    }
  }

  private write() {
    try {
      localStorage.setItem('data', JSON.stringify(this));
    } catch (e) {
      console.log('Failed to write:', e);
    }
  }
}
