(function () {
  'use strict';

  // Architectural Dot Matrix — Subtle Cursor Spotlight + Gentle Ambient Drift
  const bg = document.getElementById('dotMatrixBg');
  if (!bg) return;

  const prefersReducedMotion =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(pointer: fine)').matches;

  bg.classList.add('is-ambient');
  if (prefersReducedMotion || !finePointer) return;

  let pending = false;
  let targetX = 0;
  let targetY = 0;
  let idleTimer = null;

  const applyPos = () => {
    pending = false;
    bg.style.setProperty('--mx', `${targetX}px`);
    bg.style.setProperty('--my', `${targetY}px`);
  };

  window.addEventListener('pointermove', (e) => {
    targetX = e.clientX;
    targetY = e.clientY;
    bg.classList.remove('is-ambient');
    if (!pending) {
      pending = true;
      requestAnimationFrame(applyPos);
    }
    clearTimeout(idleTimer);
    idleTimer = setTimeout(() => {
      bg.classList.add('is-ambient');
    }, 3500);
  }, { passive: true });

  document.addEventListener('mouseleave', () => {
    bg.classList.add('is-ambient');
  });
})();
