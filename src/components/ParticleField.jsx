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

    const count = intensity === 'high' ? 28 : 14;
    const particles = Array.from({ length: count }, () => {
      const roll = Math.random();
      const kind = roll < 0.4 ? 'emerald' : roll < 0.88 ? 'silver' : 'crimson';
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.16,
        vy: (Math.random() - 0.5) * 0.14 - 0.03,
        size: Math.random() * 1.2 + 0.5,
        kind,
        alpha: Math.random() * 0.22 + 0.08,
      };
    });

    const onResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', onResize);

    const draw = () => {
      ctx.clearRect(0, 0, width, height);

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
          ctx.fillStyle = `rgba(203, 213, 225, ${p.alpha * 0.7})`;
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
      className={`pointer-events-none fixed inset-0 z-0 ${
        intensity === 'high' ? 'opacity-45' : 'opacity-25'
      }`}
    />
  );
}
