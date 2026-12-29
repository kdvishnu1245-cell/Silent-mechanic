/**
 * AudioManager synthesizes background music, repair sounds, and detection alerts
 * using the Web Audio API (no external audio files required).
 */
class AudioManager {
  constructor() {
    this.ctx = null;
    this.musicInterval = null;
    this.musicPlaying = false;
    this.muted = false;
    this.step = 0;
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.muted) {
      this.stopMusic();
    } else {
      this.startMusic();
    }
    return this.muted;
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  playTone(freq, duration, type = 'sine', volume = 0.08, slideTo = null) {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    }

    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  startMusic() {
    if (this.muted) return;
    this.init();
    if (this.musicPlaying || !this.ctx) return;
    this.musicPlaying = true;
    const bassNotes = [55, 55, 65.41, 49, 55, 55, 73.42, 61.74];

    this.musicInterval = setInterval(() => {
      if (!this.musicPlaying || !this.ctx || this.ctx.state !== 'running') return;
      const freq = bassNotes[this.step % bassNotes.length];
      this.playTone(freq, 0.35, 'triangle', 0.045);
      this.step += 1;
    }, 420);
  }

  stopMusic() {
    this.musicPlaying = false;
    if (this.musicInterval) {
      clearInterval(this.musicInterval);
      this.musicInterval = null;
    }
  }

  playRepairTick() {
    this.init();
    this.playTone(420 + Math.random() * 80, 0.06, 'square', 0.03);
  }

  playStageComplete() {
    this.init();
    this.playTone(523.25, 0.12, 'sine', 0.08, 659.25);
  }

  playMachineRepaired() {
    this.init();
    this.playTone(523.25, 0.12, 'triangle', 0.09);
    setTimeout(() => this.playTone(659.25, 0.12, 'triangle', 0.09), 90);
    setTimeout(() => this.playTone(783.99, 0.22, 'triangle', 0.1), 180);
  }

  playAlert() {
    this.init();
    this.playTone(880, 0.12, 'sawtooth', 0.07);
    setTimeout(() => this.playTone(660, 0.16, 'sawtooth', 0.07), 120);
  }

  playGameOver() {
    this.init();
    this.playTone(220, 0.45, 'sawtooth', 0.09, 65);
  }
}
