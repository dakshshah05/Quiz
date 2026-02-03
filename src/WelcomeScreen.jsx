import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';

const WelcomeScreen = ({ onStart }) => {
  const containerRef = useRef(null);
  const titleRef = useRef(null);
  const btnRef = useRef(null);

  useEffect(() => {
    const tl = gsap.timeline();
    
    tl.fromTo(containerRef.current, 
      { opacity: 0, scale: 0.9 }, 
      { opacity: 1, scale: 1, duration: 0.8, ease: "power3.out" }
    )
    .fromTo(titleRef.current,
      { y: 50, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.6, ease: "back.out(1.7)" },
      "-=0.4"
    )
    .fromTo(btnRef.current,
      { y: 20, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.4 },
      "-=0.2"
    );

  }, []);

  return (
    <div ref={containerRef} className="glass-panel" style={{
      padding: '4rem',
      borderRadius: 'var(--radius-lg)',
      textAlign: 'center',
      maxWidth: '600px',
      width: '100%'
    }}>
      <h1 ref={titleRef} style={{
        fontSize: '3.5rem',
        marginBottom: '1rem',
        lineHeight: 1.1,
        letterSpacing: '-1px'
      }}>
        PL/SQL <br />
        <span className="text-gradient">MASTER QUIZ</span>
      </h1>
      
      <p style={{
        color: 'var(--text-dim)',
        marginBottom: '2.5rem',
        fontSize: '1.2rem'
      }}>
        Test your skills across 3 challenging rounds.
        <br />
        Beat the game to prove your expertise!
      </p>

      <button 
        ref={btnRef} 
        className="btn"
        onClick={onStart}
      >
        Start Challenge
      </button>
    </div>
  );
};

export default WelcomeScreen;
