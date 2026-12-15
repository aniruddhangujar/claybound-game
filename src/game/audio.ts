/**
 * Handcrafted Web Audio API synthesizer for CLAYBOUND.
 * Provides 3 chapter-specific melodies, gentle nature ambience beds,
 * and cooldown-throttled stop-motion sound effects governed by a single mute bus.
 */

export type ChapterAudioTheme = 'hollow' | 'terrace' | 'starlight';

interface ThemeScore {
  stepMs: number;
  melody: (number | null)[];
  bass: (number | null)[];
  voice: 'marimba' | 'flute' | 'celesta';
}

const CHAPTER_SCORES: Record<ChapterAudioTheme, ThemeScore> = {
  // Chapter 1 — Whispering Hollow: sunny D-major marimba folk waltz
  hollow: {
    stepMs: 290,
    voice: 'marimba',
    melody: [
      587.33, null, 659.25, 739.99, 880.0, null, 739.99, 659.25,
      587.33, null, 493.88, 587.33, 440.0, null, null, null,
      587.33, null, 739.99, 880.0, 987.77, null, 880.0, 739.99,
      659.25, null, 587.33, 493.88, 587.33, null, null, null,
    ],
    bass: [
      146.83, null, null, null, 220.0, null, null, null,
      196.0, null, null, null, 146.83, null, null, null,
      123.47, null, null, null, 196.0, null, null, null,
      164.81, null, 220.0, null, 146.83, null, null, null,
    ],
  },
  // Chapter 2 — Toadstool Terrace: playful bouncy G-major wooden flute & pizzicato
  terrace: {
    stepMs: 255,
    voice: 'flute',
    melody: [
      392.0, 493.88, 587.33, null, 659.25, null, 587.33, 493.88,
      523.25, null, 587.33, 659.25, 783.99, null, null, null,
      880.0, null, 783.99, 659.25, 587.33, null, 493.88, 587.33,
      523.25, 493.88, 440.0, null, 392.0, null, null, null,
    ],
    bass: [
      196.0, null, 146.83, null, 196.0, null, 146.83, null,
      130.81, null, 196.0, null, 146.83, null, null, null,
      164.81, null, 196.0, null, 146.83, null, 196.0, null,
      130.81, null, 146.83, null, 196.0, null, null, null,
    ],
  },
  // Chapter 3 — Starlight Hollow: dreamy E-minor / G-major celesta music-box lullaby
  starlight: {
    stepMs: 330,
    voice: 'celesta',
    melody: [
      659.25, null, 783.99, null, 987.77, null, 880.0, 783.99,
      739.99, null, 659.25, null, 587.33, null, null, null,
      659.25, null, 783.99, 987.77, 1174.66, null, 987.77, null,
      880.0, null, 739.99, 659.25, 659.25, null, null, null,
    ],
    bass: [
      164.81, null, null, null, 196.0, null, null, null,
      146.83, null, null, null, 123.47, null, null, null,
      130.81, null, null, null, 196.0, null, null, null,
      146.83, null, 123.47, null, 164.81, null, null, null,
    ],
  },
};

class ClayAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private ambienceGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private muted = false;
  private musicRunning = false;
  private musicPaused = false;
  private musicTimer: number | null = null;
  private ambienceTimer: number | null = null;
  private stepIndex = 0;
  private activeTheme: ChapterAudioTheme = 'hollow';
  private gestureUnlocked = false;
  private gestureListenerAttached = false;
  private sfxCooldowns = new Map<string, number>();

  private canPlaySfx(key: string, minIntervalMs: number): boolean {
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    const last = this.sfxCooldowns.get(key) ?? -Infinity;
    if (now - last < minIntervalMs) return false;
    this.sfxCooldowns.set(key, now);
    return true;
  }

  private attachGestureListeners(): void {
    if (this.gestureListenerAttached || typeof window === 'undefined') return;
    this.gestureListenerAttached = true;
    const onGesture = () => {
      this.gestureUnlocked = true;
      this.ensureContext();
      window.removeEventListener('pointerdown', onGesture);
      window.removeEventListener('keydown', onGesture);
    };
    window.addEventListener('pointerdown', onGesture, { passive: true });
    window.addEventListener('keydown', onGesture, { passive: true });
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    this.attachGestureListeners();
    if (!this.gestureUnlocked) return null;

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.72;
      this.masterGain.connect(this.ctx.destination);

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = 0.22;
      this.musicGain.connect(this.masterGain);

      this.ambienceGain = this.ctx.createGain();
      this.ambienceGain.gain.value = 0.14;
      this.ambienceGain.connect(this.masterGain);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = 0.65;
      this.sfxGain.connect(this.masterGain);
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {
        // Ignore browser resume rejection
      });
    }
    return this.ctx;
  }

  public unlock(fromUserGesture = false): void {
    if (fromUserGesture) {
      this.gestureUnlocked = true;
    }
    this.ensureContext();
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.72, this.ctx.currentTime, 0.04);
    }
  }

  public toggleMute(): boolean {
    this.gestureUnlocked = true;
    this.setMuted(!this.muted);
    if (!this.muted) {
      this.playUiClick();
    }
    return this.muted;
  }

  public setChapterTheme(theme: ChapterAudioTheme): void {
    if (this.activeTheme === theme) return;
    this.activeTheme = theme;
    this.stepIndex = 0;
  }

  public startMusic(theme?: ChapterAudioTheme): void {
    if (theme) {
      this.setChapterTheme(theme);
    }
    this.musicPaused = false;
    if (this.musicRunning) return;
    this.attachGestureListeners();
    this.ensureContext();
    this.musicRunning = true;
    this.scheduleNextBeat();
    this.scheduleNextAmbience();
  }

  public pauseMusic(): void {
    this.musicPaused = true;
  }

  public resumeMusic(): void {
    this.musicPaused = false;
    if (!this.musicRunning) {
      this.startMusic();
    }
  }

  public stopMusic(): void {
    this.musicRunning = false;
    this.musicPaused = false;
    if (this.musicTimer !== null) {
      window.clearTimeout(this.musicTimer);
      this.musicTimer = null;
    }
    if (this.ambienceTimer !== null) {
      window.clearTimeout(this.ambienceTimer);
      this.ambienceTimer = null;
    }
  }

  private scheduleNextBeat(): void {
    if (!this.musicRunning) return;
    const score = CHAPTER_SCORES[this.activeTheme];
    if (!this.musicPaused && !this.muted && this.ctx && this.ctx.state === 'running') {
      const idx = this.stepIndex % score.melody.length;
      const mel = score.melody[idx];
      const bass = score.bass[idx];
      if (mel) {
        if (score.voice === 'celesta') {
          this.playCelestaNote(mel, 0.56, 0.22, this.musicGain);
        } else if (score.voice === 'flute') {
          this.playFluteNote(mel, 0.28, 0.21, this.musicGain);
        } else {
          this.playMarimbaNote(mel, 0.36, 0.25, this.musicGain);
        }
      }
      if (bass) {
        this.playWarmPluck(bass, 0.65, 0.25, this.musicGain);
      }
      this.stepIndex++;
    }
    this.musicTimer = window.setTimeout(() => this.scheduleNextBeat(), score.stepMs);
  }

  private scheduleNextAmbience(): void {
    if (!this.musicRunning) return;
    if (!this.musicPaused && !this.muted && this.ctx && this.ctx.state === 'running') {
      this.playAmbientCue(this.activeTheme);
    }
    const delayMs = 2400 + Math.random() * 2600;
    this.ambienceTimer = window.setTimeout(() => this.scheduleNextAmbience(), delayMs);
  }

  private playAmbientCue(theme: ChapterAudioTheme): void {
    const ctx = this.ctx;
    const target = this.ambienceGain;
    if (!ctx || !target) return;
    const now = ctx.currentTime;

    if (theme === 'hollow') {
      // Gentle daytime forest songbird two-note chirp
      const base = 1650 + Math.random() * 480;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(base, now);
      osc.frequency.exponentialRampToValueAtTime(base * 1.24, now + 0.08);
      osc.frequency.exponentialRampToValueAtTime(base * 0.96, now + 0.16);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.18, now + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.2);
      osc.connect(gain);
      gain.connect(target);
      osc.start(now);
      osc.stop(now + 0.22);
    } else if (theme === 'terrace') {
      // Soft babbling creek water droplet / toadstool brook shimmer
      const f = 540 + Math.random() * 340;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now);
      osc.frequency.exponentialRampToValueAtTime(f * 1.48, now + 0.11);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.16, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
      osc.connect(gain);
      gain.connect(target);
      osc.start(now);
      osc.stop(now + 0.16);
    } else {
      // Soft twilight cricket pulse & distant star chime
      const f = 2650 + Math.random() * 260;
      for (let i = 0; i < 3; i++) {
        const t = now + i * 0.065;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, t);
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.linearRampToValueAtTime(0.08, t + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
        osc.connect(gain);
        gain.connect(target);
        osc.start(t);
        osc.stop(t + 0.055);
      }
    }
  }

  private playMarimbaNote(
    freq: number,
    duration: number,
    volume: number,
    target: AudioNode | null
  ): void {
    const ctx = this.ctx;
    if (!ctx || !target) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const overtone = ctx.createOscillator();
    const gain = ctx.createGain();
    const overGain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(freq * 4, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    overGain.gain.setValueAtTime(0.0001, now);
    overGain.gain.linearRampToValueAtTime(volume * 0.16, now + 0.008);
    overGain.gain.exponentialRampToValueAtTime(0.0001, now + duration * 0.32);

    osc.connect(gain);
    overtone.connect(overGain);
    overGain.connect(gain);
    gain.connect(target);

    osc.start(now);
    overtone.start(now);
    osc.stop(now + duration + 0.02);
    overtone.stop(now + duration * 0.36);
  }

  private playFluteNote(
    freq: number,
    duration: number,
    volume: number,
    target: AudioNode | null
  ): void {
    const ctx = this.ctx;
    if (!ctx || !target) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(freq * 2.4, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.024);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(target);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  private playCelestaNote(
    freq: number,
    duration: number,
    volume: number,
    target: AudioNode | null
  ): void {
    const ctx = this.ctx;
    if (!ctx || !target) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const bell = ctx.createOscillator();
    const gain = ctx.createGain();
    const bellGain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    bell.type = 'sine';
    bell.frequency.setValueAtTime(freq * 2, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    bellGain.gain.setValueAtTime(0.0001, now);
    bellGain.gain.linearRampToValueAtTime(volume * 0.22, now + 0.006);
    bellGain.gain.exponentialRampToValueAtTime(0.0001, now + duration * 0.48);

    osc.connect(gain);
    bell.connect(bellGain);
    bellGain.connect(gain);
    gain.connect(target);
    osc.start(now);
    bell.start(now);
    osc.stop(now + duration + 0.02);
    bell.stop(now + duration * 0.52);
  }

  private playWarmPluck(
    freq: number,
    duration: number,
    volume: number,
    target: AudioNode | null
  ): void {
    const ctx = this.ctx;
    if (!ctx || !target) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(520, now);
    filter.frequency.exponentialRampToValueAtTime(220, now + duration);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(target);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playUiClick(): void {
    if (!this.canPlaySfx('ui', 65)) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.muted) return;
    const jitter = 0.96 + Math.random() * 0.08;
    this.playMarimbaNote(520 * jitter, 0.1, 0.25, this.sfxGain);
  }

  public playFootstep(surface: 'grass' | 'wood' | 'stone' = 'grass'): void {
    if (!this.canPlaySfx('footstep', 135)) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.muted) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    const baseFreq = surface === 'wood' ? 195 : surface === 'stone' ? 245 : 138;
    const jitter = 0.9 + Math.random() * 0.2;

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(baseFreq * jitter, now);
    osc.frequency.exponentialRampToValueAtTime(62, now + 0.055);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.14, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);

    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.07);
  }

  public playJump(bouncy = false): void {
    if (!this.canPlaySfx('jump', 120)) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.muted) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const jitter = 0.94 + Math.random() * 0.12;

    osc.type = bouncy ? 'sine' : 'triangle';
    osc.frequency.setValueAtTime((bouncy ? 230 : 210) * jitter, now);
    osc.frequency.exponentialRampToValueAtTime((bouncy ? 680 : 460) * jitter, now + (bouncy ? 0.22 : 0.14));

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(bouncy ? 0.34 : 0.24, now + 0.014);
    gain.gain.exponentialRampToValueAtTime(0.001, now + (bouncy ? 0.25 : 0.16));

    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + (bouncy ? 0.27 : 0.18));
  }

  public playLand(): void {
    if (!this.canPlaySfx('land', 140)) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.muted) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.exponentialRampToValueAtTime(58, now + 0.09);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.22, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);

    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.11);
  }

  public playStarCollect(count: number): void {
    if (!this.canPlaySfx('star', 160)) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.muted) return;
    const pitchLift = 1 + (Math.min(count, 5) - 1) * 0.06;
    const notes = [587.33, 739.99, 880.0, 1174.66];
    notes.forEach((n, i) => {
      window.setTimeout(() => {
        this.playMarimbaNote(n * pitchLift, 0.34, 0.34, this.sfxGain);
      }, i * 68);
    });
  }

  public playBonusStar(): void {
    if (!this.canPlaySfx('bonusStar', 280)) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.muted) return;
    const notes = [659.25, 880.0, 1046.5, 1318.5, 1567.98];
    notes.forEach((n, i) => {
      window.setTimeout(() => {
        this.playCelestaNote(n, 0.52, 0.32, this.sfxGain);
      }, i * 65);
    });
  }

  public playChestOpen(): void {
    if (!this.canPlaySfx('chest', 320)) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.muted) return;
    // Tactile clay wooden latch click followed by radiant treasure fanfare
    this.playWarmPluck(190, 0.14, 0.3, this.sfxGain);
    const notes = [440.0, 554.37, 659.25, 880.0, 1108.73];
    notes.forEach((n, i) => {
      window.setTimeout(() => {
        this.playCelestaNote(n, 0.44, 0.3, this.sfxGain);
      }, 95 + i * 70);
    });
  }

  public playFlowerRustle(): void {
    if (!this.canPlaySfx('flower', 260)) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.muted) return;
    const f = 680 + Math.random() * 220;
    this.playCelestaNote(f, 0.14, 0.09, this.sfxGain);
  }

  public playCritterChirp(species: 'hedgehog' | 'frog' | 'moth' = 'hedgehog'): void {
    if (!this.canPlaySfx('critter', 700)) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.muted) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    if (species === 'frog') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(190, now);
      osc.frequency.exponentialRampToValueAtTime(340, now + 0.09);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.2, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.16);
    } else if (species === 'moth') {
      this.playCelestaNote(1174.66, 0.24, 0.16, this.sfxGain);
      window.setTimeout(() => this.playCelestaNote(1396.91, 0.24, 0.14, this.sfxGain), 70);
    } else {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(620, now);
      osc.frequency.exponentialRampToValueAtTime(860, now + 0.08);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.16, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.12);
    }
  }

  public playSideQuestComplete(): void {
    if (!this.canPlaySfx('sideQuest', 360)) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.muted) return;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => {
      window.setTimeout(() => {
        this.playMarimbaNote(n, 0.42, 0.32, this.sfxGain);
      }, i * 85);
    });
  }

  public playChapterTransition(): void {
    if (!this.canPlaySfx('transition', 450)) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.muted) return;
    this.playWarmPluck(293.66, 0.35, 0.24, this.sfxGain);
    window.setTimeout(() => this.playCelestaNote(587.33, 0.45, 0.22, this.sfxGain), 90);
    window.setTimeout(() => this.playCelestaNote(880.0, 0.5, 0.2, this.sfxGain), 190);
  }

  public playSurprised(): void {
    if (!this.canPlaySfx('surprised', 280)) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.muted) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(260, now);
    osc.frequency.exponentialRampToValueAtTime(510, now + 0.11);
    osc.frequency.exponentialRampToValueAtTime(240, now + 0.21);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.2, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.23);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.25);
  }

  public playKeyCollect(): void {
    if (!this.canPlaySfx('key', 260)) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.muted) return;
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((n, i) => {
      window.setTimeout(() => {
        this.playMarimbaNote(n, 0.45, 0.38, this.sfxGain);
      }, i * 75);
    });
  }

  public playInteract(): void {
    if (!this.canPlaySfx('interact', 140)) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.muted) return;
    this.playMarimbaNote(493.88, 0.14, 0.26, this.sfxGain);
    window.setTimeout(() => {
      this.playMarimbaNote(659.25, 0.18, 0.26, this.sfxGain);
    }, 65);
  }

  public playPuzzleSolved(): void {
    if (!this.canPlaySfx('puzzle', 350)) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.muted) return;
    const notes = [392.0, 493.88, 587.33, 783.99];
    notes.forEach((n, i) => {
      window.setTimeout(() => {
        this.playMarimbaNote(n, 0.42, 0.34, this.sfxGain);
      }, i * 90);
    });
  }

  public playGateLocked(): void {
    if (!this.canPlaySfx('gateLocked', 260)) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.muted) return;
    this.playWarmPluck(180, 0.2, 0.32, this.sfxGain);
    window.setTimeout(() => {
      this.playWarmPluck(155, 0.25, 0.3, this.sfxGain);
    }, 110);
  }

  public playGateUnlock(): void {
    if (!this.canPlaySfx('gateUnlock', 500)) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.muted) return;
    this.playWarmPluck(110, 0.9, 0.42, this.sfxGain);
    const notes = [440, 554.37, 659.25, 880, 1108.73];
    notes.forEach((n, i) => {
      window.setTimeout(() => {
        this.playMarimbaNote(n, 0.55, 0.35, this.sfxGain);
      }, 140 + i * 110);
    });
  }

  public playSplash(): void {
    if (!this.canPlaySfx('splash', 320)) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.muted) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(340, now);
    osc.frequency.exponentialRampToValueAtTime(120, now + 0.18);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.24, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.22);
  }

  public playVictoryFanfare(): void {
    if (!this.canPlaySfx('victory', 800)) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.muted) return;
    const fanfare = [
      { f: 587.33, t: 0, d: 0.32 },
      { f: 739.99, t: 130, d: 0.32 },
      { f: 880.0, t: 260, d: 0.36 },
      { f: 1174.66, t: 410, d: 0.65 },
      { f: 987.77, t: 620, d: 0.3 },
      { f: 1174.66, t: 780, d: 0.95 },
    ];
    fanfare.forEach(({ f, t, d }) => {
      window.setTimeout(() => {
        this.playMarimbaNote(f, d, 0.4, this.sfxGain);
      }, t);
    });
  }

  /**
   * Expressive non-verbal Aardman clay-puppet vocalizations with optional character pitch tint.
   */
  public playPuppetVocal(
    mood: 'curious' | 'happy' | 'sigh' = 'curious',
    pitchMultiplier = 1
  ): void {
    if (!this.canPlaySfx(`vocal_${mood}`, 170)) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.muted) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    filter.type = 'bandpass';
    filter.Q.setValueAtTime(2.2, now);

    if (mood === 'curious') {
      osc.frequency.setValueAtTime(240 * pitchMultiplier, now);
      osc.frequency.exponentialRampToValueAtTime(345 * pitchMultiplier, now + 0.16);
      filter.frequency.setValueAtTime(760 * pitchMultiplier, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.2, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.19);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.21);
    } else if (mood === 'happy') {
      osc.frequency.setValueAtTime(290 * pitchMultiplier, now);
      osc.frequency.setValueAtTime(410 * pitchMultiplier, now + 0.085);
      filter.frequency.setValueAtTime(920 * pitchMultiplier, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.2, now + 0.02);
      gain.gain.linearRampToValueAtTime(0.04, now + 0.075);
      gain.gain.linearRampToValueAtTime(0.22, now + 0.105);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.24);
    } else {
      osc.frequency.setValueAtTime(310 * pitchMultiplier, now);
      osc.frequency.exponentialRampToValueAtTime(175 * pitchMultiplier, now + 0.26);
      filter.frequency.setValueAtTime(640 * pitchMultiplier, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.18, now + 0.035);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.3);
    }
  }

  public playCozyChime(): void {
    if (!this.canPlaySfx('chime', 240)) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.muted) return;
    const notes = [523.25, 659.25, 783.99];
    notes.forEach((n, i) => {
      window.setTimeout(() => {
        this.playMarimbaNote(n, 0.34, 0.22, this.sfxGain);
      }, i * 70);
    });
  }
}

export const clayAudio = new ClayAudioEngine();
