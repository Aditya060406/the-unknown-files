import { useEffect, useState } from 'react';

function detectAutoDevice() {
  if (typeof window === 'undefined') return 'desktop';
  const w = window.innerWidth;
  const ua = navigator.userAgent || '';
  const isTvUa = /SMART-TV|SmartTV|GoogleTV|AppleTV|Tizen|Web0S|BRAVIA|AFT|Roku|Xbox|PlayStation/i.test(
    ua
  );
  // Only a TV browser gets TV mode. A large computer screen must not.
  if (isTvUa) return 'tv';
  if (w < 640) return 'mobile';
  return 'desktop';
}

export function useDeviceMode() {
  const [activeMode, setActiveMode] = useState(detectAutoDevice);

  useEffect(() => {
    const onResize = () => setActiveMode(detectAutoDevice());
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  return { activeMode };
}

// Spatial focus navigation helper for Smart TV remotes / arrow keys
export function moveFocusSpatially(direction) {
  if (typeof document === 'undefined') return;
  const focusables = Array.from(
    document.querySelectorAll(
      'button:not(:disabled), [href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])'
    )
  ).filter((el) => {
    const rect = el.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0 && rect.bottom >= 0 && rect.top <= window.innerHeight * 2;
  });

  if (focusables.length === 0) return;
  const current = document.activeElement;
  const idx = focusables.indexOf(current);
  if (idx === -1) {
    focusables[0].focus();
    return;
  }

  const curRect = current.getBoundingClientRect();
  const cx = curRect.left + curRect.width / 2;
  const cy = curRect.top + curRect.height / 2;

  let best = null;
  let bestScore = Infinity;

  for (const el of focusables) {
    if (el === current) continue;
    const r = el.getBoundingClientRect();
    const tx = r.left + r.width / 2;
    const ty = r.top + r.height / 2;
    const dx = tx - cx;
    const dy = ty - cy;

    if (direction === 'ArrowRight' && dx <= 10) continue;
    if (direction === 'ArrowLeft' && dx >= -10) continue;
    if (direction === 'ArrowDown' && dy <= 10) continue;
    if (direction === 'ArrowUp' && dy >= -10) continue;

    const primary =
      direction === 'ArrowLeft' || direction === 'ArrowRight' ? Math.abs(dx) : Math.abs(dy);
    const secondary =
      direction === 'ArrowLeft' || direction === 'ArrowRight' ? Math.abs(dy) : Math.abs(dx);
    const score = primary + secondary * 2.2;
    if (score < bestScore) {
      bestScore = score;
      best = el;
    }
  }

  if (best) {
    best.focus();
    best.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
}
