
import React from 'react';
import styles from './AnimalGuide.module.css';

interface AnimalGuideProps {
  message: string;
}

const AnimalGuide: React.FC<AnimalGuideProps> = ({ message }) => {
  return (
    <div className={styles.guideContainer}>
      <div className={styles.animal}>🦊</div>
      <div className={styles.speechBubble}>{message}</div>
    </div>
  );
};

export default AnimalGuide;
