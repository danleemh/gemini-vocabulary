
import React from 'react';
import styles from './FeedbackIndicator.module.css';

interface FeedbackIndicatorProps {
  status: 'correct' | 'wrong';
  hint?: string | null;
  onClose: () => void;
}

const FeedbackIndicator: React.FC<FeedbackIndicatorProps> = ({ status, hint, onClose }) => {
  // The 'correct' indicator closes automatically, the 'wrong' one waits for user input.
  if (status === 'correct') {
    return (
      <div className={styles.feedbackOverlay}>
        <div className={styles.feedbackIndicator}>✅</div>
      </div>
    );
  }

  return (
    <div className={styles.feedbackOverlay}>
      <div className={styles.feedbackIndicator}>❌</div>
      {hint && <div className={styles.hintText}>{hint}</div>}
      <button onClick={onClose} style={{ marginTop: '20px' }}>
        Try Again
      </button>
    </div>
  );
};

export default FeedbackIndicator;
