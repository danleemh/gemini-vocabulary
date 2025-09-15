import React, { useState, useEffect } from 'react';
import { generateAssessmentQuestions } from '../services/ai';
import { IAssessmentQuestion } from '../data/types';
import AnimalGuide from './AnimalGuide';
import styles from './SplashScreen.module.css';

interface SplashScreenProps {
  onComplete: (startingLexile: number) => void;
}

// Helper function to render highlighted text
const getHighlightedText = (text: string, highlight?: string) => {
  if (!highlight) {
    return text;
  }
  const parts = text.split(new RegExp(`(${highlight})`, 'gi'));
  return (
    <span>
      {parts.map((part, i) =>
        part.toLowerCase() === highlight.toLowerCase() ? (
          <span key={i} className={styles.highlight}>
            {part}
          </span>
        ) : (
          part
        )
      )}
    </span>
  );
};

const SplashScreen: React.FC<SplashScreenProps> = ({ onComplete }) => {
  const [questions, setQuestions] = useState<IAssessmentQuestion[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchQuestions = async () => {
      const fetchedQuestions = await generateAssessmentQuestions();
      setQuestions(fetchedQuestions);
      setIsLoading(false);
    };
    fetchQuestions();
  }, []);

  const handleAnswer = (answer: string) => {
    if (answer === questions[currentQuestionIndex].correctAnswer) {
      setScore(score + 1);
    }

    const nextQuestionIndex = currentQuestionIndex + 1;
    if (nextQuestionIndex < questions.length) {
      setCurrentQuestionIndex(nextQuestionIndex);
    } else {
      const averageLexile = questions.reduce((acc, q) => acc + q.lexileLevel, 0) / questions.length;
      const finalLexile = averageLexile + (score - questions.length / 2) * 50;
      onComplete(Math.max(100, Math.round(finalLexile / 100) * 100));
    }
  };

  if (isLoading) {
    return <AnimalGuide message="Getting your first adventure ready..." />;
  }

  if (questions.length === 0) {
    return <AnimalGuide message="Oh no! I couldn't prepare the questions. Please try again later." />
  }

  const currentQuestion = questions[currentQuestionIndex];

  return (
    <div className={styles.splashContainer}>
      <AnimalGuide message={getHighlightedText(currentQuestion.question, currentQuestion.highlight) as any} />
      <div className={styles.optionsGrid}>
        {currentQuestion.options.map((option) => (
          <button key={option} onClick={() => handleAnswer(option)} className={styles.optionButton}>
            {option}
          </button>
        ))}
      </div>
    </div>
  );
};

export default SplashScreen;