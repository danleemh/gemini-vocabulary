import React from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../services/db';

interface DashboardProps {
  onStartSession: () => void;
}

const Dashboard: React.FC<DashboardProps> = ({ onStartSession }) => {
  // Fetch the user profile in real-time
  const userProfile = useLiveQuery(() => db.userProfile.toCollection().first());

  // Fetch word statistics in real-time
  const wordStats = useLiveQuery(async () => {
    const newWords = await db.words.where('masteryStatus').equals('new').count();
    const learningWords = await db.words.where('masteryStatus').equals('learning').count();
    const masteredWords = await db.words.where('masteryStatus').equals('mastered').count();
    return { newWords, learningWords, masteredWords };
  }, []);

  if (!userProfile || !wordStats) {
    return <div>Loading Dashboard...</div>;
  }

  return (
    <div>
      <h1>Welcome back!</h1>
      
      {/* Lexile Score Gauge */}
      <div>
        <h2>Your Lexile Level</h2>
        <p style={{ fontSize: '2rem', fontWeight: 'bold' }}>{userProfile.lexileLevel}L</p>
      </div>

      {/* Word Statistics */}
      <div>
        <h2>Your Word Book</h2>
        <p>New Words: {wordStats.newWords}</p>
        <p>Currently Learning: {wordStats.learningWords}</p>
        <p>Mastered Words: {wordStats.masteredWords}</p>
      </div>

      {/* Start Daily Adventure Button */}
      <div>
        <button onClick={onStartSession} style={{ marginTop: '20px', padding: '10px 20px', fontSize: '1.2rem' }}>
          Start Daily Adventure!
        </button>
      </div>

    </div>
  );
};

export default Dashboard;