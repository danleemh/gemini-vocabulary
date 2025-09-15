
import { useEffect, useState } from 'react';
import { db } from '../services/db';
import { generateVocabulary } from '../services/ai';
import { IWord } from '../data/types';

const LEXILE_LEVELS = [200, 400, 600, 800, 1000]; // Corresponding to grades 1-5/6
const WORDS_PER_LEVEL = 100; // For faster initial seeding

export const useVocabularySeeder = () => {
  const [isSeeding, setIsSeeding] = useState(false);
  const [seedingProgress, setSeedingProgress] = useState(0);

  useEffect(() => {
    const seedDatabase = async () => {
      const wordCount = await db.words.count();
      if (wordCount > 0) {
        console.log('Database already seeded.');
        return;
      }

      setIsSeeding(true);
      console.log('Starting database seeding...');

      for (let i = 0; i < LEXILE_LEVELS.length; i++) {
        const level = LEXILE_LEVELS[i];
        console.log(`Fetching words for Lexile level ${level}L...`);
        const words = await generateVocabulary(level, WORDS_PER_LEVEL);

        const wordsToStore: IWord[] = words.map((w: any) => ({
          word: w.word,
          definition: w.definition,
          exampleSentence: w.exampleSentence,
          lexileLevel: level,
          masteryStatus: 'new',
          lastReviewed: new Date(),
          nextReview: new Date(),
          incorrectAttempts: 0,
        }));

        await db.words.bulkAdd(wordsToStore);
        setSeedingProgress(((i + 1) / LEXILE_LEVELS.length) * 100);
      }

      console.log('Database seeding complete.');
      setIsSeeding(false);
    };

    seedDatabase();
  }, []);

  return { isSeeding, seedingProgress };
};
