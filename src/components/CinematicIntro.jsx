import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight,
  Headphones,
  RotateCcw,
  SkipForward,
  Volume2,
  VolumeX,
} from 'lucide-react';
import subtitlesData from '../data/subtitles.json';
import { soundEngine } from '../utils/soundEngine';
import DeviceModeControl from './DeviceModeControl';

const DIAG_LINES = [
  'Check of archive UF-047: damaged',
  'Unauthorized signature found. Source: The Sovereign',
  'Check of record dates: 7 anomalies',
  'Encrypted message: ready',
];

export default function CinematicIntro({
  onComplete,
  muted,
  onToggleMute,
  volume,
  onVolumeChange,
  canReturnToDashboard = false,
  onReturnToDashboard,
  deviceMode = 'desktop',
  devicePreference = 'auto',
  onDevicePreferenceChange,
  isFullscreen = false,
  onToggleFullscreen,
}) {
  // Phases: 'gate' -> 'blackout' -> 'breach' -> 'transmission' -> 'reveal'
  const [phase, setPhase] = useState('gate');
  const [typedTitle, setTypedTitle] = useState('');
  const [diagIndex, setDiagIndex] = useState(0);
  const [currentSub, setCurrentSub] = useState('');
  const [narrationProgress, setNarrationProgress] = useState(0);
  const [narrationEnded, setNarrationEnded] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);
  const [audioFallbackMode, setAudioFallbackMode] = useState(false);

  const audioRef = useRef(null);
  const videoRef = useRef(null);
  const timersRef = useRef([]);
  const fallbackTimerRef = useRef(null);

  const clearAllTimers = () => {
    timersRef.current.forEach((t) => clearTimeout(t));
    timersRef.current = [];
    if (fallbackTimerRef.current) {
      clearInterval(fallbackTimerRef.current);
      fallbackTimerRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      clearAllTimers();
      if (audioRef.current) {
        audioRef.current.pause();
      }
      if (typeof window !== 'undefined' && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.muted = muted;
      audioRef.current.volume = volume;
    }
  }, [muted, volume]);

  const startNarration = (useSound = true) => {
    setNarrationEnded(false);
    setNarrationProgress(0);
    setCurrentSub(subtitlesData.cues[0]?.text || '');

    const startFallbackTicker = () => {
      setAudioFallbackMode(true);
      const startedAt = Date.now();
      const totalMs = (subtitlesData.totalDuration || 41) * 1000;

      if (useSound && !muted && typeof window !== 'undefined' && window.speechSynthesis) {
        try {
          window.speechSynthesis.cancel();
          const fullText = subtitlesData.cues.map((c) => c.text).join(' ');
          const utter = new SpeechSynthesisUtterance(fullText);
          const voices = window.speechSynthesis.getVoices();
          const deepVoice =
            voices.find((v) => /Daniel|Arthur|Aaron|Google UK English Male/i.test(v.name)) ||
            voices.find((v) => v.lang.startsWith('en'));
          if (deepVoice) utter.voice = deepVoice;
          utter.pitch = 0.72;
          utter.rate = 0.9;
          utter.volume = volume;
          window.speechSynthesis.speak(utter);
        } catch {
          // Silent subtitle fallback
        }
      }

      if (fallbackTimerRef.current) clearInterval(fallbackTimerRef.current);
      fallbackTimerRef.current = setInterval(() => {
        const elapsedSec = (Date.now() - startedAt) / 1000;
        const pct = Math.min(100, (elapsedSec / (totalMs / 1000)) * 100);
        setNarrationProgress(pct);
        const cue = subtitlesData.cues.find(
          (c) => elapsedSec >= c.start && elapsedSec <= c.end + 0.6
        );
        if (cue) setCurrentSub(cue.text);
        if (elapsedSec >= totalMs / 1000) {
          clearInterval(fallbackTimerRef.current);
          setNarrationEnded(true);
          soundEngine.playRiftBass();
          setPhase('reveal');
        }
      }, 150);
    };

    const audio = new Audio('/assets/narration.mp3');
    audio.muted = muted || !useSound;
    audio.volume = volume;
    audioRef.current = audio;
    soundEngine.narrationAudio = audio;

    audio.ontimeupdate = () => {
      const t = audio.currentTime;
      const dur = audio.duration || subtitlesData.totalDuration || 42;
      setNarrationProgress(Math.min(100, (t / dur) * 100));
      const cue = subtitlesData.cues.find((c) => t >= c.start && t <= c.end + 0.6);
      if (cue) setCurrentSub(cue.text);
    };

    audio.onended = () => {
      setNarrationProgress(100);
      setNarrationEnded(true);
      soundEngine.playRiftBass();
      timersRef.current.push(setTimeout(() => setPhase('reveal'), 650));
    };

    audio.onerror = () => {
      startFallbackTicker();
    };

    audio.play().catch(() => {
      startFallbackTicker();
    });
  };

  const handleInitialize = (withAudio = true) => {
    clearAllTimers();
    if (withAudio) {
      soundEngine.ensureContext();
      soundEngine.setMuted(false);
      soundEngine.startAmbient();
      soundEngine.playRiftBass();
    } else {
      soundEngine.setMuted(true);
      onToggleMute(true);
    }

    setPhase('blackout');
    setTypedTitle('');
    setDiagIndex(0);

    const targetText = 'Starting The Unknown Files...';
    let idx = 0;
    const typeInterval = setInterval(() => {
      idx += 1;
      setTypedTitle(targetText.slice(0, idx));
      if (idx >= targetText.length) clearInterval(typeInterval);
    }, 45);
    timersRef.current.push(typeInterval);

    DIAG_LINES.forEach((_, i) => {
      timersRef.current.push(
        setTimeout(() => {
          setDiagIndex(i + 1);
          soundEngine.playEmeraldPulse();
        }, 1150 + i * 650)
      );
    });

    // Scene 2: Dimensional Breach & Multiverse Collapse (~4.2s)
    timersRef.current.push(
      setTimeout(() => {
        setPhase('breach');
        soundEngine.playAlert();
        soundEngine.playRiftBass();
      }, 4200)
    );

    // Scene 3 & 4: Sovereign Transmission Video + Voice Narration (~8.2s)
    timersRef.current.push(
      setTimeout(() => {
        setPhase('transmission');
        soundEngine.playTransition();
        startNarration(withAudio);
      }, 8200)
    );
  };

  const handleReplayNarration = () => {
    clearAllTimers();
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    soundEngine.ensureContext();
    soundEngine.playRiftBass();
    setPhase('transmission');
    startNarration(true);
  };

  const handleSkip = () => {
    clearAllTimers();
    if (audioRef.current) {
      audioRef.current.pause();
    }
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    soundEngine.ensureContext();
    soundEngine.startAmbient();
    soundEngine.playTransition();
    onComplete();
  };

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-canvas text-ink select-none">
      {/* Top HUD Bar during active trailer */}
      {phase !== 'gate' && (
        <div className="fixed top-0 left-0 right-0 z-40 flex flex-wrap items-center justify-between gap-3 border-b border-line bg-canvas/90 px-4 py-2 sm:px-6">
          <div className="flex items-center gap-3 text-[13px] text-ink-2">
            <button
              type="button"
              onClick={() => {
                clearAllTimers();
                if (audioRef.current) audioRef.current.pause();
                if (typeof window !== 'undefined' && window.speechSynthesis) {
                  window.speechSynthesis.cancel();
                }
                if (canReturnToDashboard && onReturnToDashboard) {
                  onReturnToDashboard();
                } else {
                  setPhase('gate');
                }
              }}
              className="btn"
            >
              <span>Back</span>
            </button>
            <span className="hidden sm:inline">Case UF-047: introduction</span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <div className="hidden items-center gap-2 px-2 sm:flex">
              <span className="text-[13px] text-ink-3">
                Volume
              </span>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={muted ? 0 : volume}
                aria-label="Narration volume"
                onChange={(e) => onVolumeChange(parseFloat(e.target.value))}
                className="h-1 w-16 accent-white cursor-pointer"
              />
            </div>

            <button
              type="button"
              onClick={() => onToggleMute(!muted)}
              className="btn"
            >
              {muted ? (
                <VolumeX />
              ) : (
                <Volume2 />
              )}
              <span className="hidden sm:inline">{muted ? 'Sound off' : 'Sound on'}</span>
            </button>

            {(phase === 'transmission' || phase === 'reveal') && (
              <button
                type="button"
                onClick={handleReplayNarration}
                className="btn"
              >
                <RotateCcw />
                <span className="hidden sm:inline">Replay</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleSkip}
              className="btn btn-primary"
            >
              <span>Skip intro</span>
              <SkipForward />
            </button>
          </div>
        </div>
      )}

      <AnimatePresence mode="wait">
        {/* SCENE 0: access screen */}
        {phase === 'gate' && (
          <motion.div
            key="gate"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.55 } }}
            className="relative flex min-h-screen flex-col justify-end px-4 py-8 sm:px-12 sm:py-12"
          >
            <div
              className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-60"
              style={{ backgroundImage: "url('/assets/sovereign-silhouette.jpg')" }}
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-canvas via-canvas/70 to-canvas/10" />

            <div className="relative z-10 w-full max-w-xl">
              <p className="text-sm text-ink-2">Digital Investigation Division · Case UF-047</p>
              <h1 className="mt-2 text-4xl font-semibold leading-tight sm:text-6xl">The Unknown Files</h1>
              <p className="mt-4 text-base leading-relaxed text-ink-2">
                An intruder changed records in this archive. Find the records that you cannot trust.
              </p>
              <blockquote className="mt-4 border-l-2 border-line-strong pl-4 font-mono text-sm text-ink-2">
                "If you're seeing this message, the archive has already been compromised..."
              </blockquote>

              <div className="mt-6 flex flex-wrap gap-2">
                <button type="button" onClick={() => handleInitialize(true)} className="btn btn-primary !min-h-11 !px-5">
                  <span>Start with sound</span>
                  <ArrowRight />
                </button>
                <button type="button" onClick={() => handleInitialize(false)} className="btn !min-h-11">
                  Start without sound
                </button>
                <button type="button" onClick={handleSkip} className="btn btn-quiet !min-h-11">
                  Skip intro
                </button>
                {canReturnToDashboard && onReturnToDashboard && (
                  <button type="button" onClick={onReturnToDashboard} className="btn btn-quiet !min-h-11">
                    Return to the case
                  </button>
                )}
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4 text-[13px] text-ink-3">
                <span className="inline-flex items-center gap-2">
                  <Headphones className="h-4 w-4" strokeWidth={1.5} />
                  Use headphones for the best sound
                </span>
                {onDevicePreferenceChange && (
                  <DeviceModeControl
                    preference={devicePreference}
                    activeMode={deviceMode}
                    onChange={onDevicePreferenceChange}
                    isFullscreen={isFullscreen}
                    onToggleFullscreen={onToggleFullscreen}
                  />
                )}
              </div>
            </div>
          </motion.div>
        )}

        {/* SCENE 1: COMPLETE DARKNESS & SYSTEM DIAGNOSTICS */}
        {phase === 'blackout' && (
          <motion.div
            key="blackout"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="relative flex min-h-screen flex-col items-center justify-center bg-canvas px-6 pt-16"
          >
            <div className="relative z-10 w-full max-w-2xl font-mono">
              <p className="mb-4 text-base text-ink">{typedTitle}</p>
              <div className="panel space-y-2 p-4 text-sm">
                {DIAG_LINES.slice(0, diagIndex).map((line, i) => (
                  <motion.div
                    key={line}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className={`flex items-start gap-3 ${
                      line.includes('damaged') || line.includes('anomalies') ? 'text-danger' : 'text-ink-2'
                    }`}
                  >
                    <span className="text-ink-3">{String(i + 1).padStart(2, '0')}</span>
                    <span>{line}</span>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {/* SCENE 2: MULTIVERSE COLLAPSE & SYSTEM BREACH */}
        {phase === 'breach' && (
          <motion.div
            key="breach"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="relative flex min-h-screen flex-col items-center justify-center bg-black px-6 pt-16"
          >
            <motion.div
              initial={{ scale: 1.06 }}
              animate={{ scale: 1 }}
              transition={{ duration: 4, ease: 'easeOut' }}
              className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-40"
              style={{ backgroundImage: "url('/assets/multiverse-collapse.jpg')" }}
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/80 via-black/50 to-black" />

            <div className="panel relative z-10 w-full max-w-xl p-6 sm:p-8">
              <p className="text-sm text-danger">Warning</p>
              <h2 className="mt-2 text-2xl font-semibold sm:text-3xl">Unauthorized access found</h2>
              <dl className="fields -mx-4 mt-4 border-t border-line">
                <div><dt>Archive status</dt><dd>Compromised</dd></div>
                <div><dt>Case file</dt><dd className="font-mono">UF-047</dd></div>
              </dl>
            </div>
          </motion.div>
        )}

        {/* SCENE 3 & 4: SOVEREIGN TRANSMISSION VIDEO + VOICE NARRATION */}
        {phase === 'transmission' && (
          <motion.div
            key="transmission"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="relative flex min-h-screen flex-col justify-between px-4 pt-20 pb-8 sm:px-8"
          >
            {!videoFailed ? (
              <video
                ref={videoRef}
                autoPlay
                loop
                muted
                playsInline
                onError={() => setVideoFailed(true)}
                className="pointer-events-none fixed inset-0 h-full w-full object-cover opacity-65"
              >
                <source src="/assets/intro-transmission.mp4" type="video/mp4" />
              </video>
            ) : (
              <div
                className="pointer-events-none fixed inset-0 bg-cover bg-center opacity-55"
                style={{ backgroundImage: "url('/assets/dimensional-portal.jpg')" }}
              />
            )}

            <div className="pointer-events-none fixed inset-0 bg-gradient-to-t from-canvas via-canvas/30 to-canvas/60" />

            <div className="relative z-20 mx-auto mt-4 flex w-full max-w-3xl items-center justify-between gap-3 text-[13px] text-ink-2">
              <span>Message from The Sovereign</span>
              <span>{audioFallbackMode ? 'Text only' : 'Narration on'}</span>
            </div>

            <div className="relative z-20 my-auto flex flex-col items-center text-center">
              <h2 className="max-w-2xl text-2xl font-semibold leading-snug sm:text-4xl">
                "Some lies are designed to look like the truth."
              </h2>
            </div>

            <div className="relative z-20 mx-auto w-full max-w-3xl">
              <div className="panel !bg-sheet/90 p-4">
                <div className="mb-2 flex items-center justify-between text-xs text-ink-3">
                  <span>Narration</span>
                  <span>{Math.round(narrationProgress)}%</span>
                </div>
                <p
                  className={`min-h-[3.5rem] text-center leading-relaxed ${
                    deviceMode === 'tv' ? 'text-xl sm:text-2xl' : 'text-base sm:text-lg'
                  }`}
                >
                  {currentSub || 'Loading the narration...'}
                </p>
                <div className="mt-3 h-1 w-full overflow-hidden bg-line">
                  <div className="h-full bg-accent" style={{ width: `${narrationProgress}%` }} />
                </div>
              </div>
              {narrationEnded && (
                <div className="mt-3 text-center">
                  <button type="button" onClick={() => setPhase('reveal')} className="btn">
                    <span>Continue</span>
                    <ArrowRight />
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        )}

        {/* SCENE 5: THE SOVEREIGN MISSION REVEAL */}
        {phase === 'reveal' && (
          <motion.div
            key="reveal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="relative flex min-h-screen flex-col items-center justify-center px-6 pt-16 text-center"
          >
            <div
              className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-45"
              style={{ backgroundImage: "url('/assets/sovereign-silhouette.jpg')" }}
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-canvas/80 via-canvas/60 to-canvas" />

            <motion.div
              initial={{ y: 8, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.3 }}
              className="relative z-10 max-w-xl"
            >
              <p className="text-sm text-ink-2">Case UF-047</p>
              <h1 className="mt-2 text-4xl font-semibold leading-tight sm:text-5xl">Find the false records</h1>
              <p className="mt-4 text-base leading-relaxed text-ink-2">
                The Sovereign changed seven records in the Helios-Vanguard archive. Examine each record. Report the items that you cannot trust.
              </p>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playTransition();
                  onComplete();
                }}
                className="btn btn-primary mt-6 !min-h-11 !px-5"
              >
                <span>Open the case</span>
                <ArrowRight />
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
