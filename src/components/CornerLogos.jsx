export default function CornerLogos({ className = '' }) {
  return (
    <div
      className={`inline-flex items-center gap-3 rounded-lg border border-line/70 bg-sheet/80 px-3 py-1.5 backdrop-blur-sm ${className}`}
      aria-label="Event and partner logos"
    >
      <img
        src="/assets/logo-epoch.png"
        alt="EPOCH 5.0"
        className="h-6 w-auto object-contain sm:h-7 select-none"
        draggable={false}
      />
      <span className="h-5 w-px bg-line-strong/70" aria-hidden="true" />
      <img
        src="/assets/logo-github.png"
        alt="GitHub"
        className="h-7 w-auto object-contain sm:h-8 select-none"
        draggable={false}
      />
    </div>
  );
}
