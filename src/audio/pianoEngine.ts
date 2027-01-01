import { PianoTimbre } from '../types/music';
import { midiToFrequency } from '../utils/musicTheory';

export interface TimbreMetadata {
  id: PianoTimbre;
  name: string;
  nameEn: string;
  subtitle: string;
  recommendedFor: string;
  accentColor: string;
  warmth: number; // 0..100
  brightness: number; // 0..100
  resonance: number; // 0..100
}

export const PIANO_TIMBRES: TimbreMetadata[] = [
  {
    id: 'concert-grand',
    name: '音乐会九尺三角',
    nameEn: 'Steinway Concert Grand',
    subtitle: 'A4=440Hz 标准音乐会音色 · 三弦同振与云杉音板共鸣',
    recommendedFor: '通用标准 · 古典 / 宫崎骏 / 现代抒情',
    accentColor: '#C48B3B',
    warmth: 84,
    brightness: 72,
    resonance: 86,
  },
  {
    id: 'bright-grand',
    name: '明亮舞台三角',
    nameEn: 'Yamaha Bright Grand',
    subtitle: '高音如水晶般清亮颗粒感 · 灵敏锤击响应',
    recommendedFor: '二次元 / 流行 / 莫扎特 / 快板练习',
    accentColor: '#3B82B8',
    warmth: 62,
    brightness: 94,
    resonance: 78,
  },
  {
    id: 'felt-upright',
    name: '北欧毛毡立式',
    nameEn: 'Nordic Felt Upright',
    subtitle: '琴弦加装柔音毛毡 · 亲密温暖、轻柔细腻的呼吸感',
    recommendedFor: '萨蒂 / 千与千寻 / 秒速五厘米 / 深夜独奏',
    accentColor: '#5B8A6E',
    warmth: 96,
    brightness: 34,
    resonance: 68,
  },
  {
    id: 'warm-salon',
    name: '维也纳沙龙复古',
    nameEn: 'Vienna Warm Salon',
    subtitle: '醇厚中频歌唱性 · 带有微弱古典音律丰满度',
    recommendedFor: '肖邦夜曲 / 德彪西月光 / 浪漫派',
    accentColor: '#A85D6E',
    warmth: 92,
    brightness: 54,
    resonance: 88,
  },
  {
    id: 'electric-rhodes',
    name: '经典复古电钢',
    nameEn: 'Vintage Rhodes Mark I',
    subtitle: '标志性柔和金属簧片颤音与丝绒低频泛音',
    recommendedFor: '深夜爵士 / 蓝调咖啡馆 / 城市流行',
    accentColor: '#7B66B8',
    warmth: 86,
    brightness: 64,
    resonance: 82,
  },
  {
    id: 'music-box',
    name: '水晶八音盒',
    nameEn: 'Celesta & Music Box',
    subtitle: '空灵纯净的高频泛音钟鸣 · 童话般晶莹剔透',
    recommendedFor: '团子大家族 / 永远同在 / 摇篮曲',
    accentColor: '#D46B8E',
    warmth: 48,
    brightness: 96,
    resonance: 92,
  },
];

interface ActiveVoice {
  midi: number;
  stopAt: (releaseTime?: number) => void;
  sustained: boolean;
}

interface PartialSpec {
  n: number; // harmonic number
  amp: number; // base amplitude
  decayFactor: number; // relative decay multiplier (higher harmonics decay faster!)
  detuneCents?: number;
}

/**
 * Physically-modeled multi-partial acoustic piano synthesizer (Standard A4 = 440Hz Equal Temperament):
 * - Pure sine additive partials with realistic piano string inharmonicity: f_n = n * f0 * sqrt(1 + B * n^2)
 * - Per-partial independent decay envelopes (upper harmonics shimmer on attack, warm fundamental sustains)
 * - Triple-unison string micro-detuning for authentic acoustic piano chorus richness (zero harsh sawtooth buzz)
 * - Piano soundboard body formant EQ (spruce belly warmth + bridge presence)
 * - Velocity-sensitive felt hammer impact transient
 * - Procedural stereo concert-hall convolution reverb & true damper sustain pedal
 */
class PianoAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private bodyLowFilter: BiquadFilterNode | null = null;
  private bodyMidFilter: BiquadFilterNode | null = null;
  private dryGain: GainNode | null = null;
  private wetGain: GainNode | null = null;
  private convolver: ConvolverNode | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private analyser: AnalyserNode | null = null;
  private hammerBuffer: AudioBuffer | null = null;

  private activeVoices = new Map<string, ActiveVoice>();
  private sustainActive = false;
  private timbre: PianoTimbre = 'concert-grand';
  private volume = 0.84;
  private reverbMix = 0.28;

  public ensureContext(): AudioContext {
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();

      // Piano soundboard acoustic body formants (spruce soundboard warmth + gentle upper brilliance)
      this.bodyLowFilter = this.ctx.createBiquadFilter();
      this.bodyLowFilter.type = 'peaking';
      this.bodyLowFilter.frequency.value = 235;
      this.bodyLowFilter.Q.value = 0.9;
      this.bodyLowFilter.gain.value = 2.6;

      this.bodyMidFilter = this.ctx.createBiquadFilter();
      this.bodyMidFilter.type = 'peaking';
      this.bodyMidFilter.frequency.value = 1050;
      this.bodyMidFilter.Q.value = 1.1;
      this.bodyMidFilter.gain.value = 1.4;

      this.compressor = this.ctx.createDynamicsCompressor();
      this.compressor.threshold.value = -13;
      this.compressor.knee.value = 20;
      this.compressor.ratio.value = 3.5;
      this.compressor.attack.value = 0.005;
      this.compressor.release.value = 0.18;

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.volume;

      this.dryGain = this.ctx.createGain();
      this.dryGain.gain.value = 1 - this.reverbMix * 0.35;

      this.wetGain = this.ctx.createGain();
      this.wetGain.gain.value = this.reverbMix;

      this.convolver = this.ctx.createConvolver();
      this.convolver.buffer = this.createHallImpulse(this.ctx, 2.25, 2.65);

      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 256;
      this.analyser.smoothingTimeConstant = 0.82;

      // Graph: voices -> bodyLow -> bodyMid -> (dry + wet/convolver) -> compressor -> master -> analyser -> speakers
      this.bodyLowFilter.connect(this.bodyMidFilter);
      this.bodyMidFilter.connect(this.dryGain);
      this.bodyMidFilter.connect(this.wetGain);
      this.dryGain.connect(this.compressor);
      this.wetGain.connect(this.convolver);
      this.convolver.connect(this.compressor);
      this.compressor.connect(this.masterGain);
      this.masterGain.connect(this.analyser);
      this.analyser.connect(this.ctx.destination);

      this.hammerBuffer = this.createHammerNoiseBuffer(this.ctx);
      this.applyTimbreEQ();
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private applyTimbreEQ() {
    if (!this.ctx || !this.bodyLowFilter || !this.bodyMidFilter) return;
    const now = this.ctx.currentTime;
    const eqByTimbre: Record<PianoTimbre, { lowGain: number; midFreq: number; midGain: number }> = {
      'concert-grand': { lowGain: 2.5, midFreq: 1050, midGain: 1.4 },
      'bright-grand': { lowGain: 1.2, midFreq: 2100, midGain: 3.4 },
      'felt-upright': { lowGain: 4.0, midFreq: 680, midGain: -2.5 },
      'warm-salon': { lowGain: 3.4, midFreq: 860, midGain: 1.2 },
      'electric-rhodes': { lowGain: 2.8, midFreq: 1450, midGain: 1.8 },
      'music-box': { lowGain: -3.0, midFreq: 3200, midGain: 4.0 },
    };
    const cfg = eqByTimbre[this.timbre];
    this.bodyLowFilter.gain.setTargetAtTime(cfg.lowGain, now, 0.04);
    this.bodyMidFilter.frequency.setTargetAtTime(cfg.midFreq, now, 0.04);
    this.bodyMidFilter.gain.setTargetAtTime(cfg.midGain, now, 0.04);
  }

  private createHallImpulse(ctx: AudioContext, durationSec: number, decay: number): AudioBuffer {
    const rate = ctx.sampleRate;
    const length = Math.floor(rate * durationSec);
    const buffer = ctx.createBuffer(2, length, rate);
    for (let ch = 0; ch < 2; ch++) {
      const data = buffer.getChannelData(ch);
      let lp = 0;
      const preDelaySamples = Math.floor(rate * (0.012 + ch * 0.004));
      for (let i = 0; i < length; i++) {
        if (i < preDelaySamples) {
          data[i] = 0;
          continue;
        }
        const t = (i - preDelaySamples) / (length - preDelaySamples);
        const env = Math.pow(1 - t, decay);
        const white = (Math.random() * 2 - 1) * env;
        lp = lp * 0.76 + white * 0.24;
        data[i] = lp * 0.62;
      }
    }
    return buffer;
  }

  private createHammerNoiseBuffer(ctx: AudioContext): AudioBuffer {
    const length = Math.floor(ctx.sampleRate * 0.038);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let smooth = 0;
    for (let i = 0; i < length; i++) {
      const env = Math.exp(-i / (ctx.sampleRate * 0.0065));
      const raw = (Math.random() * 2 - 1) * env;
      smooth = smooth * 0.52 + raw * 0.48;
      data[i] = smooth;
    }
    return buffer;
  }

  public setTimbre(timbre: PianoTimbre) {
    this.timbre = timbre;
    this.applyTimbreEQ();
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

  public getVolume(): number {
    return this.volume;
  }

  public setReverbMix(mix: number) {
    this.reverbMix = Math.max(0, Math.min(0.75, mix));
    if (this.ctx && this.dryGain && this.wetGain) {
      this.dryGain.gain.setTargetAtTime(1 - this.reverbMix * 0.35, this.ctx.currentTime, 0.03);
      this.wetGain.gain.setTargetAtTime(this.reverbMix, this.ctx.currentTime, 0.03);
    }
  }

  public getReverbMix(): number {
    return this.reverbMix;
  }

  public setSustain(active: boolean) {
    this.sustainActive = active;
    if (!active) {
      for (const [voiceId, voice] of this.activeVoices.entries()) {
        if (voice.sustained) {
          voice.stopAt(0.24);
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

  // Play a brief luminous Cmaj9 arpeggio so users can audition any timbre immediately
  public previewTimbre(timbre?: PianoTimbre) {
    const prev = this.timbre;
    if (timbre) this.setTimbre(timbre);
    const chord = [48, 55, 60, 64, 67, 71, 74]; // C3 G3 C4 E4 G4 B4 D5
    chord.forEach((midi, idx) => {
      window.setTimeout(() => {
        this.playNote(midi, 0.62 + idx * 0.03, 1.35);
      }, idx * 72);
    });
    if (timbre && timbre !== prev) {
      // Keep newly chosen timbre active when auditioning for selection
    }
  }

  private getTimbrePartialModel(midi: number, vel: number): {
    partials: PartialSpec[];
    inharmonicityB: number;
    attackSec: number;
    baseDecaySec: number;
    hammerLevel: number;
    hammerFreq: number;
    unisonDetune: number;
    tremoloHz?: number;
  } {
    // Piano strings in the bass are stiffer/longer; treble strings decay much faster
    const registerScale = Math.max(0.26, Math.min(2.35, Math.pow(2, (60 - midi) / 25)));
    const velBright = Math.pow(vel, 0.85);
    // Real piano inharmonicity coefficient B scales upward with pitch
    const B = 0.00008 + Math.max(0, midi - 36) * 0.0000075;

    switch (this.timbre) {
      case 'bright-grand':
        return {
          inharmonicityB: B * 1.05,
          attackSec: 0.0035,
          baseDecaySec: 3.1 * registerScale,
          hammerLevel: 0.16 * vel,
          hammerFreq: Math.min(5400, 1200 + midiToFrequency(midi) * 2.8),
          unisonDetune: 1.4,
          partials: [
            { n: 1, amp: 1.0, decayFactor: 1.0 },
            { n: 2, amp: 0.56 * (0.65 + 0.35 * velBright), decayFactor: 0.72 },
            { n: 3, amp: 0.32 * velBright, decayFactor: 0.52 },
            { n: 4, amp: 0.21 * velBright, decayFactor: 0.38 },
            { n: 5, amp: 0.13 * velBright, decayFactor: 0.28 },
            { n: 6, amp: 0.08 * velBright, decayFactor: 0.2 },
            { n: 7, amp: 0.045 * velBright, decayFactor: 0.14 },
          ],
        };

      case 'felt-upright':
        return {
          inharmonicityB: B * 1.35,
          attackSec: 0.015, // soft wool felt mute
          baseDecaySec: 2.35 * registerScale,
          hammerLevel: 0.19 * vel, // intimate wooden felt thump
          hammerFreq: Math.min(1100, 320 + midiToFrequency(midi) * 1.2),
          unisonDetune: 2.3,
          partials: [
            { n: 1, amp: 1.0, decayFactor: 1.0 },
            { n: 2, amp: 0.28 * (0.5 + 0.5 * velBright), decayFactor: 0.58 },
            { n: 3, amp: 0.09 * velBright, decayFactor: 0.35 },
            { n: 4, amp: 0.03 * velBright, decayFactor: 0.22 },
          ],
        };

      case 'warm-salon':
        return {
          inharmonicityB: B * 1.15,
          attackSec: 0.007,
          baseDecaySec: 3.4 * registerScale,
          hammerLevel: 0.11 * vel,
          hammerFreq: Math.min(2600, 680 + midiToFrequency(midi) * 1.8),
          unisonDetune: 2.6,
          partials: [
            { n: 1, amp: 1.0, decayFactor: 1.0 },
            { n: 2, amp: 0.44 * (0.6 + 0.4 * velBright), decayFactor: 0.76 },
            { n: 3, amp: 0.18 * velBright, decayFactor: 0.5 },
            { n: 4, amp: 0.08 * velBright, decayFactor: 0.32 },
            { n: 5, amp: 0.035 * velBright, decayFactor: 0.2 },
          ],
        };

      case 'electric-rhodes':
        return {
          inharmonicityB: 0.00002,
          attackSec: 0.005,
          baseDecaySec: 2.9 * registerScale,
          hammerLevel: 0.08 * vel,
          hammerFreq: 1800,
          unisonDetune: 0.8,
          tremoloHz: 4.4,
          partials: [
            { n: 1, amp: 1.0, decayFactor: 1.0 },
            { n: 2, amp: 0.24 * velBright, decayFactor: 0.65 },
            { n: 3, amp: 0.14 * velBright, decayFactor: 0.4 },
            { n: 7, amp: 0.11 * velBright, decayFactor: 0.09 }, // signature Rhodes bell tine ping!
          ],
        };

      case 'music-box':
        return {
          inharmonicityB: 0.00035,
          attackSec: 0.002,
          baseDecaySec: 2.5 * Math.max(0.45, registerScale * 0.85),
          hammerLevel: 0.06 * vel,
          hammerFreq: 4200,
          unisonDetune: 0.5,
          partials: [
            { n: 1, amp: 0.92, decayFactor: 1.0 },
            { n: 2, amp: 0.42, decayFactor: 0.78 },
            { n: 4, amp: 0.22 * velBright, decayFactor: 0.45 },
            { n: 6.27, amp: 0.11 * velBright, decayFactor: 0.22 }, // crystalline celesta bell overtone
          ],
        };

      case 'concert-grand':
      default:
        // Authentic Steinway-style balanced harmonic roll-off (rich warmth + singing clarity, zero buzz)
        return {
          inharmonicityB: B,
          attackSec: 0.0045,
          baseDecaySec: 3.35 * registerScale,
          hammerLevel: 0.13 * vel,
          hammerFreq: Math.min(3800, 820 + midiToFrequency(midi) * 2.2),
          unisonDetune: 1.65,
          partials: [
            { n: 1, amp: 1.0, decayFactor: 1.0 },
            { n: 2, amp: 0.48 * (0.6 + 0.4 * velBright), decayFactor: 0.74 },
            { n: 3, amp: 0.24 * velBright, decayFactor: 0.54 },
            { n: 4, amp: 0.14 * velBright, decayFactor: 0.38 },
            { n: 5, amp: 0.075 * velBright, decayFactor: 0.26 },
            { n: 6, amp: 0.04 * velBright, decayFactor: 0.18 },
          ],
        };
    }
  }

  public playNote(
    midi: number,
    velocity = 0.75,
    durationSec?: number,
    voiceKey?: string
  ): string {
    const ctx = this.ensureContext();
    const now = ctx.currentTime;
    const f0 = midiToFrequency(midi);
    const vel = Math.max(0.08, Math.min(1, velocity));
    const key = voiceKey ?? `note-${midi}-${now}-${Math.random().toString(36).slice(2, 6)}`;

    const existing = this.activeVoices.get(key);
    if (existing) {
      existing.stopAt(0.045);
      this.activeVoices.delete(key);
    }

    // Gentle voice stealing cap for rich polyphony without CPU spikes
    if (this.activeVoices.size > 40) {
      const oldestKey = this.activeVoices.keys().next().value;
      if (oldestKey) {
        this.activeVoices.get(oldestKey)?.stopAt(0.06);
        this.activeVoices.delete(oldestKey);
      }
    }

    const model = this.getTimbrePartialModel(midi, vel);

    // Stereo pianist-perspective imaging (low bass slightly left, high treble slightly right)
    const panner = ctx.createStereoPanner();
    panner.pan.value = Math.max(-0.5, Math.min(0.5, ((midi - 60) / 42) * 0.48));

    const voiceGain = ctx.createGain();
    const registerVolumeBalance = Math.max(0.58, Math.min(1.18, 62 / Math.max(36, midi)));
    const masterLevel = 0.24 * Math.pow(vel, 1.32) * registerVolumeBalance;
    voiceGain.gain.setValueAtTime(1.0, now);

    const oscs: OscillatorNode[] = [];

    // Build authentic pure-sine multi-partial string stack with piano inharmonicity & independent decay!
    for (const p of model.partials) {
      const inharmonicFreq = p.n * f0 * Math.sqrt(1 + model.inharmonicityB * p.n * p.n);
      if (inharmonicFreq > 15200) continue;

      const decaySec = Math.max(0.14, model.baseDecaySec * p.decayFactor);

      // Fundamental (n === 1) gets dual/triple-string unison chorus for genuine acoustic piano body!
      const stringDetunes =
        p.n === 1
          ? [-model.unisonDetune, model.unisonDetune]
          : [p.detuneCents ?? 0];

      const perStringAmp = (masterLevel * p.amp) / stringDetunes.length;

      for (const detune of stringDetunes) {
        const osc = ctx.createOscillator();
        const pGain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(inharmonicFreq, now);
        osc.detune.setValueAtTime(detune, now);

        pGain.gain.setValueAtTime(0.0001, now);
        pGain.gain.linearRampToValueAtTime(perStringAmp, now + model.attackSec);
        // Natural two-stage piano string decay (initial prompt drop + singing aftersound!)
        pGain.gain.exponentialRampToValueAtTime(
          Math.max(0.0004, perStringAmp * 0.46),
          now + Math.min(0.42, decaySec * 0.22)
        );
        pGain.gain.exponentialRampToValueAtTime(0.0003, now + decaySec);

        osc.connect(pGain);
        pGain.connect(voiceGain);
        osc.start(now);
        oscs.push(osc);
      }
    }

    // Optional Rhodes gentle stereo tremolo LFO
    let lfo: OscillatorNode | null = null;
    if (model.tremoloHz) {
      lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.frequency.value = model.tremoloHz;
      lfoGain.gain.value = 0.09;
      lfo.connect(lfoGain);
      lfoGain.connect(voiceGain.gain);
      lfo.start(now);
    }

    // Realistic felt hammer impact transient
    if (this.hammerBuffer && model.hammerLevel > 0.01) {
      const hammer = ctx.createBufferSource();
      hammer.buffer = this.hammerBuffer;
      const hFilter = ctx.createBiquadFilter();
      hFilter.type = 'bandpass';
      hFilter.frequency.value = model.hammerFreq;
      hFilter.Q.value = 1.4;
      const hGain = ctx.createGain();
      hGain.gain.value = model.hammerLevel * 0.65;
      hammer.connect(hFilter);
      hFilter.connect(hGain);
      hGain.connect(voiceGain);
      hammer.start(now);
    }

    voiceGain.connect(panner);
    if (this.bodyLowFilter) {
      panner.connect(this.bodyLowFilter);
    } else if (this.masterGain) {
      panner.connect(this.masterGain);
    }

    let stopped = false;
    const stopAt = (releaseTime = 0.22) => {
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
        if (lfo) {
          try {
            lfo.stop(t + releaseTime + 0.03);
          } catch {}
        }
      } catch {}
    };

    const voice: ActiveVoice = { midi, stopAt, sustained: false };
    this.activeVoices.set(key, voice);

    if (durationSec !== undefined) {
      const holdMs = Math.max(60, durationSec * 1000);
      window.setTimeout(() => {
        const current = this.activeVoices.get(key);
        if (!current) return;
        if (this.sustainActive) {
          current.sustained = true;
        } else {
          current.stopAt(this.timbre === 'felt-upright' ? 0.34 : 0.25);
          this.activeVoices.delete(key);
        }
      }, holdMs);
    }

    window.setTimeout(() => {
      const current = this.activeVoices.get(key);
      if (current) {
        current.stopAt(0.08);
        this.activeVoices.delete(key);
      }
    }, (model.baseDecaySec + 0.6) * 1000);

    return key;
  }

  public releaseNote(voiceKey: string) {
    const voice = this.activeVoices.get(voiceKey);
    if (!voice) return;
    if (this.sustainActive) {
      voice.sustained = true;
      return;
    }
    voice.stopAt(0.22);
    this.activeVoices.delete(voiceKey);
  }

  public stopAll() {
    for (const voice of this.activeVoices.values()) {
      voice.stopAt(0.08);
    }
    this.activeVoices.clear();
  }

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
