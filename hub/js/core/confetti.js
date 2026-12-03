import { audio } from './audio.js';

const COLORS = ['#FF6B81', '#FFA36B', '#FFD966', '#8CE99A', '#74C0FC', '#C084FC'];

/** A short confetti burst on a full-viewport canvas overlay — purely decorative, self-cleaning. */
export function burstConfetti(durationMs = 1400) {
  const canvas = document.createElement('canvas');
  canvas.className = 'confetti-canvas';
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  document.body.appendChild(canvas);
  const ctx = canvas.getContext('2d');

  const pieces = Array.from({ length: 60 }, () => ({
    x: Math.random() * canvas.width,
    y: -20 - Math.random() * canvas.height * 0.4,
    size: 6 + Math.random() * 8,
    color: COLORS[Math.floor(Math.random() * COLORS.length)],
    vy: 2 + Math.random() * 3,
    vx: -1.5 + Math.random() * 3,
    rotation: Math.random() * Math.PI * 2,
    vr: -0.2 + Math.random() * 0.4,
  }));

  const start = performance.now();
  let frameId;

  function frame(now) {
    const elapsed = now - start;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (const p of pieces) {
      p.x += p.vx;
      p.y += p.vy;
      p.rotation += p.vr;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
      ctx.restore();
    }
    if (elapsed < durationMs) {
      frameId = requestAnimationFrame(frame);
    } else {
      cancelAnimationFrame(frameId);
      canvas.remove();
    }
  }
  frameId = requestAnimationFrame(frame);

  return () => {
    cancelAnimationFrame(frameId);
    canvas.remove();
  };
}

/**
 * The shared "every round ends happy" celebration: confetti + success chime
 * + a big friendly emoji, auto-dismissing. No fail states — every game calls
 * this the same way regardless of how the round went.
 */
export function celebrate({ emoji = '🎉', durationMs = 1800 } = {}) {
  const overlay = document.createElement('div');
  overlay.className = 'celebration-overlay';
  overlay.innerHTML = `<div class="celebration-emoji">${emoji}</div>`;
  document.body.appendChild(overlay);

  audio.playSuccess();
  const stopConfetti = burstConfetti(durationMs);

  const timer = setTimeout(() => overlay.remove(), durationMs);

  return () => {
    clearTimeout(timer);
    stopConfetti();
    overlay.remove();
  };
}
