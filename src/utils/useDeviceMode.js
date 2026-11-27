import { useCallback, useEffect, useMemo, useState } from 'react';

const STORAGE_KEY = 'uf047_device_mode';

function detectAutoDevice() {
  if (typeof window === 'undefined') return 'desktop';
  const w = window.innerWidth;
  const h = window.innerHeight;
  const ua = navigator.userAgent || '';
  const isTvUa = /SMART-TV|SmartTV|GoogleTV|AppleTV|Tizen|Web0S|BRAVIA|AFT|Roku|Xbox|PlayStation/i.test(
    ua
  );
  if (isTvUa || (w >= 1750 && h >= 900)) return 'tv';
  if (w < 640) return 'mobile';
  return 'desktop';
}

export function useDeviceMode() {
  const [preference, setPreference] = useState(() => {
    if (typeof window === 'undefined') return 'auto';
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved && ['auto', 'mobile', 'desktop', 'tv'].includes(saved)) {
        return saved;
      }
    } catch {
      // Ignore storage restrictions
    }
    return 'auto';
  });

  const [autoDetected, setAutoDetected] = useState(detectAutoDevice);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    const onResize = () => setAutoDetected(detectAutoDevice());
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const setDevicePreference = useCallback((mode) => {
    setPreference(mode);
    try {
      localStorage.setItem(STORAGE_KEY, mode);
    } catch {
      // Ignore storage restrictions
    }
  }, []);

  const activeMode = useMemo(
    () => (preference === 'auto' ? autoDetected : preference),
    [preference, autoDetected]
  );

  const toggleFullscreen = useCallback(async () => {
    if (typeof document === 'undefined') return;
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen?.();
      } else {
        await document.exitFullscreen?.();
      }
    } catch {
      // Browser may block fullscreen outside direct user gesture
    }
  }, []);

  return {
    preference,
    activeMode,
    autoDetected,
    setDevicePreference,
    isFullscreen,
    toggleFullscreen,
  };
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
