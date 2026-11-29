// Sound effects and background audio. Nothing plays before the player clicks or presses a key.

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.volume = 0.8;
    this.ambientAudio = null;
    this.narrationAudio = null;
    this.unlocked = false;
  }

  ensureContext() {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    this.unlocked = true;
    return this.ctx;
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
    if (this.ambientAudio) {
      this.ambientAudio.muted = this.muted;
    }
    if (this.narrationAudio) {
      this.narrationAudio.muted = this.muted;
    }
    if (this.muted && typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
  }

  setVolume(vol) {
    this.volume = Math.max(0, Math.min(1, Number(vol)));
    if (this.ambientAudio) {
      this.ambientAudio.volume = this.volume * 0.34;
    }
    if (this.narrationAudio) {
      this.narrationAudio.volume = this.volume;
    }
  }

  startAmbient() {
    if (!this.unlocked) return;
    if (!this.ambientAudio && typeof Audio !== 'undefined') {
      this.ambientAudio = new Audio('/assets/ambient-drone.mp3');
      this.ambientAudio.loop = true;
      this.ambientAudio.volume = this.volume * 0.34;
      this.ambientAudio.muted = this.muted;
    }
    if (this.ambientAudio && this.ambientAudio.paused) {
      this.ambientAudio.play().catch(() => {});
    }
  }

  playTone({ freq = 440, type = 'sine', duration = 0.08, gain = 0.06, slideTo = null }) {
    if (this.muted || !this.unlocked) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + duration);
    }

    const scaledGain = gain * this.volume;
    g.gain.setValueAtTime(0.0001, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0001, scaledGain), ctx.currentTime + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);

    osc.connect(g);
    g.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration + 0.02);
  }

  playClick() {
    this.playTone({ freq: 860, slideTo: 480, type: 'triangle', duration: 0.045, gain: 0.045 });
  }

  playTransition() {
    this.playTone({ freq: 145, slideTo: 290, type: 'sine', duration: 0.22, gain: 0.06 });
  }

  playRiftBass() {
    this.playTone({ freq: 68, slideTo: 36, type: 'sawtooth', duration: 0.85, gain: 0.09 });
    this.playTone({ freq: 102, slideTo: 54, type: 'sine', duration: 0.9, gain: 0.1 });
  }

  playEmeraldPulse() {
    this.playTone({ freq: 220, slideTo: 330, type: 'sine', duration: 0.35, gain: 0.05 });
  }

  playAlert() {
    this.playTone({ freq: 490, slideTo: 340, type: 'sawtooth', duration: 0.16, gain: 0.055 });
    setTimeout(() => {
      this.playTone({ freq: 490, slideTo: 340, type: 'sawtooth', duration: 0.16, gain: 0.055 });
    }, 180);
  }

  playSuccess() {
    this.playTone({ freq: 392, type: 'sine', duration: 0.14, gain: 0.055 });
    setTimeout(() => {
      this.playTone({ freq: 587.33, type: 'sine', duration: 0.22, gain: 0.06 });
    }, 110);
  }

  playAchievement() {
    this.playTone({ freq: 330, type: 'triangle', duration: 0.12, gain: 0.05 });
    setTimeout(() => {
      this.playTone({ freq: 440, type: 'sine', duration: 0.14, gain: 0.055 });
    }, 95);
    setTimeout(() => {
      this.playTone({ freq: 659.25, type: 'sine', duration: 0.28, gain: 0.065 });
    }, 190);
  }

  playDoomsdayActivation() {
    this.playRiftBass();
    setTimeout(() => {
      this.playTone({ freq: 293.66, type: 'sine', duration: 0.25, gain: 0.06 });
    }, 180);
    setTimeout(() => {
      this.playTone({ freq: 440, type: 'sine', duration: 0.4, gain: 0.07 });
    }, 360);
  }
}

export const soundEngine = new SoundEngine();
