import { PianoTimbre } from '../types/music';
import { midiToFrequency } from '../utils/musicTheory';

interface ActiveVoice {
  midi: number;
  stopAt: (releaseTime?: number) => void;
  gainNode: GainNode;
  sustained: boolean;
}

/**
 * Polyphonic Web Audio acoustic piano synthesizer with:
 * - Multi-harmonic additive synthesis with realistic string inharmonicity & triple-unison micro-detune
 * - Velocity-sensitive hammer transient burst + dynamic lowpass filter contour
 * - Procedural stereo concert-hall convolution reverb (100% offline, zero external files)
 * - True sustain pedal (damper resonance)
 * - 3 distinct timbres: Concert Grand, Felt Upright, Celesta Rhodes
 * - Dedicated wooden-click / chime metronome + real-time AnalyserNode for waveform visualization
 */
class PianoAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private dryGain: GainNode | null = null;
  private wetGain: GainNode | null = null;
  private convolver: ConvolverNode | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private analyser: AnalyserNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  private activeVoices = new Map<string, ActiveVoice>();
  private sustainActive = false;
  private timbre: PianoTimbre = 'concert-grand';
  private volume = 0.82;
  private reverbMix = 0.28;

  public ensureContext(): AudioContext {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();

      this.compressor = this.ctx.createDynamicsCompressor();
      this.compressor.threshold.value = -14;
      this.compressor.knee.value = 18;
      this.compressor.ratio.value = 4;
      this.compressor.attack.value = 0.004;
      this.compressor.release.value = 0.2;

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.volume;

      this.dryGain = this.ctx.createGain();
      this.dryGain.gain.value = 1 - this.reverbMix * 0.45;

      this.wetGain = this.ctx.createGain();
      this.wetGain.gain.value = this.reverbMix;

      this.convolver = this.ctx.createConvolver();
      this.convolver.buffer = this.createHallImpulse(this.ctx, 2.1, 2.8);

      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 256;
      this.analyser.smoothingTimeConstant = 0.82;

      this.dryGain.connect(this.compressor);
      this.wetGain.connect(this.convolver);
      this.convolver.connect(this.compressor);
      this.compressor.connect(this.masterGain);
      this.masterGain.connect(this.analyser);
      this.analyser.connect(this.ctx.destination);

      this.noiseBuffer = this.createHammerNoiseBuffer(this.ctx);
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private createHallImpulse(ctx: AudioContext, durationSec: number, decay: number): AudioBuffer {
    const rate = ctx.sampleRate;
    const length = Math.floor(rate * durationSec);
    const buffer = ctx.createBuffer(2, length, rate);
    for (let ch = 0; ch < 2; ch++) {
      const data = buffer.getChannelData(ch);
      let lp = 0;
      for (let i = 0; i < length; i++) {
        const t = i / length;
        const env = Math.pow(1 - t, decay);
        const white = (Math.random() * 2 - 1) * env;
        // Warm acoustic wood-hall damping
        lp = lp * 0.72 + white * 0.28;
        data[i] = lp * 0.65;
      }
    }
    return buffer;
  }

  private createHammerNoiseBuffer(ctx: AudioContext): AudioBuffer {
    const length = Math.floor(ctx.sampleRate * 0.045);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      const env = Math.exp(-i / (ctx.sampleRate * 0.009));
      data[i] = (Math.random() * 2 - 1) * env;
    }
    return buffer;
  }

  public setTimbre(timbre: PianoTimbre) {
    this.timbre = timbre;
  }

  public getTimbre(): PianoTimbre {
    return this.timbre;
  }

  public setVolume(vol: number) {
    this.volume = Math.max(0, Math.min(1, vol));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.02);
    }
  }

  public setSustain(active: boolean) {
    this.sustainActive = active;
    if (!active) {
      // Release all voices that were held only by sustain pedal
      for (const [voiceId, voice] of this.activeVoices.entries()) {
        if (voice.sustained) {
          voice.stopAt(0.28);
          this.activeVoices.delete(voiceId);
        }
      }
    }
  }

  public isSustainActive(): boolean {
    return this.sustainActive;
  }

  public getAnalyser(): AnalyserNode | null {
    return this.analyser;
  }

  public playNote(
    midi: number,
    velocity = 0.75,
    durationSec?: number,
    voiceKey?: string
  ): string {
    const ctx = this.ensureContext();
    const now = ctx.currentTime;
    const freq = midiToFrequency(midi);
    const vel = Math.max(0.08, Math.min(1, velocity));
    const key = voiceKey ?? `note-${midi}-${now}-${Math.random().toString(36).slice(2, 6)}`;

    // Softly voice-steal same explicit voice key if re-triggered
    const existing = this.activeVoices.get(key);
    if (existing) {
      existing.stopAt(0.05);
      this.activeVoices.delete(key);
    }

    // Limit total polyphony gently
    if (this.activeVoices.size > 48) {
      const oldestKey = this.activeVoices.keys().next().value;
      if (oldestKey) {
        this.activeVoices.get(oldestKey)?.stopAt(0.06);
        this.activeVoices.delete(oldestKey);
      }
    }

    // Stereo panning mimics sitting at a real piano (bass slightly left, treble slightly right)
    const panner = ctx.createStereoPanner();
    const panValue = Math.max(-0.55, Math.min(0.55, ((midi - 60) / 42) * 0.52));
    panner.pan.value = panValue;

    const voiceGain = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';

    // Decay naturally scales shorter in upper treble and longer in bass
    const registerFactor = Math.max(0.32, Math.min(2.1, Math.pow(2, (60 - midi) / 28)));
    const naturalDecay =
      this.timbre === 'felt-upright'
        ? 2.2 * registerFactor
        : this.timbre === 'celesta-rhodes'
          ? 2.7 * registerFactor
          : 3.1 * registerFactor;

    const brightness =
      this.timbre === 'felt-upright'
        ? freq * (2.2 + vel * 2.5)
        : this.timbre === 'celesta-rhodes'
          ? freq * (4.0 + vel * 5.0)
          : freq * (3.2 + vel * 6.4);

    filter.frequency.setValueAtTime(Math.min(16500, Math.max(380, brightness)), now);
    filter.frequency.exponentialRampToValueAtTime(
      Math.max(220, freq * (this.timbre === 'felt-upright' ? 1.4 : 2.1)),
      now + Math.min(1.6, naturalDecay * 0.55)
    );
    filter.Q.value = this.timbre === 'felt-upright' ? 0.6 : 1.1;

    // Amplitude envelope
    const peakGain =
      (this.timbre === 'felt-upright' ? 0.27 : this.timbre === 'celesta-rhodes' ? 0.24 : 0.30) *
      Math.pow(vel, 1.35) *
      Math.max(0.55, Math.min(1.15, 64 / Math.max(36, midi)));

    voiceGain.gain.setValueAtTime(0.0001, now);
    voiceGain.gain.linearRampToValueAtTime(peakGain, now + (this.timbre === 'felt-upright' ? 0.011 : 0.005));
    voiceGain.gain.exponentialRampToValueAtTime(peakGain * 0.42, now + Math.min(0.45, naturalDecay * 0.2));
    voiceGain.gain.exponentialRampToValueAtTime(0.0008, now + naturalDecay);

    // Partial configuration per timbre
    const partials: Array<{ ratio: number; amp: number; type: OscillatorType; detuneCents: number }> =
      this.timbre === 'felt-upright'
        ? [
            { ratio: 1, amp: 0.72, type: 'triangle', detuneCents: -2.5 },
            { ratio: 1, amp: 0.55, type: 'sine', detuneCents: 2.8 },
            { ratio: 2, amp: 0.22, type: 'sine', detuneCents: 1.4 },
            { ratio: 3, amp: 0.07, type: 'sine', detuneCents: 3.2 },
          ]
        : this.timbre === 'celesta-rhodes'
          ? [
              { ratio: 1, amp: 0.72, type: 'sine', detuneCents: -1.8 },
              { ratio: 1, amp: 0.5, type: 'triangle', detuneCents: 2.2 },
              { ratio: 2, amp: 0.28, type: 'sine', detuneCents: 0.8 },
              { ratio: 4, amp: 0.16, type: 'sine', detuneCents: -1.2 },
              { ratio: 6.02, amp: 0.07, type: 'sine', detuneCents: 4 },
            ]
          : [
              // Concert Grand: rich unison fundamental + warm acoustic overtones with piano inharmonicity
              { ratio: 1, amp: 0.62, type: 'triangle', detuneCents: -3.2 },
              { ratio: 1, amp: 0.58, type: 'sine', detuneCents: 0 },
              { ratio: 1, amp: 0.46, type: 'sawtooth', detuneCents: 3.4 },
              { ratio: 2.001, amp: 0.31, type: 'sine', detuneCents: 1.6 },
              { ratio: 3.004, amp: 0.14, type: 'sine', detuneCents: -2.0 },
              { ratio: 4.011, amp: 0.06, type: 'sine', detuneCents: 2.5 },
            ];

    const oscs: OscillatorNode[] = [];
    for (const p of partials) {
      if (freq * p.ratio > 15500) continue;
      const osc = ctx.createOscillator();
      const pGain = ctx.createGain();
      osc.type = p.type;
      osc.frequency.setValueAtTime(freq * p.ratio, now);
      osc.detune.setValueAtTime(p.detuneCents, now);
      pGain.gain.value = p.amp;
      osc.connect(pGain);
      pGain.connect(filter);
      osc.start(now);
      oscs.push(osc);
    }

    // Hammer felt attack transient
    if (this.noiseBuffer) {
      const hammer = ctx.createBufferSource();
      hammer.buffer = this.noiseBuffer;
      const hFilter = ctx.createBiquadFilter();
      hFilter.type = 'bandpass';
      hFilter.frequency.value =
        this.timbre === 'felt-upright'
          ? Math.min(2200, freq * 2.1)
          : Math.min(4800, 700 + freq * 2.5);
      hFilter.Q.value = 1.6;
      const hGain = ctx.createGain();
      hGain.gain.value = (this.timbre === 'felt-upright' ? 0.16 : 0.12) * vel;
      hammer.connect(hFilter);
      hFilter.connect(hGain);
      hGain.connect(voiceGain);
      hammer.start(now);
    }

    filter.connect(voiceGain);
    voiceGain.connect(panner);
    if (this.dryGain) panner.connect(this.dryGain);
    if (this.wetGain) panner.connect(this.wetGain);

    let stopped = false;
    const stopAt = (releaseTime = 0.24) => {
      if (stopped) return;
      stopped = true;
      const t = ctx.currentTime;
      try {
        voiceGain.gain.cancelScheduledValues(t);
        voiceGain.gain.setValueAtTime(Math.max(0.0001, voiceGain.gain.value), t);
        voiceGain.gain.exponentialRampToValueAtTime(0.0001, t + releaseTime);
        oscs.forEach((o) => {
          try {
            o.stop(t + releaseTime + 0.03);
          } catch {
            // already stopped
          }
        });
      } catch {
        // ignore audio graph teardown edge cases
      }
    };

    const voice: ActiveVoice = { midi, stopAt, gainNode: voiceGain, sustained: false };
    this.activeVoices.set(key, voice);

    if (durationSec !== undefined) {
      const holdMs = Math.max(60, durationSec * 1000);
      window.setTimeout(() => {
        const current = this.activeVoices.get(key);
        if (!current) return;
        if (this.sustainActive) {
          current.sustained = true;
        } else {
          current.stopAt(this.timbre === 'felt-upright' ? 0.36 : 0.28);
          this.activeVoices.delete(key);
        }
      }, holdMs);
    }

    // Auto cleanup safety after natural decay finishes
    window.setTimeout(() => {
      const current = this.activeVoices.get(key);
      if (current) {
        current.stopAt(0.08);
        this.activeVoices.delete(key);
      }
    }, (naturalDecay + 0.5) * 1000);

    return key;
  }

  public releaseNote(voiceKey: string) {
    const voice = this.activeVoices.get(voiceKey);
    if (!voice) return;
    if (this.sustainActive) {
      voice.sustained = true;
      return;
    }
    voice.stopAt(0.24);
    this.activeVoices.delete(voiceKey);
  }

  public stopAll() {
    for (const voice of this.activeVoices.values()) {
      voice.stopAt(0.09);
    }
    this.activeVoices.clear();
  }

  // Crisp studio woodblock/bell metronome click
  public playMetronomeClick(accent: 'downbeat' | 'beat' | 'subdivision', volume = 0.55) {
    const ctx = this.ensureContext();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    const freq = accent === 'downbeat' ? 1320 : accent === 'beat' ? 920 : 660;
    const amp = (accent === 'downbeat' ? 0.42 : accent === 'beat' ? 0.28 : 0.16) * volume;

    osc.type = accent === 'downbeat' ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.58, now + 0.04);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(amp, now + 0.002);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);

    osc.connect(gain);
    gain.connect(this.masterGain ?? ctx.destination);
    osc.start(now);
    osc.stop(now + 0.065);
  }
}

export const pianoEngine = new PianoAudioEngine();
