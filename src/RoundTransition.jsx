import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';

const RoundTransition = ({ round, onNext }) => {
  const containerRef = useRef(null);
  const hasTriggered = useRef(false);

  useEffect(() => {
    // Reset trigger when round changes (component remounts anyway usually)
    hasTriggered.current = false;

    const tl = gsap.timeline({
      onComplete: () => {
        if (!hasTriggered.current) {
          hasTriggered.current = true;
          onNext();
        }
      }
    });

    tl.fromTo(containerRef.current,
      { opacity: 0, scale: 0.5 },
      { opacity: 1, scale: 1, duration: 0.5, ease: "back.out(1.7)" }
    )
    .to(containerRef.current, 
      { opacity: 1, duration: 2 } // Wait duration
    )
    .to(containerRef.current,
      { opacity: 0, scale: 1.2, duration: 0.5 }
    );

  }, [onNext]);

  return (
    <div ref={containerRef} className="glass-panel" style={{
      padding: '3rem',
      borderRadius: 'var(--radius-lg)',
      textAlign: 'center'
    }}>
      <h2 style={{ fontSize: '2.5rem', marginBottom: '1rem', color: 'var(--primary)' }}>
        Round {round} Coming Up
      </h2>
      <p style={{ fontSize: '1.2rem', color: 'var(--text-dim)' }}>
        Get Ready!
      </p>
    </div>
  );
};

export default RoundTransition;
