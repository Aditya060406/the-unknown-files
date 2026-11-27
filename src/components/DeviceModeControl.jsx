import { Maximize2, Minimize2, Monitor, Smartphone, Tv, Sparkles } from 'lucide-react';
import { soundEngine } from '../utils/soundEngine';

const MODES = [
  { id: 'auto', label: 'Auto', icon: Sparkles },
  { id: 'mobile', label: 'Mobile', icon: Smartphone },
  { id: 'desktop', label: 'PC', icon: Monitor },
  { id: 'tv', label: 'TV', icon: Tv },
];

export default function DeviceModeControl({
  preference,
  activeMode,
  onChange,
  isFullscreen,
  onToggleFullscreen,
  compact = false,
}) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <div
        role="group"
        aria-label="Display mode selector"
        className="inline-flex items-center rounded-md border border-slate-800 bg-[#0b0e14] p-0.5"
      >
        {MODES.map((m) => {
          const Icon = m.icon;
          const selected = preference === m.id;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onChange(m.id);
              }}
              title={
                m.id === 'auto'
                  ? `Auto-detected: ${activeMode.toUpperCase()}`
                  : `Switch to ${m.label} layout`
              }
              className={`inline-flex items-center gap-1 rounded px-2 py-1 font-mono-tech text-[11px] transition cursor-pointer ${
                selected
                  ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-700/60'
                  : 'text-slate-400 hover:text-slate-200 border border-transparent'
              }`}
            >
              <Icon className="h-3 w-3" />
              {(!compact || selected) && <span>{m.label}</span>}
            </button>
          );
        })}
      </div>

      {onToggleFullscreen && (
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            onToggleFullscreen();
          }}
          title={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen (TV / Cinema)'}
          className="inline-flex items-center gap-1 rounded-md border border-slate-800 bg-[#101319] px-2.5 py-1.5 font-mono-tech text-xs text-slate-300 hover:border-slate-600 hover:text-white cursor-pointer"
        >
          {isFullscreen ? (
            <Minimize2 className="h-3.5 w-3.5 text-emerald-400" />
          ) : (
            <Maximize2 className="h-3.5 w-3.5" />
          )}
          <span className="hidden xl:inline">{isFullscreen ? 'Exit' : 'Fullscreen'}</span>
        </button>
      )}
    </div>
  );
}
