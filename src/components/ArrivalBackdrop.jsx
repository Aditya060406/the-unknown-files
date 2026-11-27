import { useRef } from 'react';

// The figure forms out of grain from ARRIVE, then the shot holds from HOLD to the end.
const ARRIVE = 19.4;
const HOLD = 22;

export default function ArrivalBackdrop() {
  const ref = useRef(null);
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const seek = (t) => {
    const v = ref.current;
    if (!v) return;
    v.currentTime = t;
    v.play().catch(() => {});
  };

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      {still ? (
        <img src="/assets/arrival-frame.jpg" alt="" className="gate-shot" />
      ) : (
        <video
          ref={ref}
          src="/assets/intro-transmission.mp4"
          muted
          playsInline
          preload="auto"
          onLoadedMetadata={() => seek(ARRIVE)}
          onEnded={() => seek(HOLD)}
          className="gate-shot"
        />
      )}
      <div className="gate-flicker" />
      <div className="gate-shade" />
      <div className="gate-grain" />
    </div>
  );
}
