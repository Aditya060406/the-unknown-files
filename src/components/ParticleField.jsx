import { useEffect, useRef } from 'react';

export default function ParticleField({ intensity = 'normal' }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let rafId = null;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const count = intensity === 'high' ? 68 : 42;
    const particles = Array.from({ length: count }, () => {
      const roll = Math.random();
      // Emerald (Sovereign influence), Silver (Archive), Crimson (Breach)
      const kind = roll < 0.45 ? 'emerald' : roll < 0.85 ? 'silver' : 'crimson';
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.32,
        vy: (Math.random() - 0.5) * 0.28 - 0.05,
        size: Math.random() * 1.8 + 0.6,
        kind,
        alpha: Math.random() * 0.45 + 0.14,
      };
    });

    const onResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', onResize);

    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      // Subtle emerald dimensional rift lines between nearby emerald particles
      for (let i = 0; i < particles.length; i++) {
        const a = particles[i];
        if (a.kind !== 'emerald') continue;
        for (let j = i + 1; j < particles.length; j++) {
          const b = particles[j];
          if (b.kind !== 'emerald') continue;
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 130) {
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = `rgba(16, 185, 129, ${(1 - dist / 130) * 0.12})`;
            ctx.lineWidth = 0.7;
            ctx.stroke();
          }
        }
      }

      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0) p.x = width;
        if (p.x > width) p.x = 0;
        if (p.y < 0) p.y = height;
        if (p.y > height) p.y = 0;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        if (p.kind === 'emerald') {
          ctx.fillStyle = `rgba(16, 185, 129, ${p.alpha})`;
        } else if (p.kind === 'crimson') {
          ctx.fillStyle = `rgba(220, 38, 38, ${p.alpha})`;
        } else {
          ctx.fillStyle = `rgba(203, 213, 225, ${p.alpha * 0.85})`;
        }
        ctx.fill();
      }
      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => {
      window.removeEventListener('resize', onResize);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [intensity]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 opacity-75"
    />
  );
}
