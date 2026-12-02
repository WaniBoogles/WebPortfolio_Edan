(function () {
  'use strict';

  // Organized IT Trace Lines Background — HiDPI-scaled, visibility-aware, zero idle 60fps burn
  const canvas = document.getElementById('itLinesCanvas');
  const prefersReducedMotion =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!canvas || prefersReducedMotion) return;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let traces = [];
  let width = 0;
  let height = 0;
  let rafId = null;
  let stepTimer = null;
  let animStart = 0;
  let resizeTimer = null;

  const STEP_INTERVAL_MS = 3000;
  const GLIDE_DURATION_MS = 900;

  const buildTraces = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const rows = Math.max(6, Math.floor(height / 110));
    traces = [];
    for (let i = 0; i < rows; i += 1) {
      const y = 70 + i * 110;
      const bendX = Math.floor((0.2 + ((i * 37) % 60) / 100) * width);
      const drop = i % 2 === 0 ? 22 : -22;
      traces.push({ y, bendX, drop, phase: (i * 0.25) % 1 });
    }
    renderFrame(1);
  };

  const renderFrame = (stepProgress) => {
    ctx.clearRect(0, 0, width, height);

    for (let idx = 0; idx < traces.length; idx += 1) {
      const t = traces[idx];

      ctx.beginPath();
      ctx.moveTo(0, t.y);
      ctx.lineTo(t.bendX, t.y);
      ctx.lineTo(t.bendX + 24, t.y + t.drop);
      ctx.lineTo(width, t.y + t.drop);
      ctx.strokeStyle = 'rgba(139, 92, 246, 0.08)';
      ctx.lineWidth = 1;
      ctx.stroke();

      const segLen = 95;
      const travel = (t.phase + stepProgress * 0.34) % 1;
      const px = travel * (width + segLen) - segLen;
      const py = px > t.bendX + 24 ? t.y + t.drop : t.y;

      const grad = ctx.createLinearGradient(px, py, px + segLen, py);
      grad.addColorStop(0, 'rgba(168, 85, 247, 0)');
      grad.addColorStop(0.5, 'rgba(192, 132, 252, 0.32)');
      grad.addColorStop(1, 'rgba(168, 85, 247, 0)');

      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px + segLen, py);
      ctx.strokeStyle = grad;
      ctx.lineWidth = 1.6;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(t.bendX, t.y, 2, 0, Math.PI * 2);
      ctx.fillStyle = idx % 2 === 0 ? 'rgba(168, 85, 247, 0.25)' : 'rgba(192, 132, 252, 0.18)';
      ctx.fill();
    }
  };

  const stopLoops = () => {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    if (stepTimer !== null) {
      clearTimeout(stepTimer);
      stepTimer = null;
    }
  };

  const animateGlide = (now) => {
    if (document.hidden) {
      rafId = null;
      return;
    }
    const progress = Math.min(1, (now - animStart) / GLIDE_DURATION_MS);
    renderFrame(progress);
    if (progress < 1) {
      rafId = requestAnimationFrame(animateGlide);
    } else {
      rafId = null;
      traces.forEach((t) => {
        t.phase = (t.phase + 0.34) % 1;
      });
      scheduleNextStep();
    }
  };

  const scheduleNextStep = () => {
    if (document.hidden) return;
    stepTimer = setTimeout(() => {
      stepTimer = null;
      if (document.hidden) return;
      animStart = performance.now();
      rafId = requestAnimationFrame(animateGlide);
    }, STEP_INTERVAL_MS - GLIDE_DURATION_MS);
  };

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      stopLoops();
    } else {
      scheduleNextStep();
    }
  });

  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(buildTraces, 150);
  });

  buildTraces();
  scheduleNextStep();
})();
