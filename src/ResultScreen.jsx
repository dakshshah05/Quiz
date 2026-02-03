import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';

const ResultScreen = ({ onRestart }) => {
  const containerRef = useRef(null);

  useEffect(() => {
    // Play Audio IMMEDIATELY
    // User requested "1 second earlier", so we prioritize this before animation setup
    const audio = new Audio('/xyz.mp3');
    audio.volume = 1.0; 
    const playPromise = audio.play();
    
    if (playPromise !== undefined) {
        playPromise.catch(e => {
            console.log("Audio play failed (autoplay policy):", e);
        });
    }

    gsap.fromTo(containerRef.current,
      { scale: 0.9, opacity: 0 },
      { scale: 1, opacity: 1, duration: 0.4, ease: "back.out(1.2)" }
    );

    // Cleanup not strictly necessary for one-shot audio unless we want to stop it on unmount
    return () => {
        audio.pause();
        audio.currentTime = 0;
    };
  }, []);

  return (
    <div ref={containerRef} className="glass-panel" style={{
      padding: '3rem',
      borderRadius: 'var(--radius-lg)',
      textAlign: 'center',
      maxWidth: '600px',
      width: '100%'
    }}>
      <h2 style={{ fontSize: '3rem', marginBottom: '1rem', color: 'var(--primary)', textTransform: 'uppercase' }}>
        Thank You!
      </h2>
      
      <p style={{ fontSize: '1.5rem', color: 'var(--text-dim)', marginBottom: '2rem' }}>
        The quiz has ended. <br/>
        <span style={{ fontSize: '1rem', marginTop: '1rem', display: 'block', opacity: 0.7 }}>Have a great day!</span>
      </p>

      {/* No restart button as requested */}
    </div>
  );
};

export default ResultScreen;
