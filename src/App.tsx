import React, { useState, useEffect } from 'react';
import { useVocabularySeeder } from './hooks/useVocabularySeeder';
import SplashScreen from './components/SplashScreen';
import Dashboard from './components/Dashboard';
import LearningSession from './components/LearningSession';
import { db } from './services/db';

// Define the possible states of the application
type AppState = 'seeding' | 'onboarding' | 'dashboard' | 'learning';

function App() {
  const { isSeeding, seedingProgress } = useVocabularySeeder();
  const [appState, setAppState] = useState<AppState>('seeding');

  useEffect(() => {
    const checkOnboardingStatus = async () => {
      if (!isSeeding) {
        const userProfileCount = await db.userProfile.count();
        if (userProfileCount > 0) {
          setAppState('dashboard');
        } else {
          setAppState('onboarding');
        }
      }
    };

    checkOnboardingStatus();
  }, [isSeeding]);

  const handleOnboardingComplete = (startingLexile: number) => {
    db.userProfile.add({ lexileLevel: startingLexile, contentAffinity: [] });
    setAppState('dashboard');
  };

  const handleStartLearningSession = () => {
    setAppState('learning');
  };

  const handleEndLearningSession = () => {
    setAppState('dashboard');
  };

  const renderContent = () => {
    switch (appState) {
      case 'seeding':
        return (
          <div>
            <h2>Preparing your learning adventure...</h2>
            <p>Loading vocabulary: {Math.round(seedingProgress)}%</p>
            <progress value={seedingProgress} max="100" />
          </div>
        );
      case 'onboarding':
        return <SplashScreen onComplete={handleOnboardingComplete} />;
      case 'dashboard':
        return <Dashboard onStartSession={handleStartLearningSession} />;
      case 'learning':
        return <LearningSession onEndSession={handleEndLearningSession} />;
      default:
        return <div>Loading...</div>;
    }
  };

  return (
    <div className="App">
      <header className="App-header">
        <h1>LingoLeap</h1>
      </header>
      <main>{renderContent()}</main>
    </div>
  );
}

export default App;