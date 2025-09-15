
import React, { useState, useEffect } from 'react';
import { db } from '../services/db';
import { generateExercisesForWords, generateImage, generateHint } from '../services/ai';
import { IExercise, IWord } from '../data/types';
import FeedbackIndicator from './FeedbackIndicator';
import AnimalGuide from './AnimalGuide';
import styles from './LearningSession.module.css';

interface LearningSessionProps {
  onEndSession: () => void;
}

interface FeedbackState {
  status: 'correct' | 'wrong';
  hint?: string | null;
}

const LearningSession: React.FC<LearningSessionProps> = ({ onEndSession }) => {
  const [exercises, setExercises] = useState<IExercise[]>([]);
  const [currentExerciseIndex, setCurrentExerciseIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [imageOptions, setImageOptions] = useState<string[]>([]);
  const [isGeneratingImages, setIsGeneratingImages] = useState(false);
  const [disabledOptions, setDisabledOptions] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);

  useEffect(() => {
    const setupSession = async () => {
      const wordsToLearn = await db.words.where('masteryStatus').equals('new').limit(5).toArray();
      if (wordsToLearn.length === 0) {
        onEndSession();
        return;
      }
      const wordStrings = wordsToLearn.map(w => w.word);
      const generatedExercises = await generateExercisesForWords(wordStrings);
      setExercises(generatedExercises);
      setIsLoading(false);
    };
    setupSession();
  }, [onEndSession]);

  useEffect(() => {
    const setupImages = async () => {
      if (exercises.length > 0) {
        setDisabledOptions([]);
        const currentExercise = exercises[currentExerciseIndex];
        if (currentExercise.type === 'Word-Image Match') {
          setIsGeneratingImages(true);
          const imageUrls = await Promise.all(currentExercise.options.map(desc => generateImage(desc)));
          setImageOptions(imageUrls);
          setIsGeneratingImages(false);
        }
      }
    };
    setupImages();
  }, [currentExerciseIndex, exercises]);

  const handleAnswer = async (answer: string) => {
    if (disabledOptions.includes(answer)) return;

    const questionShownTimestamp = Date.now();
    const currentExercise = exercises[currentExerciseIndex];
    const isCorrect = answer === currentExercise.correctAnswer;

    // Find the word in the database
    const wordInDb = await db.words.where('word').equals(currentExercise.word).first();
    if (!wordInDb || !wordInDb.id) return;

    // Log the answer
    db.answerLogs.add({
      wordId: wordInDb.id,
      questionType: currentExercise.type,
      isCorrect: isCorrect,
      questionShownTimestamp: questionShownTimestamp,
      userAnsweredTimestamp: Date.now(),
      responseTime: Date.now() - questionShownTimestamp,
    });

    if (isCorrect) {
      // Update word mastery status
      db.words.update(wordInDb.id, {
        masteryStatus: 'learning', // Simple progression for now
        lastReviewed: new Date(),
      });

      setFeedback({ status: 'correct' });
      setTimeout(() => {
        setFeedback(null);
        const nextExerciseIndex = currentExerciseIndex + 1;
        if (nextExerciseIndex < exercises.length) {
          setCurrentExerciseIndex(nextExerciseIndex);
        } else {
          onEndSession();
        }
      }, 1500);
    } else {
      // Update incorrect attempts
      db.words.update(wordInDb.id, { 
        incorrectAttempts: (wordInDb.incorrectAttempts || 0) + 1,
        lastReviewed: new Date(),
      });

      setDisabledOptions([...disabledOptions, answer]);
      setFeedback({ status: 'wrong', hint: 'Thinking of a hint...' });
      const hint = await generateHint(currentExercise.question, answer);
      setFeedback({ status: 'wrong', hint: hint });
    }
  };

  const handleCloseFeedback = () => {
    setFeedback(null);
  };

  const renderExercise = () => {
    if (isLoading) return <AnimalGuide message="Generating your Daily Adventure..." />;
    if (exercises.length === 0) {
      return (
        <div>
          <AnimalGuide message="Great job! You've learned all the new words for now." />
          <button onClick={onEndSession}>Back to Dashboard</button>
        </div>
      );
    }

    const currentExercise = exercises[currentExerciseIndex];

    if (currentExercise.type === 'Word-Image Match') {
      return (
        <div>
          <AnimalGuide message={currentExercise.question} />
          {isGeneratingImages ? <p>Generating images...</p> : (
            <div className={styles.imageGrid}>
              {imageOptions.map((imgSrc, index) => {
                const option = currentExercise.options[index];
                const isDisabled = disabledOptions.includes(option);
                return (
                  <img
                    key={index}
                    src={imgSrc}
                    alt="option"
                    onClick={() => !isDisabled && handleAnswer(option)}
                    className={`${styles.imageOption} ${isDisabled ? styles.disabledOption : ''}`}
                  />
                );
              })}
            </div>
          )}
        </div>
      );
    }

    return (
      <div>
        <AnimalGuide message={currentExercise.question} />
        <div className={styles.buttonGrid}>
          {currentExercise.options.map((option) => {
            const isDisabled = disabledOptions.includes(option);
            return (
              <button
                key={option}
                onClick={() => !isDisabled && handleAnswer(option)}
                className={isDisabled ? styles.disabledOption : ''}
                disabled={isDisabled}
              >
                {option}
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className={styles.sessionContainer}>
      {feedback && <FeedbackIndicator status={feedback.status} hint={feedback.hint} onClose={handleCloseFeedback} />}
      <h1>Daily Adventure</h1>
      {renderExercise()}
      <p>Exercise {currentExerciseIndex + 1} of {exercises.length}</p>
    </div>
  );
};

export default LearningSession;
