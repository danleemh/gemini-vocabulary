
import Dexie, { Table } from 'dexie';
import { IUserProfile, IWord, IAnswerLog } from '../data/types';

export class LingoLeapDB extends Dexie {
  userProfile!: Table<IUserProfile>;
  words!: Table<IWord>;
  answerLogs!: Table<IAnswerLog>;

  constructor() {
    super('lingoLeapDatabase');
    this.version(1).stores({
      userProfile: '++id, lexileLevel',
      // Indexing word for easy lookup, and nextReview for finding words that need practice.
      words: '++id, &word, lexileLevel, masteryStatus, nextReview',
      answerLogs: '++id, wordId, isCorrect, questionShownTimestamp'
    });
  }
}

export const db = new LingoLeapDB();
