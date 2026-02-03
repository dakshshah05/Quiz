import React, { useState } from 'react';
import WelcomeScreen from './WelcomeScreen';
import QuizGame from './QuizGame';
import ResultScreen from './ResultScreen';
import RoundTransition from './RoundTransition';
import { questions } from './data/questions';

function App() {
  const [gameState, setGameState] = useState('welcome'); // welcome, playing, transition, result
  const [currentRound, setCurrentRound] = useState(1);

  const startQuiz = () => {
    setGameState('playing');
    setCurrentRound(1);
  };

  const handleRoundComplete = () => {
    // No scoring needed
    if (currentRound < 3) {
      setGameState('transition');
    } else {
      setGameState('result');
    }
  };

  const handleNextRound = () => {
    setCurrentRound(prev => prev + 1);
    setGameState('playing');
  };

  return (
    <>
      {gameState === 'welcome' && <WelcomeScreen onStart={startQuiz} />}
      
      {gameState === 'playing' && (
        <QuizGame 
          round={currentRound} 
          onRoundComplete={handleRoundComplete} 
        />
      )}

      {gameState === 'transition' && (
        <RoundTransition 
          round={currentRound + 1} 
          onNext={handleNextRound} 
        />
      )}

      {gameState === 'result' && (
        <ResultScreen 
          onRestart={() => setGameState('welcome')} 
        />
      )}
      <div style={{
        position: 'fixed',
        bottom: '20px',
        left: '50%',
        transform: 'translateX(-50%)',
        color: 'var(--text-dim)',
        opacity: 0.5,
        fontSize: '0.9rem',
        pointerEvents: 'none',
        zIndex: 1000
      }}>
        Website created by Daksh Kumar Shah
      </div>
    </>
  );
}

export default App;
