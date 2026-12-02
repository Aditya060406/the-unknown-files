import { X } from 'lucide-react';

export default function HelpModal({ isOpen, onClose, onReplayIntro, deviceMode = 'desktop' }) {
  if (!isOpen) return null;

  const section = 'text-sm leading-relaxed text-ink-2';

  return (
    <div className="scrim" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-label="Guide" onClick={(e) => e.stopPropagation()} className="dialog max-w-xl">
        <div className="panel-head">
          <h3>Guide to case UF-047</h3>
          <button type="button" onClick={onClose} aria-label="Close the guide" className="btn">
            <X />
          </button>
        </div>

        <div className="space-y-4 p-4">
          <ol className={`${section} list-decimal space-y-2 pl-5`}>
            <li>Open the Evidence Room. Inspect items E-01 to E-07 and pick any 3 mysteries to solve.</li>
            <li>Open Personnel. Compare badges, dates and nodes.</li>
            <li>Open all five pages of the Web Archive. Examine the links and the security seal.</li>
            <li>Open the Report. Record a verdict and an explanation for your 3 chosen mysteries.</li>
            <li>Report up to three findings individually. A badge requires a correct verdict and an explanation of the specific discrepancy, not just copied evidence.</li>
          </ol>
          <p className="note">You do not need programs or hacking tools. Read the records and compare them.</p>
          <p className={section}>
            You get 10 points for each correct verdict and 5 more points for a correct explanation across 3 chosen mysteries (45 points max, 3 badges / 300 XP). Winners are ranked by badges achieved and fastest time taken.
          </p>
          <div>
            <h4 className="text-sm font-semibold">Layouts: the site selects one automatically (now: {deviceMode})</h4>
            <ul className={`${section} mt-2 list-disc space-y-2 pl-5`}>
              <li>Mobile: use the bar at the bottom of the screen.</li>
              <li>
                Computer: push <kbd>1</kbd> to <kbd>5</kbd> to change sections. Push <kbd>Esc</kbd> to close a window.
              </li>
              <li>TV: use the arrow keys on the remote control to move between controls.</li>
            </ul>
          </div>
        </div>

        <div className="flex flex-wrap justify-between gap-3 border-t border-line p-4">
          <button
            type="button"
            onClick={() => {
              onClose();
              onReplayIntro();
            }}
            className="btn"
          >
            Replay intro
          </button>
          <button type="button" onClick={onClose} className="btn btn-primary">
            Return to the case
          </button>
        </div>
      </div>
    </div>
  );
}
