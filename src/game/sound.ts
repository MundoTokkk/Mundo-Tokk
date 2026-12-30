import { Emotion } from './types';

export type TvMusicTrackId = 'pop' | 'tropical' | 'lullaby' | 'gamer';

export interface TvMusicTrack {
  id: TvMusicTrackId;
  label: string;
  emoji: string;
  color: string;
}

export const TV_MUSIC_TRACKS: TvMusicTrack[] = [
  { id: 'pop', label: 'Fiesta Pop', emoji: '🎉', color: '#FF5D8F' },
  { id: 'tropical', label: 'Tropical', emoji: '🌴', color: '#00BBF9' },
  { id: 'lullaby', label: 'Dulce Nana', emoji: '🌙', color: '#9B5DE5' },
  { id: 'gamer', label: 'Gamer', emoji: '🎮', color: '#06D6A0' },
];

class CartoonAudio {
  private ctx: AudioContext | null = null;
  private muted = false;

  public setMuted(muted: boolean) {
    this.muted = muted;
    if (muted) {
      this.stopTvMusic();
      this.stopIntroMusic();
    }
  }

  public isMuted() {
    return this.muted;
  }

  private ensureContext(): AudioContext | null {
    if (this.muted) return null;
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public unlock() {
    this.ensureContext();
  }

  private tone(
    freqStart: number,
    freqEnd: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.16,
    delay = 0
  ) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(40, freqStart), now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + duration);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + Math.min(0.02, duration * 0.2));
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  private noise(duration: number, filterFreq: number, volume = 0.12, delay = 0, q = 1.5) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const bufferSize = Math.max(1, Math.floor(ctx.sampleRate * duration));
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const now = ctx.currentTime + delay;
    const src = ctx.createBufferSource();
    src.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(filterFreq, now);
    filter.Q.setValueAtTime(q, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(now);
    src.stop(now + duration + 0.02);
  }

  public playGrab() {
    this.tone(320, 620, 0.09, 'sine', 0.16);
    this.tone(520, 740, 0.06, 'triangle', 0.08, 0.02);
  }

  public playDrop() {
    this.tone(280, 125, 0.14, 'sine', 0.18);
    this.tone(160, 210, 0.09, 'triangle', 0.09, 0.06);
  }

  public playPopIn() {
    this.tone(260, 680, 0.12, 'sine', 0.18);
    this.tone(520, 880, 0.1, 'triangle', 0.1, 0.05);
  }

  public playMagnetSnap() {
    this.tone(660, 990, 0.07, 'sine', 0.14);
    this.tone(990, 1320, 0.08, 'triangle', 0.1, 0.04);
  }

  public playSit() {
    this.tone(220, 140, 0.12, 'sine', 0.15);
    this.noise(0.08, 450, 0.06, 0, 0.8);
  }

  public playEat() {
    // 3 comic chomps + happy ding
    this.noise(0.07, 900, 0.14, 0, 2.2);
    this.tone(260, 160, 0.07, 'triangle', 0.12, 0);
    this.noise(0.07, 1100, 0.14, 0.14, 2.2);
    this.tone(310, 190, 0.07, 'triangle', 0.12, 0.14);
    this.noise(0.07, 1300, 0.12, 0.28, 2.2);
    this.tone(360, 220, 0.07, 'triangle', 0.12, 0.28);
    this.tone(587, 880, 0.16, 'sine', 0.1, 0.42);
  }

  public playDrink() {
    // Slurp + gulp + sparkle
    this.tone(340, 720, 0.14, 'sine', 0.12, 0);
    this.noise(0.16, 1500, 0.09, 0.02, 3.0);
    this.tone(680, 320, 0.12, 'sine', 0.12, 0.18);
    this.tone(260, 520, 0.09, 'sine', 0.12, 0.34);
    this.tone(784, 1046, 0.14, 'sine', 0.09, 0.44);
  }

  public playDoor() {
    this.tone(523, 523, 0.14, 'triangle', 0.14, 0);
    this.tone(659, 659, 0.16, 'triangle', 0.14, 0.09);
    this.tone(784, 784, 0.24, 'sine', 0.13, 0.18);
  }

  public playMapOpen() {
    this.tone(480, 320, 0.12, 'sine', 0.14, 0);
    this.tone(360, 280, 0.14, 'triangle', 0.1, 0.06);
  }

  public playUI() {
    this.tone(540, 720, 0.07, 'sine', 0.12);
  }

  public playElevator() {
    // Classic elevator ding!
    this.tone(1046, 1046, 0.26, 'sine', 0.12, 0);
    this.tone(2092, 2092, 0.2, 'sine', 0.04, 0);
    this.tone(784, 784, 0.32, 'sine', 0.11, 0.14);
  }

  public playElevatorButton() {
    this.tone(740, 880, 0.06, 'sine', 0.12);
    this.tone(1108, 1108, 0.05, 'triangle', 0.06, 0.03);
  }

  public playElevatorHum(duration = 0.75) {
    this.tone(110, 128, duration, 'sine', 0.06, 0);
    this.noise(duration, 240, 0.035, 0, 1.2);
  }

  public playEmotion(emotion: Emotion) {
    switch (emotion) {
      case 'happy':
        this.tone(523, 659, 0.1, 'sine', 0.14, 0);
        this.tone(659, 784, 0.12, 'sine', 0.14, 0.08);
        break;
      case 'angry':
        this.tone(190, 125, 0.16, 'sawtooth', 0.07, 0);
        this.tone(165, 110, 0.18, 'sawtooth', 0.07, 0.12);
        break;
      case 'surprised':
        this.tone(300, 920, 0.16, 'sine', 0.15, 0);
        this.tone(920, 740, 0.09, 'triangle', 0.1, 0.14);
        break;
      case 'sleepy':
        this.tone(420, 240, 0.34, 'sine', 0.11, 0);
        this.tone(240, 200, 0.22, 'sine', 0.06, 0.3);
        break;
      case 'love':
        this.tone(587, 587, 0.12, 'sine', 0.11, 0);
        this.tone(740, 740, 0.12, 'sine', 0.11, 0.07);
        this.tone(880, 1174, 0.24, 'sine', 0.12, 0.14);
        break;
    }
  }

  public playPetBark() {
    this.tone(420, 620, 0.07, 'triangle', 0.14, 0);
    this.tone(580, 310, 0.09, 'triangle', 0.14, 0.05);
    this.tone(450, 650, 0.06, 'triangle', 0.12, 0.18);
  }

  public playCatMeow() {
    // Sweet playful cat "miaaauu" glide
    this.tone(620, 940, 0.14, 'triangle', 0.11, 0);
    this.tone(940, 760, 0.22, 'sine', 0.12, 0.12);
    this.tone(760, 520, 0.18, 'triangle', 0.09, 0.28);
  }

  public playRegister() {
    this.tone(988, 1318, 0.12, 'triangle', 0.14, 0);
    this.tone(1318, 1976, 0.36, 'sine', 0.13, 0.09);
    this.noise(0.08, 3200, 0.07, 0.05, 4);
  }

  public playBeep() {
    this.tone(1480, 1480, 0.09, 'square', 0.06, 0);
  }

  public playScissors() {
    this.noise(0.045, 3600, 0.14, 0, 5);
    this.noise(0.045, 4200, 0.14, 0.11, 5);
  }

  public playHairDryer() {
    this.noise(0.35, 1100, 0.12, 0, 1.2);
    this.tone(240, 320, 0.32, 'triangle', 0.05, 0);
  }

  public playWater() {
    this.noise(0.28, 1600, 0.08, 0, 2.2);
    this.tone(420, 680, 0.12, 'sine', 0.06, 0.05);
    this.tone(540, 760, 0.1, 'sine', 0.05, 0.16);
  }

  public playFlush() {
    this.noise(0.75, 700, 0.14, 0, 1.0);
    this.tone(360, 140, 0.6, 'sine', 0.08, 0.05);
  }

  public playSwitch() {
    this.tone(680, 420, 0.045, 'square', 0.08, 0);
  }

  public playMagic() {
    const notes = [523, 659, 784, 1046, 1318];
    notes.forEach((n, i) => {
      this.tone(n, n * 1.03, 0.16, 'sine', 0.1, i * 0.045);
    });
  }

  public playGuitar() {
    const chords = [
      [196, 247, 294, 392],
      [262, 330, 392, 523],
      [220, 262, 330, 440],
      [175, 220, 262, 349],
    ];
    const chord = chords[Math.floor(Math.random() * chords.length)];
    chord.forEach((freq, i) => {
      this.tone(freq, freq * 0.995, 0.52, 'triangle', 0.1, i * 0.032);
    });
  }

  public playPiano(noteIndex?: number) {
    const scale = [262, 294, 330, 349, 392, 440, 494, 523];
    const idx = noteIndex ?? Math.floor(Math.random() * scale.length);
    const freq = scale[idx % scale.length];
    this.tone(freq, freq, 0.36, 'triangle', 0.14, 0);
    this.tone(freq * 2, freq * 2, 0.18, 'sine', 0.05, 0);
  }

  public playDrum() {
    // Kick + snare cartoon punch
    this.tone(175, 52, 0.16, 'sine', 0.24, 0);
    this.noise(0.11, 1800, 0.12, 0.08, 1.4);
  }

  public playBubble() {
    const base = 360 + Math.random() * 440;
    this.tone(base, base * 1.7, 0.09, 'sine', 0.09, 0);
  }

  public playDoorCabinet() {
    this.tone(240, 360, 0.08, 'triangle', 0.11, 0);
  }

  public playSafeUnlock() {
    this.tone(360, 420, 0.07, 'square', 0.06, 0);
    this.tone(480, 560, 0.07, 'square', 0.06, 0.09);
    this.tone(660, 990, 0.22, 'sine', 0.14, 0.19);
    this.tone(1320, 1760, 0.28, 'triangle', 0.1, 0.25);
  }

  public playGiftWrap() {
    this.noise(0.18, 2200, 0.12, 0, 1.5);
    this.tone(420, 640, 0.1, 'triangle', 0.12, 0.06);
    this.tone(640, 960, 0.16, 'sine', 0.13, 0.16);
  }

  public playGiftOpen() {
    this.noise(0.12, 2800, 0.14, 0, 1.8);
    this.tone(523, 1046, 0.18, 'sine', 0.15, 0.04);
    this.tone(784, 1568, 0.22, 'triangle', 0.11, 0.12);
  }

  public playCrumpetReveal() {
    // Magical celebratory fanfare + firework pops!
    const notes = [523, 659, 784, 1046, 1318, 1568];
    notes.forEach((n, i) => {
      this.tone(n, n * 1.02, 0.26, 'sine', 0.13, i * 0.065);
      this.tone(n * 0.5, n * 0.5, 0.24, 'triangle', 0.06, i * 0.065);
    });
    // Firework sparkles
    this.noise(0.22, 3200, 0.12, 0.15, 1.2);
    this.noise(0.24, 2400, 0.1, 0.36, 1.1);
    this.noise(0.26, 3800, 0.1, 0.55, 1.4);
  }

  public playCrumpetChirp() {
    this.tone(780, 1280, 0.09, 'sine', 0.14, 0);
    this.tone(1120, 1580, 0.11, 'sine', 0.12, 0.08);
  }

  public playTvToggle(on: boolean) {
    if (on) {
      this.tone(392, 523, 0.12, 'triangle', 0.14, 0);
      this.tone(523, 659, 0.14, 'sine', 0.14, 0.08);
      this.tone(784, 1046, 0.22, 'sine', 0.12, 0.16);
    } else {
      this.tone(520, 180, 0.18, 'sine', 0.12, 0);
    }
  }

  public playLaptopToggle(on: boolean) {
    if (on) {
      this.tone(440, 440, 0.18, 'triangle', 0.12, 0);
      this.tone(554, 554, 0.2, 'sine', 0.11, 0.05);
      this.tone(659, 659, 0.26, 'sine', 0.11, 0.1);
      this.tone(880, 880, 0.34, 'sine', 0.09, 0.16);
    } else {
      this.tone(440, 260, 0.14, 'triangle', 0.1, 0);
    }
  }

  public playPhoneToggle(on: boolean) {
    if (on) {
      this.tone(880, 1174, 0.09, 'sine', 0.13, 0);
      this.tone(1318, 1760, 0.14, 'sine', 0.12, 0.06);
      this.tone(1568, 2092, 0.18, 'triangle', 0.07, 0.11);
    } else {
      this.tone(720, 420, 0.07, 'sine', 0.1, 0);
      this.noise(0.03, 2400, 0.06, 0, 2.5);
    }
  }

  public playLampToggle(on: boolean) {
    this.tone(on ? 720 : 520, on ? 420 : 300, 0.045, 'square', 0.07, 0);
    if (on) {
      this.tone(880, 1320, 0.12, 'sine', 0.09, 0.04);
    }
  }

  private rainSource: AudioBufferSourceNode | null = null;
  private rainGain: GainNode | null = null;

  public startRainAmbience() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || this.rainSource) return;

    const bufferSize = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      // Soft pink-ish gentle rain hiss
      data[i] = (lastOut + 0.06 * white) / 1.06;
      lastOut = data[i];
      data[i] *= 2.2;
    }

    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1150;
    filter.Q.value = 0.7;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.065, ctx.currentTime + 0.6);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start();

    this.rainSource = src;
    this.rainGain = gain;
  }

  public stopRainAmbience() {
    if (this.rainSource && this.ctx && this.rainGain) {
      try {
        const now = this.ctx.currentTime;
        this.rainGain.gain.cancelScheduledValues(now);
        this.rainGain.gain.setValueAtTime(Math.max(0.0001, this.rainGain.gain.value), now);
        this.rainGain.gain.linearRampToValueAtTime(0.0001, now + 0.25);
        const src = this.rainSource;
        window.setTimeout(() => {
          try {
            src.stop();
          } catch {
            // already stopped
          }
        }, 280);
      } catch {
        // ignore
      }
    }
    this.rainSource = null;
    this.rainGain = null;
  }

  public playCashRain() {
    const notes = [880, 1046, 1318, 1568, 1760];
    notes.forEach((freq, i) => {
      this.tone(freq, freq * 1.12, 0.14, 'triangle', 0.11, i * 0.055);
    });
    this.noise(0.18, 3200, 0.06, 0.04, 2.5);
  }

  public playBuySuccess() {
    this.tone(523, 659, 0.12, 'triangle', 0.14, 0);
    this.tone(659, 784, 0.12, 'triangle', 0.14, 0.09);
    this.tone(784, 1046, 0.24, 'sine', 0.15, 0.18);
    this.tone(1046, 1568, 0.28, 'sine', 0.11, 0.28);
    this.noise(0.16, 2600, 0.09, 0.15, 1.5);
  }

  public playErrorBuzz() {
    this.tone(220, 160, 0.14, 'sawtooth', 0.07, 0);
    this.tone(175, 130, 0.18, 'sawtooth', 0.07, 0.12);
  }

  public playPlaneChime() {
    this.tone(420, 620, 0.14, 'sine', 0.13, 0);
    this.tone(620, 880, 0.18, 'triangle', 0.12, 0.1);
    this.tone(1174, 1568, 0.22, 'sine', 0.1, 0.2);
  }

  public playStoveToggle(on: boolean) {
    this.tone(on ? 620 : 420, on ? 380 : 220, 0.05, 'square', 0.08, 0);
    if (on) {
      this.noise(0.42, 2600, 0.11, 0.04, 1.3);
      this.tone(240, 320, 0.14, 'triangle', 0.07, 0.04);
    }
  }

  private introInterval: number | null = null;
  private introDucked = false;
  private tvMusicInterval: number | null = null;
  private activeTvTrack: TvMusicTrackId | null = null;

  public setIntroMusicDuck(ducked: boolean) {
    this.introDucked = ducked;
  }

  public startIntroMusic(): boolean {
    if (this.muted) return false;
    const ctx = this.ensureContext();
    if (!ctx) return false;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    this.stopIntroMusic();
    this.introDucked = false;

    // Energetic TV-bumper drumroll -> brassy fanfare -> happy cartoon outro (~9.5s)
    const stepMs = 155;
    let step = 0;

    // Punchy show-intro bass & brass chords
    const leadMelody: Array<number | 0> = [
      0, 0, 0, 0, 0, 0, 0, 0, // 0..7: Exciting snare drumroll build-up!
      523.25, 0, 659.25, 0, 783.99, 783.99, 1046.5, 0, // 8..15: TA-DA! "¡MUNDO TOK!"
      1046.5, 987.77, 880, 783.99, 880, 0, 1046.5, 0, // 16..23: Bouncy celebration
      659.25, 783.99, 880, 0, 783.99, 880, 1046.5, 0, // 24..31: Upbeat rhythm
      1174.66, 0, 1046.5, 0, 880, 783.99, 659.25, 0, // 32..39: Playful run
      523.25, 659.25, 783.99, 1046.5, 1318.5, 0, 1046.5, 0, // 40..47: Second "¡MUNDO TOK!" rise
      1046.5, 0, 1174.66, 0, 1318.5, 1318.5, 1567.98, 0, // 48..55: Big sparkling climax
      1567.98, 0, 0, 0, // 56..59: Finale ring
    ];

    const playStep = () => {
      if (this.muted || step >= leadMelody.length) {
        this.stopIntroMusic();
        return;
      }

      const duck = this.introDucked ? 0.08 : 1.0;

      // Opening drumroll buildup (steps 0..7)
      if (step < 8) {
        const vol = (0.04 + step * 0.012) * duck;
        this.noise(0.08, 1800 + step * 180, vol, 0, 1.8);
        this.tone(120 + step * 18, 90, 0.08, 'triangle', vol * 0.85, 0);
      }

      // Crash cymbal & bass punch when "MUNDO TOK!" hits (step 8 & step 48)
      if (step === 8 || step === 48) {
        this.noise(0.38, 4200, 0.075 * duck, 0, 0.9);
        this.tone(130.81, 65.4, 0.28, 'triangle', 0.2 * duck, 0);
        [261.63, 329.63, 392.0, 523.25].forEach((f) => {
          this.tone(f, f * 1.006, 0.36, 'sawtooth', 0.04 * duck, 0);
        });
      }

      // Kick / clap groove through the body
      if (step >= 8 && step < 56) {
        if (step % 4 === 0) {
          this.tone(160, 55, 0.14, 'sine', 0.15 * duck, 0);
        }
        if (step % 4 === 2) {
          this.noise(0.06, 2600, 0.05 * duck, 0, 2.2);
        }
      }

      const n = leadMelody[step];
      if (n > 0) {
        this.tone(n, n * 1.008, 0.22, 'triangle', 0.09 * duck, 0);
        this.tone(n * 0.5, n * 0.5, 0.2, 'sawtooth', 0.028 * duck, 0);
        this.tone(n * 2, n * 2, 0.1, 'sine', 0.026 * duck, 0);
      }

      // Sparkling big finale chord!
      if (step === 56) {
        this.noise(0.55, 4600, 0.07 * duck, 0, 0.8);
        [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, idx) => {
          this.tone(f, f, 0.85, 'triangle', 0.068 * duck, idx * 0.025);
        });
      }

      step += 1;
    };

    playStep();
    this.introInterval = window.setInterval(playStep, stepMs);
    return ctx.state === 'running';
  }

  public stopIntroMusic() {
    this.introDucked = false;
    if (this.introInterval !== null) {
      window.clearInterval(this.introInterval);
      this.introInterval = null;
    }
  }

  public startTvMusic(trackId: TvMusicTrackId) {
    if (this.muted) {
      this.stopTvMusic();
      return;
    }
    if (this.activeTvTrack === trackId && this.tvMusicInterval !== null) {
      return;
    }
    this.stopTvMusic();
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }

    this.activeTvTrack = trackId;
    let step = 0;

    const patterns: Record<
      TvMusicTrackId,
      {
        stepMs: number;
        wave: OscillatorType;
        bassWave: OscillatorType;
        melody: number[];
        bass: number[];
        vol: number;
      }
    > = {
      pop: {
        stepMs: 210,
        wave: 'triangle',
        bassWave: 'sine',
        melody: [523, 659, 784, 659, 880, 0, 784, 659, 587, 659, 698, 587, 784, 0, 659, 0],
        bass: [131, 0, 131, 0, 175, 0, 175, 0, 196, 0, 196, 0, 131, 0, 196, 0],
        vol: 0.095,
      },
      tropical: {
        stepMs: 225,
        wave: 'sine',
        bassWave: 'triangle',
        melody: [523, 0, 659, 784, 0, 784, 880, 784, 659, 0, 587, 523, 0, 587, 659, 0],
        bass: [131, 0, 0, 196, 0, 0, 175, 0, 131, 0, 0, 196, 0, 0, 147, 0],
        vol: 0.1,
      },
      lullaby: {
        stepMs: 360,
        wave: 'sine',
        bassWave: 'sine',
        melody: [523, 659, 784, 0, 698, 659, 587, 0, 659, 784, 880, 0, 784, 659, 523, 0],
        bass: [262, 0, 0, 0, 220, 0, 0, 0, 247, 0, 0, 0, 262, 0, 0, 0],
        vol: 0.078,
      },
      gamer: {
        stepMs: 145,
        wave: 'square',
        bassWave: 'triangle',
        melody: [523, 659, 784, 1046, 784, 659, 587, 784, 659, 880, 1046, 880, 784, 659, 523, 0],
        bass: [131, 0, 131, 131, 147, 0, 147, 147, 165, 0, 165, 165, 196, 0, 131, 0],
        vol: 0.048,
      },
    };

    const cfg = patterns[trackId];

    const tick = () => {
      if (this.muted) {
        this.stopTvMusic();
        return;
      }
      const i = step % cfg.melody.length;
      const m = cfg.melody[i];
      const b = cfg.bass[i];

      if (m > 0) {
        this.tone(
          m,
          trackId === 'tropical' ? m * 1.01 : m,
          (cfg.stepMs / 1000) * (trackId === 'lullaby' ? 1.5 : 0.92),
          cfg.wave,
          cfg.vol,
          0
        );
        if (trackId === 'lullaby') {
          this.tone(m * 2, m * 2, 0.25, 'sine', 0.025, 0.02);
        }
      }
      if (b > 0) {
        this.tone(b, b * 0.98, (cfg.stepMs / 1000) * 1.1, cfg.bassWave, 0.065, 0);
      }

      if (trackId === 'pop') {
        if (i % 4 === 0) this.tone(150, 58, 0.12, 'sine', 0.11, 0);
        if (i % 4 === 2) this.noise(0.055, 2500, 0.042, 0, 2.0);
      } else if (trackId === 'tropical') {
        if (i % 3 === 0) this.tone(240, 160, 0.09, 'triangle', 0.075, 0);
        if (i % 2 === 1) this.noise(0.04, 4200, 0.024, 0, 3.0);
      } else if (trackId === 'gamer') {
        if (i % 4 === 0) this.tone(130, 52, 0.09, 'sine', 0.11, 0);
        if (i % 4 === 2) this.noise(0.04, 3200, 0.036, 0, 2.5);
      }

      step += 1;
    };

    tick();
    this.tvMusicInterval = window.setInterval(tick, cfg.stepMs);
  }

  public stopTvMusic() {
    if (this.tvMusicInterval !== null) {
      window.clearInterval(this.tvMusicInterval);
      this.tvMusicInterval = null;
    }
    this.activeTvTrack = null;
  }

  public speakLatinSpanish(
    text: string,
    opts?: { rate?: number; pitch?: number; cancelPrev?: boolean }
  ) {
    if (this.muted || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      const synth = window.speechSynthesis;
      if (opts?.cancelPrev !== false) {
        synth.cancel();
      }
      const utter = new SpeechSynthesisUtterance(text);
      const voices = synth.getVoices();
      const latinLocales = [
        'es-419',
        'es-mx',
        'es-ar',
        'es-co',
        'es-cl',
        'es-pe',
        'es-uy',
        'es-us',
        'es-',
      ];
      let chosen: SpeechSynthesisVoice | null = null;
      for (const pref of latinLocales) {
        // Prefer richer Google / natural voices when available!
        const matches = voices.filter((v) => v.lang.toLowerCase().startsWith(pref));
        if (matches.length > 0) {
          chosen =
            matches.find((v) => /google|natural|sabina|paulina|raul|jorge|diego/i.test(v.name)) ??
            matches[0];
          break;
        }
      }
      if (chosen) {
        utter.voice = chosen;
        utter.lang = chosen.lang;
      } else {
        utter.lang = 'es-MX';
      }
      utter.rate = opts?.rate ?? 0.92;
      utter.pitch = opts?.pitch ?? 1.15;
      utter.volume = 1;
      synth.speak(utter);
    } catch {
      // SpeechSynthesis may be unavailable on some browsers
    }
  }

  public stopSpeech() {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
  }
}

export const sound = new CartoonAudio();
