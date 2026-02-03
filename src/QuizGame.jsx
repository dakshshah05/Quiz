import React, { useState, useEffect, useRef } from 'react';
import { questions } from './data/questions';
import gsap from 'gsap';
import { FaArrowLeft, FaArrowRight, FaEye } from 'react-icons/fa';

const QuizGame = ({ round, onRoundComplete }) => {
  const [currentQIndex, setCurrentQIndex] = useState(0);
  const [isAnswerRevealed, setIsAnswerRevealed] = useState(false);
  const [timeLeft, setTimeLeft] = useState(30);
  
  // Filter questions for current round
  const roundQuestions = questions.filter(q => q.round === round);
  const currentQ = roundQuestions[currentQIndex];
  
  const cardRef = useRef(null);
  const tlRef = useRef(null);

  // Timer Effect
  useEffect(() => {
    if (timeLeft <= 0) return;

    // Tick sound for last 5 seconds
    if (timeLeft <= 5) {
       try {
         const ctx = new (window.AudioContext || window.webkitAudioContext)();
         const osc = ctx.createOscillator();
         const gain = ctx.createGain();
         
         osc.connect(gain);
         gain.connect(ctx.destination);
         
         osc.type = 'sine';
         osc.frequency.setValueAtTime(800, ctx.currentTime);
         gain.gain.setValueAtTime(0.1, ctx.currentTime);
         gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.1);
         
         osc.start();
         osc.stop(ctx.currentTime + 0.1);
       } catch (e) {
         // Ignore audio errors (e.g. user interaction policy)
       }
    }

    const timerId = setInterval(() => {
      setTimeLeft(prev => prev - 1);
    }, 1000);

    return () => clearInterval(timerId);
  }, [timeLeft]);

  // Keyboard Navigation
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'ArrowRight') handleNext();
      if (e.key === 'ArrowLeft') handleBack();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentQIndex, roundQuestions]); // Dep on state to access latest handleNext closure

  useEffect(() => {
    // Reset timer on new question
    setTimeLeft(30);

    // Kill any active animations
    if (tlRef.current) tlRef.current.kill();

    // Force clear all styles on option items
    gsap.set(".option-item", { clearProps: "all" });
    
    setIsAnswerRevealed(false);
    
    // Staggered Entry Animation
    const entryTl = gsap.timeline();
    
    entryTl.fromTo(cardRef.current,
      { y: 50, opacity: 0, scale: 0.95 },
      { y: 0, opacity: 1, scale: 1, duration: 0.6, ease: "back.out(1.2)" }
    );

    // Animate options with stagger if MCQ
    if (currentQ.type === 'mcq') {
      entryTl.fromTo(".option-item", 
        { x: -20, opacity: 0 },
        { x: 0, opacity: 1, duration: 0.4, stagger: 0.1, ease: "power2.out" },
        "-=0.3"
      );
    }

  }, [currentQIndex, round]);
  
  // ... (Keep existing Effect for isAnswerRevealed logic) ...
  useEffect(() => {
    if (tlRef.current) tlRef.current.kill();
    tlRef.current = gsap.timeline();

    if (isAnswerRevealed) {
       // ... existing reveal animations ...
       if (currentQ.type === 'mcq') {
        tlRef.current.to(".option-correct", { 
          backgroundColor: "rgba(204, 255, 0, 0.2)", 
          borderColor: "var(--primary)", 
          boxShadow: "0 0 20px rgba(204, 255, 0, 0.3)",
          scale: 1.02,
          duration: 0.4,
          ease: "elastic.out(1, 0.5)"
        })
        .to(".option-wrong", { opacity: 0.3, scale: 0.98, duration: 0.3 }, "<");
       }
    } else {
       // ... existing hide animations ...
       tlRef.current.to(".option-item", { 
        backgroundColor: "rgba(255,255,255,0.02)", 
        borderColor: "var(--glass-border)", 
        boxShadow: "none",
        scale: 1,
        opacity: 1,
        duration: 0.3,
        clearProps: "all" 
      });
    }
  }, [isAnswerRevealed, currentQ]);


  const handleNext = () => {
    if (currentQIndex < roundQuestions.length - 1) {
      setCurrentQIndex(prev => prev + 1);
    } else {
      onRoundComplete();
    }
  };

  const handleBack = () => {
    if (currentQIndex > 0) {
      setCurrentQIndex(prev => prev - 1);
    }
  };

  if (!currentQ) return <div className="text-white">Loading...</div>;

  return (
    <div className="w-full flex-col flex items-center" style={{ width: '100%', maxWidth: '800px', margin: '0 auto' }}>
      
      <div className="mb-4 text-dim" style={{ color: 'var(--text-dim)', width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
           <span style={{ marginRight: '1rem' }}>Round {round}</span>
           <span>Question {currentQIndex + 1} / {roundQuestions.length}</span>
        </div>
        
        {/* Timer Display */}
        <div className={timeLeft <= 5 ? "timer-warning" : "timer-normal"} style={{ 
          fontSize: '2rem', 
          fontWeight: 'bold',
          fontFamily: 'monospace', /* Monospace prevents jitter */
        }}>
          {timeLeft === 0 ? "OVER" : `${timeLeft}s`}
        </div>
      </div>

      <div ref={cardRef} className="glass-panel" style={{
        padding: '3rem',
        borderRadius: 'var(--radius-lg)',
        width: '100%',
        minHeight: '400px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        position: 'relative'
      }}>
        {/* Question Text */}
        <h3 style={{ 
          fontSize: '1.8rem', 
          marginBottom: '2.5rem', 
          lineHeight: 1.3,
          fontWeight: '600',
          whiteSpace: 'pre-wrap'
        }}>
          {currentQ.question}
        </h3>

        {currentQ.type === 'mcq' ? (
          <div style={{ display: 'grid', gap: '1rem', gridTemplateColumns: '1fr 1fr' }}>
            {currentQ.options.map((opt, idx) => {
              const isCorrect = opt === currentQ.answer;
              return (
                <div 
                  key={idx}
                  className={`option-item ${isAnswerRevealed && isCorrect ? 'option-correct' : 'option-wrong'}`}
                >
                  <span style={{ color: 'var(--primary)', marginRight: '10px', fontWeight: 'bold' }}>
                    {String.fromCharCode(65 + idx)}.
                  </span>
                  {opt}
                </div>
              );
            })}
          </div>
        ) : (
          <div style={{ 
            width: '100%', 
            padding: '2rem',
            borderRadius: 'var(--radius-md)',
            background: 'rgba(0,0,0,0.3)',
            border: '1px solid var(--glass-border)',
            textAlign: 'center',
            minHeight: '120px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
             {isAnswerRevealed ? (
               <span style={{ 
                 fontSize: '2rem', 
                 color: 'var(--primary)', 
                 fontWeight: 'bold',
                 textShadow: '0 0 20px rgba(204, 255, 0, 0.3)'
               }}>
                 {currentQ.answer}
               </span>
             ) : (
               <span style={{ color: 'var(--text-dim)', fontStyle: 'italic' }}>
                 [ Answer Hidden ]
               </span>
             )}
          </div>
        )}
      </div>

      {/* Controls */}
      <div style={{ 
        marginTop: '2rem', 
        display: 'flex', 
        gap: '1rem', 
        width: '100%',
        justifyContent: 'center' 
      }}>
        <button 
          className="btn" 
          onClick={handleBack} 
          disabled={currentQIndex === 0}
          style={{ padding: '12px 24px', opacity: currentQIndex === 0 ? 0.5 : 1 }}
        >
          <FaArrowLeft /> Back
        </button>

        <button 
          className="btn btn-secondary" 
          onClick={() => setIsAnswerRevealed(!isAnswerRevealed)}
          style={{ width: '200px' }}
        >
          {isAnswerRevealed ? 'Hide Answer' : 'Show Answer'} <FaEye style={{ marginLeft: '8px' }}/>
        </button>

        <button 
          className="btn" 
          onClick={handleNext}
          style={{ padding: '12px 24px' }}
        >
          {currentQIndex === roundQuestions.length - 1 ? 'Finish Round' : 'Next'} <FaArrowRight style={{ marginLeft: '8px' }}/>
        </button>
      </div>
    </div>
  );
};

export default QuizGame;
