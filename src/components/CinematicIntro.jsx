import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  AlertTriangle,
  ArrowRight,
  Headphones,
  Orbit,
  Radio,
  RotateCcw,
  ShieldAlert,
  SkipForward,
  Terminal,
  Volume2,
  VolumeX,
} from 'lucide-react';
import subtitlesData from '../data/subtitles.json';
import { soundEngine } from '../utils/soundEngine';
import DeviceModeControl from './DeviceModeControl';

const DIAG_LINES = [
  'SCANNING MULTIVERSE ANCHOR PARTITION [UF-047] ... FRACTURED',
  'DETECTING UNAUTHORIZED EMERALD RIFT SIGNATURE ... ORIGIN: THE SOVEREIGN',
  'CHECKING ARCHIVAL REALITY CHECKSUMS ... 7 TIMELINE ANOMALIES',
  'OPENING ENCRYPTED COMMAND TRANSMISSION ... READY',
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

    const targetText = 'INITIALIZING UNKNOWN FILES SYSTEM...';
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
    <div className="relative min-h-screen w-full overflow-hidden bg-[#030506] text-slate-100 select-none">
      {/* Persistent scanlines & dimensional grain */}
      <div className="scanlines pointer-events-none fixed inset-0 z-30 opacity-35" />
      <div className="film-grain pointer-events-none fixed inset-0 z-30 opacity-20" />

      {/* Top HUD Bar during active trailer */}
      {phase !== 'gate' && (
        <div className="fixed top-0 left-0 right-0 z-40 flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 bg-black/85 px-4 py-3 backdrop-blur-md sm:px-6">
          <div className="flex items-center gap-3 font-mono-tech text-xs tracking-wider text-slate-300">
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
              className="inline-flex items-center gap-1 rounded border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs text-slate-300 hover:border-slate-500 hover:text-white cursor-pointer"
            >
              <span>← Back</span>
            </button>
            <span className="hidden items-center gap-2 sm:inline-flex">
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>Case UF-047 · Transmission</span>
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <div className="hidden items-center gap-2 rounded border border-slate-700/80 bg-slate-950/90 px-2.5 py-1 sm:flex">
              <span className="font-mono-tech text-[10px] uppercase tracking-wider text-slate-400">
                VOL
              </span>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={muted ? 0 : volume}
                aria-label="Narration volume"
                onChange={(e) => onVolumeChange(parseFloat(e.target.value))}
                className="h-1 w-16 accent-emerald-500 cursor-pointer"
              />
            </div>

            <button
              type="button"
              onClick={() => onToggleMute(!muted)}
              className="inline-flex items-center gap-1.5 rounded border border-slate-700/80 bg-slate-900/90 px-3 py-1.5 font-mono-tech text-xs text-slate-200 transition hover:border-emerald-500/60 cursor-pointer"
            >
              {muted ? (
                <VolumeX className="h-3.5 w-3.5 text-red-400" />
              ) : (
                <Volume2 className="h-3.5 w-3.5 text-emerald-400" />
              )}
              <span className="hidden sm:inline">{muted ? 'AUDIO OFF' : 'AUDIO ON'}</span>
            </button>

            {(phase === 'transmission' || phase === 'reveal') && (
              <button
                type="button"
                onClick={handleReplayNarration}
                className="inline-flex items-center gap-1.5 rounded border border-slate-700/80 bg-slate-900/90 px-3 py-1.5 font-mono-tech text-xs text-slate-200 transition hover:border-emerald-500/60 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">REPLAY</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleSkip}
              className="inline-flex items-center gap-1.5 rounded border border-red-700/70 bg-red-950/50 px-3 py-1.5 font-mono-tech text-xs text-red-200 transition hover:border-red-500 hover:bg-red-900/60 cursor-pointer"
            >
              <span>SKIP INTRO</span>
              <SkipForward className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      <AnimatePresence mode="wait">
        {/* SCENE 0: CLASSIFIED ACCESS GATE */}
        {phase === 'gate' && (
          <motion.div
            key="gate"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.55 } }}
            className="relative flex min-h-screen flex-col items-center justify-center px-4 py-12"
          >
            <div
              className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-25"
              style={{ backgroundImage: "url('/assets/sovereign-silhouette.jpg')" }}
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#030506]/95 via-[#030506]/75 to-[#030506]" />
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(16,185,129,0.14),transparent_60%)]" />

            <div className="sovereign-panel sovereign-pulse relative z-10 w-full max-w-2xl rounded-2xl p-6 sm:p-10">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-4 font-mono-tech text-xs tracking-wider">
                <div className="flex items-center gap-3">
                  {canReturnToDashboard && onReturnToDashboard && (
                    <button
                      type="button"
                      onClick={onReturnToDashboard}
                      className="rounded border border-slate-700 bg-slate-900 px-2.5 py-1 text-slate-300 hover:border-slate-500 hover:text-white cursor-pointer"
                    >
                      ← Back to Case
                    </button>
                  )}
                  <span className="text-slate-400">Digital Investigation Division</span>
                </div>
                <span className="inline-flex items-center gap-2 text-red-400">
                  <span className="h-2 w-2 rounded-full bg-red-500 animate-pulse" />
                  Archive Compromised
                </span>
              </div>

              <div className="py-8 text-center">
                <div className="mx-auto mb-3 inline-flex items-center gap-2 rounded-full border border-emerald-500/40 bg-emerald-950/50 px-3.5 py-1 font-mono-tech text-[10px] tracking-[0.26em] text-emerald-300">
                  <Orbit className="h-3.5 w-3.5 animate-spin" style={{ animationDuration: '12s' }} />
                  <span>MULTIVERSE CONTAINMENT PROTOCOL</span>
                </div>

                <h1 className="metallic-text font-display text-3xl font-bold tracking-[0.14em] sm:text-5xl">
                  THE UNKNOWN FILES
                </h1>
                <p className="mt-2 font-mono-tech text-xs tracking-[0.22em] text-slate-400 sm:text-sm">
                  A DIGITAL INVESTIGATION EXPERIENCE
                </p>

                <div className="my-7 h-px w-full bg-gradient-to-r from-transparent via-emerald-500/50 to-transparent" />

                <p className="font-mono-tech text-lg font-semibold tracking-[0.18em] text-red-500 sm:text-2xl">
                  CLASSIFIED ACCESS ONLY
                </p>
                <p className="mt-1.5 font-mono-tech text-xs tracking-[0.2em] text-slate-400">
                  CASE NO. UF-047 · THREAT ENTITY: THE SOVEREIGN
                </p>
              </div>

              <div className="rounded-xl border border-emerald-800/50 bg-black/65 p-4 sm:p-5">
                <div className="flex items-center gap-2 font-mono-tech text-xs font-semibold tracking-widest text-emerald-400">
                  <Radio className="h-3.5 w-3.5 animate-pulse" />
                  <span>INCOMING TRANSMISSION</span>
                </div>
                <p className="mt-2 font-mono-tech text-sm italic text-slate-200">
                  "If you're seeing this message, the archive has already been compromised..."
                </p>
              </div>

              <div className="mt-6 flex flex-col gap-3">
                <button
                  type="button"
                  onClick={() => handleInitialize(true)}
                  className="group relative flex w-full items-center justify-center gap-3 overflow-hidden rounded-lg border border-emerald-500/70 bg-gradient-to-r from-emerald-950/85 via-emerald-900/45 to-slate-900/90 px-6 py-4 font-mono-tech text-sm font-semibold tracking-[0.22em] text-white transition hover:border-emerald-400 hover:shadow-[0_0_34px_rgba(16,185,129,0.35)] cursor-pointer"
                >
                  <span>INITIALIZE INVESTIGATION</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </button>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1 font-mono-tech text-[11px] tracking-wider text-slate-400">
                  <span className="inline-flex items-center gap-1.5">
                    <Headphones className="h-3.5 w-3.5 text-emerald-400" />
                    HEADPHONES RECOMMENDED · AUDIO EXPERIENCE
                  </span>
                  <div className="flex flex-wrap items-center gap-3">
                    {onDevicePreferenceChange && (
                      <DeviceModeControl
                        preference={devicePreference}
                        activeMode={deviceMode}
                        onChange={onDevicePreferenceChange}
                        isFullscreen={isFullscreen}
                        onToggleFullscreen={onToggleFullscreen}
                        compact
                      />
                    )}
                    <button
                      type="button"
                      onClick={() => handleInitialize(false)}
                      className="text-slate-400 underline-offset-4 hover:text-emerald-300 hover:underline cursor-pointer"
                    >
                      Run muted (subtitles only)
                    </button>
                    <button
                      type="button"
                      onClick={handleSkip}
                      className="text-slate-400 underline-offset-4 hover:text-red-400 hover:underline cursor-pointer"
                    >
                      Skip to Command Centre →
                    </button>
                  </div>
                </div>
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
            className="relative flex min-h-screen flex-col items-center justify-center bg-[#020304] px-6 pt-16"
          >
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(16,185,129,0.08),transparent_55%)]" />
            <div className="relative z-10 w-full max-w-2xl font-mono-tech">
              <div className="mb-6 flex items-center gap-3 text-emerald-400">
                <Terminal className="h-5 w-5" />
                <span className="text-sm tracking-[0.18em] sm:text-base">
                  {typedTitle}
                  <span className="ml-1 inline-block h-4 w-2 bg-emerald-400 animate-pulse shadow-[0_0_8px_#10b981]" />
                </span>
              </div>

              <div className="space-y-2.5 rounded-xl border border-emerald-900/50 bg-[#050908]/90 p-5 text-xs shadow-[0_0_40px_rgba(16,185,129,0.08)] sm:text-sm">
                {DIAG_LINES.slice(0, diagIndex).map((line, i) => (
                  <motion.div
                    key={line}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    className={`flex items-start gap-2 ${
                      line.includes('FRACTURED') || line.includes('ANOMALIES')
                        ? 'text-red-400'
                        : line.includes('SOVEREIGN')
                        ? 'text-emerald-300'
                        : 'text-slate-300'
                    }`}
                  >
                    <span className="text-slate-500">[{String(i + 1).padStart(2, '0')}]</span>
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
            <div className="scan-beam pointer-events-none absolute inset-x-0 h-32 bg-gradient-to-b from-transparent via-emerald-500/25 to-transparent" />

            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="intel-panel-red relative z-10 w-full max-w-xl rounded-2xl p-8 text-center"
            >
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full border border-red-500/70 bg-red-950/75">
                <ShieldAlert className="h-7 w-7 text-red-500 animate-pulse" />
              </div>

              <p className="glitch-text font-mono-tech text-xs tracking-[0.28em] text-emerald-400">
                DIMENSIONAL INTRUSION // SOVEREIGN SIGNATURE
              </p>
              <h2 className="glitch-text mt-3 font-display text-2xl font-bold tracking-wider text-white sm:text-3xl">
                WARNING: UNAUTHORIZED ACCESS DETECTED
              </h2>

              <div className="mt-6 grid grid-cols-1 gap-3 border-t border-red-900/60 pt-5 font-mono-tech text-xs sm:grid-cols-2">
                <div className="rounded border border-red-900/50 bg-black/70 p-3">
                  <span className="block text-slate-400">ARCHIVE STATUS</span>
                  <span className="mt-1 block font-bold tracking-widest text-red-400">
                    COMPROMISED
                  </span>
                </div>
                <div className="rounded border border-emerald-800/50 bg-black/70 p-3">
                  <span className="block text-slate-400">CASE FILE</span>
                  <span className="mt-1 block font-bold tracking-widest text-emerald-300">
                    UF-047 // DOOMSDAY
                  </span>
                </div>
              </div>
            </motion.div>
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

            {/* Emerald rift glow + dark obsidian vignette */}
            <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_center,rgba(16,185,129,0.12),rgba(3,5,6,0.88)_75%)]" />

            <div className="relative z-20 mx-auto mt-4 flex w-full max-w-4xl items-center justify-between rounded-xl border border-emerald-800/50 bg-black/70 px-4 py-2.5 font-mono-tech text-xs backdrop-blur-md">
              <div className="flex items-center gap-2 text-emerald-400">
                <AlertTriangle className="h-4 w-4 animate-pulse" />
                <span>SOVEREIGN RIFT FEED // TRANSMISSION UF-047</span>
              </div>
              <span className="text-slate-300">
                {audioFallbackMode ? 'TEXT TRANSCRIPT SYNC' : 'NARRATOR STREAM ACTIVE'}
              </span>
            </div>

            <div className="relative z-20 my-auto flex flex-col items-center text-center">
              <div className="rounded-full border border-emerald-500/40 bg-black/65 px-5 py-2 font-mono-tech text-[11px] tracking-[0.28em] text-emerald-300 backdrop-blur-sm">
                REALITY INTEGRITY FAILING · 2049
              </div>
              <h2 className="metallic-text mt-4 max-w-2xl font-display text-2xl font-bold tracking-wide sm:text-4xl">
                "Some lies are designed to look like the truth."
              </h2>
            </div>

            <div className="relative z-20 mx-auto w-full max-w-3xl">
              <div className="sovereign-panel rounded-2xl p-5">
                <div className="mb-2 flex items-center justify-between font-mono-tech text-[11px] text-slate-400">
                  <span className="text-emerald-400">COMMAND NARRATION</span>
                  <span>{Math.round(narrationProgress)}%</span>
                </div>
                <p
                  className={`min-h-[3.5rem] text-center font-medium leading-relaxed text-slate-100 ${
                    deviceMode === 'tv' ? 'text-xl sm:text-2xl' : 'text-base sm:text-lg'
                  }`}
                >
                  {currentSub || 'Establishing dimensional voice stream...'}
                </p>
                <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-slate-900">
                  <div
                    className="h-full bg-gradient-to-r from-red-600 via-emerald-500 to-slate-200 transition-all duration-200"
                    style={{ width: `${narrationProgress}%` }}
                  />
                </div>
              </div>
              {narrationEnded && (
                <div className="mt-3 text-center">
                  <button
                    type="button"
                    onClick={() => setPhase('reveal')}
                    className="font-mono-tech text-xs text-emerald-400 underline cursor-pointer"
                  >
                    Proceed to Mission Reveal →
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
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/85 via-black/60 to-black" />

            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.65 }}
              className="sovereign-panel relative z-10 max-w-2xl rounded-2xl p-8 sm:p-12"
            >
              <span className="inline-block rounded border border-red-500/50 bg-red-950/60 px-3.5 py-1 font-mono-tech text-xs tracking-[0.22em] text-red-300">
                STATUS: INVESTIGATION REQUIRED
              </span>

              <h1 className="metallic-text mt-5 font-display text-4xl font-bold tracking-[0.14em] sm:text-5xl">
                THE UNKNOWN FILES
              </h1>
              <p className="mt-2 font-mono-tech text-sm tracking-[0.24em] text-slate-300">
                CASE NO. UF-047 · INCURSION ARCHIVE
              </p>

              <div className="my-6 h-px bg-gradient-to-r from-transparent via-emerald-500/60 to-transparent" />

              <p className="font-mono-tech text-base font-semibold tracking-[0.18em] text-emerald-400 sm:text-lg">
                OBJECTIVE: FIND THE IMPOSTERS.
              </p>
              <p className="mt-3 text-sm leading-relaxed text-slate-300">
                Seven manipulated records bear the hidden trace of <strong className="text-emerald-300">The Sovereign</strong> inside the recovered Helios-Vanguard archive. Enter the Command Centre, inspect every file, and expose what does not belong.
              </p>

              <button
                type="button"
                onClick={() => {
                  soundEngine.playTransition();
                  onComplete();
                }}
                className="mt-8 inline-flex items-center justify-center gap-3 rounded-lg border border-emerald-500/80 bg-emerald-600/20 px-8 py-4 font-mono-tech text-sm font-semibold tracking-[0.2em] text-white transition hover:bg-emerald-600/35 hover:shadow-[0_0_34px_rgba(16,185,129,0.4)] cursor-pointer"
              >
                <span>ENTER THE INVESTIGATION</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
