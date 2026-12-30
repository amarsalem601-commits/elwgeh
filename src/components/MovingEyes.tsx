import React, { useEffect, useRef } from 'react';

const MovingEyes: React.FC = () => {
  const faceRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const face = faceRef.current;
    if (!face) return;

    const eyes = Array.from(face.querySelectorAll<HTMLElement>('.ml-ey-eye'));
    const range = 0.24;

    const movePupils = (event: PointerEvent) => {
      eyes.forEach((eye) => {
        const rect = eye.getBoundingClientRect();
        const dx = event.clientX - (rect.left + rect.width / 2);
        const dy = event.clientY - (rect.top + rect.height / 2);
        const angle = Math.atan2(dy, dx);
        const distance = Math.min(Math.hypot(dx, dy) / 6, rect.width * range);
        const pupil = eye.firstElementChild as HTMLElement | null;
        if (pupil) {
          pupil.style.transform = `translate(${(Math.cos(angle) * distance).toFixed(1)}px, ${(Math.sin(angle) * distance).toFixed(1)}px)`;
        }
      });
    };

    document.addEventListener('pointermove', movePupils);

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let blinkTimer = 0;

    const scheduleBlink = () => {
      if (reduceMotion) return;
      const delay = 2500 + Math.random() * 3500;
      blinkTimer = window.setTimeout(() => {
        face.classList.add('is-blink');
        blinkTimer = window.setTimeout(() => {
          face.classList.remove('is-blink');
          scheduleBlink();
        }, 140);
      }, delay);
    };

    scheduleBlink();

    return () => {
      document.removeEventListener('pointermove', movePupils);
      window.clearTimeout(blinkTimer);
    };
  }, []);

  return (
    <div ref={faceRef} className="ml-ey" aria-hidden="true">
      <span className="ml-ey-eye"><span className="ml-ey-pupil" /></span>
      <span className="ml-ey-eye"><span className="ml-ey-pupil" /></span>
    </div>
  );
};

export default MovingEyes;
