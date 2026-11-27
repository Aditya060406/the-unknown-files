import { Maximize2, Minimize2, Monitor, Smartphone, Tv, ScanLine } from 'lucide-react';
import { soundEngine } from '../utils/soundEngine';

const MODES = [
  { id: 'auto', label: 'Auto', icon: ScanLine },
  { id: 'mobile', label: 'Mobile', icon: Smartphone },
  { id: 'desktop', label: 'Computer', icon: Monitor },
  { id: 'tv', label: 'TV', icon: Tv },
];

export default function DeviceModeControl({
  preference,
  activeMode,
  onChange,
  isFullscreen,
  onToggleFullscreen,
}) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <div
        role="group"
        aria-label="Display mode"
        className="inline-flex rounded border border-line-strong p-0.5"
      >
        {MODES.map((m) => {
          const Icon = m.icon;
          const selected = preference === m.id;
          const label =
            m.id === 'auto' ? `Automatic layout (now: ${activeMode})` : `${m.label} layout`;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onChange(m.id);
              }}
              title={label}
              aria-label={label}
              aria-pressed={selected}
              className={`flex h-7 w-8 items-center justify-center rounded-sm cursor-pointer ${
                selected ? 'bg-selected text-ink' : 'text-ink-3 hover:text-ink'
              }`}
            >
              <Icon className="h-4 w-4" strokeWidth={1.5} />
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
          title={isFullscreen ? 'Exit full screen' : 'Show full screen'}
          aria-label={isFullscreen ? 'Exit full screen' : 'Show full screen'}
          className="btn btn-quiet"
        >
          {isFullscreen ? <Minimize2 /> : <Maximize2 />}
        </button>
      )}
    </div>
  );
}
