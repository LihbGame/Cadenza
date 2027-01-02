/**
 * Self-contained AudioWorkletProcessor source string loaded via Blob URL.
 * Works identically in Vite dev, web builds, and Electron packaged file:// app.asar!
 *
 * Runs entirely on the OS high-priority real-time AudioRenderThread:
 * - Zero AudioNode allocations during playback
 * - Stereo real-sample PCM playback (Yamaha C5 Grand, Vintage Rhodes, Concert Celesta)
 * - Velocity-coupled dynamic spectral sculpting + anti-machine-gun micro-variation
 * - 12-string sympathetic open-string pedal resonance bank + subtle felt damper key-off noise
 * - Smooth acoustic register balance + melody/accompaniment voicing filter tint
 * - Sample-accurate built-in Score Sequencer with continuous Rubato Tempo Curve,
 *   CC64 Damper Pedal timeline, A-B loop wraparound, and unified beat-locked Metronome!
 */
export const PIANO_WORKLET_SOURCE = /* js */ `
const MAX_VOICES = 48;
const MAX_PER_PITCH = 2;
const MAX_KEYOFFS = 8;
const TWO_PI = Math.PI * 2;

const TIMBRE_CFG = {
  'concert-grand': {
    bank: 'piano', gainScale: 0.92, velGamma: 1.48, attackSec: 0.0018, releaseSec: 0.30,
    undampedHigh: true, fMin: 1400, fMax: 19000, darken: 0.74, stereoW: 0.24,
    tremHz: 0, tremDepth: 0, hammerBite: 0.14, sympGain: 0.11, keyOffGain: 0.026
  },
  'bright-grand': {
    bank: 'piano', gainScale: 0.90, velGamma: 1.40, attackSec: 0.0012, releaseSec: 0.25,
    undampedHigh: true, fMin: 2400, fMax: 20000, darken: 0.82, stereoW: 0.28,
    tremHz: 0, tremDepth: 0, hammerBite: 0.18, sympGain: 0.09, keyOffGain: 0.024
  },
  'felt-upright': {
    bank: 'piano', gainScale: 1.00, velGamma: 1.45, attackSec: 0.007, releaseSec: 0.36,
    undampedHigh: false, fMin: 1150, fMax: 5400, darken: 0.70, stereoW: 0.18,
    tremHz: 0, tremDepth: 0, hammerBite: 0.04, sympGain: 0.09, keyOffGain: 0.032
  },
  'warm-salon': {
    bank: 'piano', gainScale: 0.95, velGamma: 1.50, attackSec: 0.0038, releaseSec: 0.34,
    undampedHigh: true, fMin: 1250, fMax: 9800, darken: 0.70, stereoW: 0.21,
    tremHz: 0, tremDepth: 0, hammerBite: 0.10, sympGain: 0.12, keyOffGain: 0.028
  },
  'electric-rhodes': {
    bank: 'rhodes', gainScale: 0.86, velGamma: 1.40, attackSec: 0.002, releaseSec: 0.28,
    undampedHigh: false, fMin: 1400, fMax: 14500, darken: 0.78, stereoW: 0.30,
    tremHz: 4.2, tremDepth: 0.24, hammerBite: 0.09, sympGain: 0.0, keyOffGain: 0.012
  },
  'music-box': {
    bank: 'celesta', gainScale: 0.88, velGamma: 1.35, attackSec: 0.0012, releaseSec: 0.45,
    undampedHigh: true, fMin: 3200, fMax: 20000, darken: 0.88, stereoW: 0.32,
    tremHz: 0, tremDepth: 0, hammerBite: 0.0, sympGain: 0.04, keyOffGain: 0.0
  }
};

function midiToFreq(m) {
  return 440 * Math.pow(2, (m - 69) / 12);
}

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

// Smooth Salamander-calibrated acoustic register balance (controls bass/tenor weight 38..58, lifts singing treble 64..88)
function registerBalance(midi) {
  if (midi <= 38) return 0.78;
  if (midi < 58) return 0.78 + ((midi - 38) / 20) * 0.16; // 0.78 -> 0.94
  if (midi < 64) return 0.94 + ((midi - 58) / 6) * 0.08;  // 0.94 -> 1.02
  if (midi <= 88) return 1.02 + ((midi - 64) / 24) * 0.13; // 1.02 -> 1.15
  return 1.15;
}

class CadenzaPianoWorklet extends AudioWorkletProcessor {
  constructor() {
    super();
    this.banks = { piano: [], rhodes: [], celesta: [] };
    this.timbreId = 'concert-grand';
    this.sustainActive = false;
    this.seqPedalDown = false;
    this.rngState = 2463534242;

    // Pre-allocated voice pool (ZERO garbage collection on the real-time audio thread!)
    this.voices = [];
    for (let i = 0; i < MAX_VOICES; i++) {
      this.voices.push({
        active: false,
        id: '',
        midi: 60,
        isSample: true,
        chL: null,
        chR: null,
        len: 0,
        pos: 0,
        rate: 1,
        delaySamples: 0,
        // Fallback oscillator state (only during first few ms before samples finish decoding)
        phase: 0,
        phaseInc: 0,
        // Envelope
        ageSamples: 0,
        holdSamples: 0, // < 0 means live held key until noteOff
        attackSamples: 80,
        peakGain: 0.5,
        env: 0,
        releasing: false,
        sustained: false,
        relMult: 0.999,
        // Velocity-tracked 2-stage wool-hammer lowpass filter + forte harmonic sheen
        lpL1: 0, lpL2: 0,
        lpR1: 0, lpR2: 0,
        alphaCur: 0.9,
        alphaTarget: 0.7,
        alphaDecay: 0.9999,
        biteCur: 0,
        biteDecay: 0.9997,
        // Stereo pan & optional Rhodes autopan LFO
        basePan: 0,
        tremPhase: 0,
        tremInc: 0,
        tremDepth: 0,
        bornSeq: 0,
      });
    }
    this.voiceBirthSeq = 0;

    // 12-string sympathetic open-string pedal resonance bank (C4..B4 vocal soundboard overtones, sample-rate normalized!)
    this.sympRes = [];
    const rOpen = Math.exp(-1 / (1.45 * sampleRate));
    const rDamp = Math.exp(-1 / (0.09 * sampleRate));
    for (let k = 0; k < 12; k++) {
      const freq = midiToFreq(60 + k); // C4..B4 warm acoustic singing overtone band
      const w = (TWO_PI * freq) / sampleRate;
      const pan = ((k / 11) * 2 - 1) * 0.45;
      const panAng = (pan + 1) * 0.7853981634;
      this.sympRes.push({
        cosW: Math.cos(w),
        sinW: Math.sin(w),
        re: 0,
        im: 0,
        gainL: Math.cos(panAng),
        gainR: Math.sin(panAng),
      });
    }
    this.sympROpen = rOpen;
    this.sympRDamp = rDamp;
    this.sympOneMinusR = 1 - rOpen;
    this.sympLpL = 0;
    this.sympLpR = 0;

    // Pre-allocated subtle felt damper key-off noise pool
    this.keyOffs = [];
    for (let i = 0; i < MAX_KEYOFFS; i++) {
      this.keyOffs.push({
        active: false,
        age: 0,
        total: 1,
        amp: 0,
        lp: 0,
        hp: 0,
        alphaLp: 0.08,
        panL: 0.7,
        panR: 0.7,
      });
    }
    this.keyOffCursor = 0;

    // Lightweight woodblock metronome transient pool
    this.clicks = [];

    // Unified Metronome state (sample-locked to sequence when playing, free-running when paused!)
    this.metroEnabled = false;
    this.metroBpm = 100;
    this.metroBeatsPerBar = 4;
    this.metroSubdivision = 1;
    this.metroVolume = 0.55;
    this.nextSeqMetroGrid = 0;
    this.freeMetroCountdown = 0;
    this.freeMetroStep = 0;

    // Sample-accurate built-in Score Sequencer (runs completely inside AudioRenderThread!)
    this.seqPlaying = false;
    this.seqBeat = 0;
    this.seqBpm = 100;
    this.seqLiveBpm = 100;
    this.seqHandMode = 0; // 0:both, 1:right, 2:left, 3:accompany-lh, 4:accompany-rh
    this.seqLoopEnabled = false;
    this.seqLoopStart = 0;
    this.seqLoopEnd = 16;
    this.seqTotalBeats = 16;
    this.seqTempoPyramid = false;
    this.seqStartBeats = new Float32Array(0);
    this.seqMidis = new Uint8Array(0);
    this.seqVels = new Float32Array(0);
    this.seqAcousticBeats = new Float32Array(0);
    this.seqHands = new Uint8Array(0); // 0 = right, 1 = left
    this.seqRoles = new Uint8Array(0); // 0 = melody, 1 = inner, 2 = bass/accomp
    this.seqCount = 0;
    this.seqCursor = 0;

    // Sequenced CC64 damper pedal timeline (for sympathetic resonance & crisp repedaling)
    this.seqPedalBeats = new Float32Array(0);
    this.seqPedalStates = new Uint8Array(0);
    this.seqPedalCount = 0;
    this.seqPedalCursor = 0;

    // Continuous piecewise-linear Tempo Curve (Rubato in Expressive Mode, flat 1.0 in Strict Mode)
    this.seqTempoBeats = new Float32Array([0, 16]);
    this.seqTempoFactors = new Float32Array([1, 1]);
    this.seqTempoCount = 2;

    this.clockEmitCounter = 0;

    this.port.onmessage = (e) => this.handleMessage(e.data);
  }

  nextRand() {
    let x = this.rngState | 0;
    x ^= x << 13;
    x ^= x >>> 17;
    x ^= x << 5;
    this.rngState = x;
    return ((x >>> 0) & 0x7fffffff) / 0x80000000;
  }

  evalTempoFactor(beat) {
    const n = this.seqTempoCount;
    if (n <= 0) return 1.0;
    const tb = this.seqTempoBeats;
    const tf = this.seqTempoFactors;
    if (beat <= tb[0]) return tf[0];
    if (beat >= tb[n - 1]) return tf[n - 1];
    let lo = 0;
    let hi = n - 1;
    while (lo + 1 < hi) {
      const mid = (lo + hi) >>> 1;
      if (tb[mid] <= beat) lo = mid;
      else hi = mid;
    }
    const span = tb[hi] - tb[lo];
    if (span <= 0.0001) return tf[lo];
    const t = (beat - tb[lo]) / span;
    return tf[lo] + (tf[hi] - tf[lo]) * t;
  }

  setSeqPedalState(nextDown) {
    const val = Boolean(nextDown);
    if (this.seqPedalDown !== val) {
      this.seqPedalDown = val;
      this.port.postMessage({ type: 'pedalState', active: val });
    }
  }

  syncPedalStateAtBeat(beat) {
    let down = false;
    let idx = 0;
    while (idx < this.seqPedalCount && this.seqPedalBeats[idx] <= beat) {
      down = this.seqPedalStates[idx] === 1;
      idx++;
    }
    this.seqPedalCursor = idx;
    this.setSeqPedalState(down);
  }

  pushClick(accent, volume, delaySamples) {
    const freq = accent === 'downbeat' ? 1480 : accent === 'beat' ? 1040 : 760;
    const amp = (accent === 'downbeat' ? 0.36 : accent === 'beat' ? 0.24 : 0.14) * volume;
    this.clicks.push({
      delay: Math.max(0, delaySamples | 0),
      age: 0,
      total: Math.floor(0.045 * sampleRate),
      phase: 0,
      freqStart: freq,
      freqEnd: freq * 0.52,
      amp,
      isTri: accent === 'downbeat',
    });
    if (this.clicks.length > 8) this.clicks.shift();
  }

  triggerKeyOff(v) {
    const cfg = TIMBRE_CFG[this.timbreId] || TIMBRE_CFG['concert-grand'];
    if (!cfg.keyOffGain || !v.isSample || v.midi >= 90 || v.env < 0.04) return;
    if (this.sustainActive || this.seqPedalDown) return;

    const k = this.keyOffs[this.keyOffCursor];
    this.keyOffCursor = (this.keyOffCursor + 1) % MAX_KEYOFFS;
    k.active = true;
    k.age = 0;
    k.total = Math.max(240, Math.floor(0.024 * sampleRate));
    k.amp = Math.min(0.045, v.env * cfg.keyOffGain * (v.midi < 54 ? 1.25 : 0.9));
    k.lp = 0;
    k.hp = 0;
    const cutoff = clamp(180 + (v.midi - 21) * 3.4, 180, 440);
    k.alphaLp = 1 - Math.exp((-TWO_PI * cutoff) / sampleRate);
    const panAng = (v.basePan + 1) * 0.7853981634;
    k.panL = Math.cos(panAng);
    k.panR = Math.sin(panAng);
  }

  handleMessage(msg) {
    if (!msg || !msg.type) return;
    switch (msg.type) {
      case 'addSample': {
        const list = this.banks[msg.bank];
        if (!list) return;
        const existingIdx = list.findIndex((s) => s.midi === msg.midi);
        const entry = {
          midi: msg.midi,
          chL: msg.chL,
          chR: msg.chR || msg.chL,
          len: msg.chL.length,
          onsetSample: Math.floor((msg.onsetOffsetSec || 0) * (msg.sampleRate || sampleRate)),
          sampleRateRatio: (msg.sampleRate || sampleRate) / sampleRate,
        };
        if (existingIdx >= 0) list[existingIdx] = entry;
        else list.push(entry);
        break;
      }

      case 'setTimbre': {
        if (TIMBRE_CFG[msg.timbre]) this.timbreId = msg.timbre;
        break;
      }

      case 'setSustain': {
        const active = Boolean(msg.active);
        this.sustainActive = active;
        if (!active) {
          const cfg = TIMBRE_CFG[this.timbreId] || TIMBRE_CFG['concert-grand'];
          for (let i = 0; i < MAX_VOICES; i++) {
            const v = this.voices[i];
            if (v.active && v.sustained) {
              v.sustained = false;
              this.beginRelease(v, cfg.releaseSec * (v.midi < 48 ? 1.28 : 1.0), false);
            }
          }
        }
        break;
      }

      case 'setMetronome': {
        const wasEnabled = this.metroEnabled;
        if (msg.enabled !== undefined) this.metroEnabled = Boolean(msg.enabled);
        if (msg.bpm !== undefined) this.metroBpm = Math.max(20, Math.min(260, msg.bpm));
        if (msg.beatsPerBar !== undefined) this.metroBeatsPerBar = Math.max(1, msg.beatsPerBar);
        if (msg.subdivision !== undefined) this.metroSubdivision = Math.max(1, Math.min(4, msg.subdivision | 0));
        if (msg.volume !== undefined) this.metroVolume = clamp(msg.volume, 0, 1);

        if (this.metroEnabled) {
          if (this.seqPlaying) {
            this.nextSeqMetroGrid = Math.ceil((this.seqBeat - 0.0005) * this.metroSubdivision);
          } else if (!wasEnabled) {
            this.freeMetroStep = 0;
            this.freeMetroCountdown = Math.floor(0.015 * sampleRate);
          }
        }
        break;
      }

      case 'noteOn': {
        const delaySec = msg.audioStartTime ? Math.max(0, msg.audioStartTime - currentTime) : 0;
        const delaySamples = Math.floor(delaySec * sampleRate);
        this.triggerVoice(
          msg.midi,
          msg.velocity ?? 0.75,
          msg.durationSec,
          msg.voiceKey || '',
          delaySamples,
          msg.voicingRole ?? 0
        );
        break;
      }

      case 'noteOff': {
        const cfg = TIMBRE_CFG[this.timbreId] || TIMBRE_CFG['concert-grand'];
        for (let i = 0; i < MAX_VOICES; i++) {
          const v = this.voices[i];
          if (v.active && v.id === msg.voiceKey) {
            if (this.sustainActive) {
              v.sustained = true;
            } else if (cfg.undampedHigh && v.midi >= 90) {
              v.id = '';
            } else {
              this.beginRelease(v, cfg.releaseSec * (v.midi < 48 ? 1.28 : 1.0), false);
              v.id = '';
            }
          }
        }
        break;
      }

      case 'stopAll': {
        this.setSeqPedalState(false);
        for (let i = 0; i < MAX_VOICES; i++) {
          const v = this.voices[i];
          if (v.active) {
            if (v.delaySamples > 0) {
              v.active = false;
            } else {
              this.beginRelease(v, 0.045, true);
            }
            v.id = '';
            v.sustained = false;
          }
        }
        break;
      }

      case 'metronomeClick': {
        const delaySec = msg.audioTime ? Math.max(0, msg.audioTime - currentTime) : 0;
        this.pushClick(msg.accent || 'beat', msg.volume ?? 0.55, Math.floor(delaySec * sampleRate));
        break;
      }

      case 'loadSequence': {
        this.seqStartBeats = msg.startBeats;
        this.seqMidis = msg.midis;
        this.seqVels = msg.vels;
        this.seqAcousticBeats = msg.acousticBeats;
        this.seqHands = msg.hands;
        this.seqRoles = msg.voicingRoles || new Uint8Array(msg.startBeats ? msg.startBeats.length : 0);
        this.seqCount = msg.startBeats ? msg.startBeats.length : 0;
        this.seqTotalBeats = msg.totalBeats || 16;

        this.seqPedalBeats = msg.pedalBeats || new Float32Array(0);
        this.seqPedalStates = msg.pedalStates || new Uint8Array(0);
        this.seqPedalCount = this.seqPedalBeats.length;

        if (msg.tempoBeats && msg.tempoFactors && msg.tempoBeats.length > 0) {
          this.seqTempoBeats = msg.tempoBeats;
          this.seqTempoFactors = msg.tempoFactors;
          this.seqTempoCount = msg.tempoBeats.length;
        } else {
          this.seqTempoBeats = new Float32Array([0, this.seqTotalBeats]);
          this.seqTempoFactors = new Float32Array([1, 1]);
          this.seqTempoCount = 2;
        }

        this.seqCursor = this.lowerBound(this.seqBeat - 0.002);
        this.syncPedalStateAtBeat(this.seqBeat);
        break;
      }

      case 'startSequence': {
        this.seqBeat = Math.max(0, msg.startBeat ?? 0);
        this.seqBpm = Math.max(15, msg.effBpm ?? 100);
        this.seqHandMode = msg.handMode ?? 0;
        this.seqLoopEnabled = Boolean(msg.loopEnabled);
        this.seqLoopStart = msg.loopStart ?? 0;
        this.seqLoopEnd = msg.loopEnd ?? this.seqTotalBeats;
        this.seqTempoPyramid = Boolean(msg.tempoPyramid);
        if (this.seqLoopEnabled && (this.seqBeat < this.seqLoopStart - 0.01 || this.seqBeat >= this.seqLoopEnd - 0.01)) {
          this.seqBeat = this.seqLoopStart;
        }
        this.seqCursor = this.lowerBound(this.seqBeat - 0.002);
        this.syncPedalStateAtBeat(this.seqBeat);
        this.nextSeqMetroGrid = Math.ceil((this.seqBeat - 0.0005) * this.metroSubdivision);
        this.seqLiveBpm = Math.max(15, this.seqBpm * this.evalTempoFactor(this.seqBeat));
        this.seqPlaying = true;
        this.clockEmitCounter = 0;
        this.port.postMessage({
          type: 'clock',
          beat: this.seqBeat,
          audioTime: currentTime,
          bpm: this.seqLiveBpm,
          playing: true,
        });
        break;
      }

      case 'stopSequence': {
        this.seqPlaying = false;
        this.setSeqPedalState(false);
        if (this.metroEnabled) {
          this.freeMetroCountdown = Math.floor(0.05 * sampleRate);
        }
        if (msg.stopVoices !== false) {
          for (let i = 0; i < MAX_VOICES; i++) {
            const v = this.voices[i];
            if (v.active && v.id.startsWith('seq-')) {
              if (v.delaySamples > 0) v.active = false;
              else this.beginRelease(v, 0.05, true);
              v.id = '';
            }
          }
        }
        this.port.postMessage({
          type: 'clock',
          beat: this.seqBeat,
          audioTime: currentTime,
          bpm: this.seqLiveBpm,
          playing: false,
        });
        break;
      }

      case 'updateSequenceParams': {
        if (msg.effBpm !== undefined) this.seqBpm = Math.max(15, msg.effBpm);
        if (msg.handMode !== undefined) this.seqHandMode = msg.handMode;
        if (msg.loopEnabled !== undefined) this.seqLoopEnabled = Boolean(msg.loopEnabled);
        if (msg.loopStart !== undefined) this.seqLoopStart = msg.loopStart;
        if (msg.loopEnd !== undefined) this.seqLoopEnd = msg.loopEnd;
        if (msg.tempoPyramid !== undefined) this.seqTempoPyramid = Boolean(msg.tempoPyramid);
        if (msg.tempoBeats && msg.tempoFactors && msg.tempoBeats.length > 0) {
          this.seqTempoBeats = msg.tempoBeats;
          this.seqTempoFactors = msg.tempoFactors;
          this.seqTempoCount = msg.tempoBeats.length;
        }
        if (msg.seekBeat !== undefined) {
          this.seqBeat = Math.max(0, msg.seekBeat);
          this.seqCursor = this.lowerBound(this.seqBeat - 0.002);
          this.syncPedalStateAtBeat(this.seqBeat);
          this.nextSeqMetroGrid = Math.ceil((this.seqBeat - 0.0005) * this.metroSubdivision);
          this.seqLiveBpm = Math.max(15, this.seqBpm * this.evalTempoFactor(this.seqBeat));
          this.port.postMessage({
            type: 'clock',
            beat: this.seqBeat,
            audioTime: currentTime,
            bpm: this.seqLiveBpm,
            playing: this.seqPlaying,
          });
        }
        break;
      }
    }
  }

  lowerBound(targetBeat) {
    let lo = 0;
    let hi = this.seqCount;
    const arr = this.seqStartBeats;
    while (lo < hi) {
      const mid = (lo + hi) >>> 1;
      if (arr[mid] < targetBeat) lo = mid + 1;
      else hi = mid;
    }
    return lo;
  }

  shouldAutoPlayHand(hand) {
    const m = this.seqHandMode;
    if (m === 0) return true;
    if (m === 1) return hand === 0;
    if (m === 2) return hand === 1;
    if (m === 3) return hand === 1;
    if (m === 4) return hand === 0;
    return true;
  }

  findClosestSample(bankId, midi) {
    const list = this.banks[bankId];
    if (!list || list.length === 0) return null;
    let best = null;
    let bestDist = 999;
    for (let i = 0; i < list.length; i++) {
      const s = list[i];
      const d = Math.abs(s.midi - midi);
      if (d < bestDist) {
        bestDist = d;
        best = s;
        if (d === 0) return s;
      }
    }
    return best;
  }

  beginRelease(v, relSec, quietSteal) {
    if (v.releasing) return;
    if (!quietSteal) this.triggerKeyOff(v);
    v.releasing = true;
    const tau = Math.max(0.012, relSec * 0.28);
    v.relMult = Math.exp(-1 / (tau * sampleRate));
  }

  allocateVoice(midi, voiceKey) {
    if (voiceKey) {
      for (let i = 0; i < MAX_VOICES; i++) {
        const v = this.voices[i];
        if (v.active && v.id === voiceKey) {
          this.beginRelease(v, 0.035, true);
          v.id = '';
        }
      }
    }

    let sameCount = 0;
    let oldestSame = null;
    for (let i = 0; i < MAX_VOICES; i++) {
      const v = this.voices[i];
      if (v.active && v.midi === midi && !v.releasing) {
        sameCount++;
        if (!oldestSame || v.bornSeq < oldestSame.bornSeq) oldestSame = v;
      }
    }
    if (sameCount >= MAX_PER_PITCH && oldestSame) {
      this.beginRelease(oldestSame, 0.032, true);
    }

    for (let i = 0; i < MAX_VOICES; i++) {
      if (!this.voices[i].active) return this.voices[i];
    }

    let victim = null;
    for (let i = 0; i < MAX_VOICES; i++) {
      const v = this.voices[i];
      if (v.releasing && (!victim || v.env < victim.env)) victim = v;
    }
    if (victim) return victim;

    victim = this.voices[0];
    for (let i = 1; i < MAX_VOICES; i++) {
      if (this.voices[i].bornSeq < victim.bornSeq) victim = this.voices[i];
    }
    return victim;
  }

  triggerVoice(midi, velocity, durationSec, voiceKey, delaySamples, voicingRole) {
    const cfg = TIMBRE_CFG[this.timbreId] || TIMBRE_CFG['concert-grand'];
    const vel = clamp(velocity, 0.08, 1.0);
    const v = this.allocateVoice(midi, voiceKey);
    const sample = this.findClosestSample(cfg.bank, midi);

    v.active = true;
    v.id = voiceKey || '';
    v.midi = midi;
    v.delaySamples = Math.max(0, delaySamples | 0);
    v.ageSamples = 0;
    v.releasing = false;
    v.sustained = false;
    v.bornSeq = ++this.voiceBirthSeq;
    v.env = 0;

    const regBal = registerBalance(midi);
    v.peakGain = cfg.gainScale * Math.pow(vel, cfg.velGamma) * regBal;

    // Velocity-dependent wool-hammer attack (pp = gentler plush attack; ff = crisp immediate strike!)
    const velAttackMult = vel < 0.45 ? 1.45 - vel : vel > 0.75 ? 0.76 : 1.0;
    v.attackSamples = Math.max(6, Math.floor(cfg.attackSec * velAttackMult * sampleRate));

    // Anti-machine-gun micro-variation (±0.3 cents pitch & ±2.5% filter cutoff jitter)
    const rPitch = (this.nextRand() - 0.5) * 0.00034;
    const rFilt = 1 + (this.nextRand() - 0.5) * 0.05;

    // Velocity-tracked 2-stage wool-hammer lowpass + melody/accompaniment voicing tint
    const roleFilterMult = voicingRole === 0 ? 1.12 : voicingRole === 2 ? 0.86 : 0.94;
    const velCurve = Math.pow(vel, 1.18);
    const pitchLift = clamp(midiToFreq(midi) / 340, 0.85, 1.48);
    const fAttack = clamp(
      (cfg.fMin + (cfg.fMax - cfg.fMin) * velCurve) * pitchLift * roleFilterMult * rFilt,
      cfg.fMin * 0.75,
      20000
    );
    const fSustain = Math.max(460, fAttack * cfg.darken);
    const aStart = 1 - Math.exp((-TWO_PI * Math.min(fAttack, sampleRate * 0.44)) / sampleRate);
    const aEnd = 1 - Math.exp((-TWO_PI * Math.min(fSustain, sampleRate * 0.44)) / sampleRate);
    v.alphaCur = aStart;
    v.alphaTarget = aEnd;
    v.alphaDecay = Math.exp(-1 / (1.45 * sampleRate));
    v.lpL1 = 0; v.lpL2 = 0; v.lpR1 = 0; v.lpR2 = 0;

    // Multi-velocity simulated forte harmonic bloom (brighter upper harmonics on strong strikes!)
    const biteDrive = vel > 0.5 ? (vel - 0.5) * 2.0 : 0;
    v.biteCur = cfg.hammerBite * biteDrive * biteDrive * (voicingRole === 0 ? 1.15 : 0.82);
    v.biteDecay = Math.exp(-1 / (0.18 * sampleRate));

    v.basePan = clamp(((midi - 60) / 42) * cfg.stereoW, -cfg.stereoW, cfg.stereoW);
    v.tremPhase = 0;
    v.tremInc = cfg.tremHz > 0 ? (TWO_PI * cfg.tremHz) / sampleRate : 0;
    v.tremDepth = cfg.tremDepth || 0;

    const isUndamped = cfg.undampedHigh && midi >= 90;
    const relSec = cfg.releaseSec * (midi < 48 ? 1.28 : 1.0);
    v.relMult = Math.exp(-1 / (Math.max(0.015, relSec * 0.28) * sampleRate));

    if (sample) {
      v.isSample = true;
      v.chL = sample.chL;
      v.chR = sample.chR;
      v.len = sample.len;
      v.pos = sample.onsetSample;
      v.rate = Math.pow(2, (midi - sample.midi) / 12) * sample.sampleRateRatio * (1 + rPitch);
      const playableSamples = Math.max(800, Math.floor((sample.len - sample.onsetSample) / v.rate));
      if (durationSec !== undefined && durationSec > 0 && !isUndamped) {
        v.holdSamples = Math.min(
          playableSamples - 1200,
          Math.max(Math.floor(0.055 * sampleRate), Math.floor(durationSec * sampleRate))
        );
      } else {
        v.holdSamples = -1;
      }
    } else {
      v.isSample = false;
      v.chL = null;
      v.chR = null;
      v.len = 0;
      v.phase = 0;
      v.phaseInc = (TWO_PI * midiToFreq(midi)) / sampleRate;
      v.peakGain *= 0.26;
      v.holdSamples = Math.floor((durationSec ?? 2.2) * sampleRate);
    }
  }

  emitSeqMetronomeInRange(startB, limitB, baseOffsetSamples, beatsPerSample, blockLen) {
    if (!this.metroEnabled) return;
    const sub = this.metroSubdivision;
    const totalStepsPerBar = Math.max(1, Math.round(this.metroBeatsPerBar * sub));

    while (this.nextSeqMetroGrid / sub <= limitB) {
      const gridBeat = this.nextSeqMetroGrid / sub;
      const relSamples = gridBeat <= startB ? 0 : Math.floor((gridBeat - startB) / beatsPerSample);
      const offsetSamples = clamp(baseOffsetSamples + relSamples, 0, blockLen - 1);
      const posInBar = ((this.nextSeqMetroGrid % totalStepsPerBar) + totalStepsPerBar) % totalStepsPerBar;
      const accent = posInBar === 0 ? 'downbeat' : posInBar % sub === 0 ? 'beat' : 'subdivision';
      this.pushClick(accent, this.metroVolume, offsetSamples);
      this.port.postMessage({
        type: 'metroStep',
        step: posInBar,
        absStep: this.nextSeqMetroGrid,
        beat: gridBeat,
      });
      this.nextSeqMetroGrid++;
    }
  }

  process(_inputs, outputs) {
    const out = outputs[0];
    if (!out || out.length === 0) return true;
    const outL = out[0];
    const outR = out.length > 1 ? out[1] : outL;
    const blockLen = outL.length;

    outL.fill(0);
    if (outR !== outL) outR.fill(0);

    // 1. Sample-Accurate Sequencer Step + Tempo Curve + Pedal Events + Beat-Locked Metronome!
    if (this.seqPlaying && this.seqCount > 0) {
      const tempoFactor = this.evalTempoFactor(this.seqBeat);
      const liveBpm = Math.max(15, this.seqBpm * tempoFactor);
      this.seqLiveBpm = liveBpm;
      const beatsPerSample = liveBpm / (60 * sampleRate);
      const blockBeats = beatsPerSample * blockLen;
      const secPerBeat = 60 / liveBpm;
      let startB = this.seqBeat;
      let endB = startB + blockBeats;

      const boundary = this.seqLoopEnabled ? this.seqLoopEnd : this.seqTotalBeats;
      const limitB = Math.min(endB, boundary - 0.00001);

      // Update sequenced CC64 damper pedal state for sympathetic open-string resonance & UI pedal lamp
      while (this.seqPedalCursor < this.seqPedalCount && this.seqPedalBeats[this.seqPedalCursor] <= limitB) {
        this.setSeqPedalState(this.seqPedalStates[this.seqPedalCursor] === 1);
        this.seqPedalCursor++;
      }

      // Unified Metronome clicks locked 1:1 to sequence beat clock!
      this.emitSeqMetronomeInRange(startB, limitB, 0, beatsPerSample, blockLen);

      // Trigger all notes falling inside [startB, min(endB, boundary)) with exact sub-block sample offset!
      while (this.seqCursor < this.seqCount && this.seqStartBeats[this.seqCursor] <= limitB) {
        const nb = this.seqStartBeats[this.seqCursor];
        if (nb >= (this.seqLoopEnabled ? this.seqLoopStart - 0.005 : -0.005)) {
          const hand = this.seqHands[this.seqCursor];
          if (this.seqVels[this.seqCursor] > 0 && this.shouldAutoPlayHand(hand)) {
            const offsetSamples =
              nb <= startB ? 0 : Math.min(blockLen - 1, Math.floor((nb - startB) / beatsPerSample));
            const durSec = Math.max(0.06, this.seqAcousticBeats[this.seqCursor] * secPerBeat);
            this.triggerVoice(
              this.seqMidis[this.seqCursor],
              this.seqVels[this.seqCursor],
              durSec,
              'seq-' + this.seqCursor,
              offsetSamples,
              this.seqRoles[this.seqCursor]
            );
          }
        }
        this.seqCursor++;
      }

      if (endB >= boundary) {
        if (this.seqLoopEnabled) {
          const overflowBeats = endB - boundary;
          const boundaryOffset = Math.min(
            blockLen - 1,
            Math.max(0, Math.floor((boundary - startB) / beatsPerSample))
          );
          this.seqBeat = this.seqLoopStart + overflowBeats;
          this.seqCursor = this.lowerBound(this.seqLoopStart - 0.002);
          this.syncPedalStateAtBeat(this.seqBeat);
          this.nextSeqMetroGrid = Math.ceil((this.seqLoopStart - 0.0005) * this.metroSubdivision);

          this.emitSeqMetronomeInRange(this.seqLoopStart, this.seqBeat, boundaryOffset, beatsPerSample, blockLen);

          while (this.seqCursor < this.seqCount && this.seqStartBeats[this.seqCursor] <= this.seqBeat) {
            const nb = this.seqStartBeats[this.seqCursor];
            const hand = this.seqHands[this.seqCursor];
            if (this.seqVels[this.seqCursor] > 0 && this.shouldAutoPlayHand(hand)) {
              const offsetSamples = Math.min(
                blockLen - 1,
                boundaryOffset + Math.max(0, Math.floor((nb - this.seqLoopStart) / beatsPerSample))
              );
              const durSec = Math.max(0.06, this.seqAcousticBeats[this.seqCursor] * secPerBeat);
              this.triggerVoice(
                this.seqMidis[this.seqCursor],
                this.seqVels[this.seqCursor],
                durSec,
                'seq-' + this.seqCursor,
                offsetSamples,
                this.seqRoles[this.seqCursor]
              );
            }
            this.seqCursor++;
          }

          this.port.postMessage({
            type: 'loopWrapped',
            beat: this.seqBeat,
            audioTime: currentTime + blockLen / sampleRate,
            bpm: this.seqLiveBpm,
            tempoPyramid: this.seqTempoPyramid,
          });
        } else {
          this.seqBeat = this.seqTotalBeats;
          this.seqPlaying = false;
          this.setSeqPedalState(false);
          this.port.postMessage({
            type: 'seqEnded',
            beat: this.seqTotalBeats,
            audioTime: currentTime + blockLen / sampleRate,
          });
        }
      } else {
        this.seqBeat = endB;
      }

      this.clockEmitCounter++;
      if (this.clockEmitCounter >= 5) {
        this.clockEmitCounter = 0;
        this.port.postMessage({
          type: 'clock',
          beat: this.seqBeat,
          audioTime: currentTime + blockLen / sampleRate,
          bpm: this.seqLiveBpm,
          playing: this.seqPlaying,
        });
      }
    } else if (this.metroEnabled) {
      // Standalone sample-accurate metronome when score is paused or in Wait Mode
      const stepSamples = Math.max(
        Math.floor(0.06 * sampleRate),
        Math.round((60 / this.metroBpm / this.metroSubdivision) * sampleRate)
      );
      const totalStepsPerBar = Math.max(1, Math.round(this.metroBeatsPerBar * this.metroSubdivision));
      let rem = this.freeMetroCountdown;
      let cursor = 0;
      while (rem < blockLen - cursor) {
        const fireAt = cursor + rem;
        const posInBar = this.freeMetroStep % totalStepsPerBar;
        const accent =
          posInBar === 0
            ? 'downbeat'
            : posInBar % this.metroSubdivision === 0
              ? 'beat'
              : 'subdivision';
        this.pushClick(accent, this.metroVolume, fireAt);
        this.port.postMessage({
          type: 'metroStep',
          step: posInBar,
          absStep: this.freeMetroStep,
          beat: -1,
        });
        this.freeMetroStep++;
        cursor = fireAt;
        rem = stepSamples;
      }
      this.freeMetroCountdown = rem - (blockLen - cursor);
    }

    // 2. Render all active piano voices directly into stereo output
    for (let vi = 0; vi < MAX_VOICES; vi++) {
      const v = this.voices[vi];
      if (!v.active) continue;

      let startIdx = 0;
      if (v.delaySamples > 0) {
        if (v.delaySamples >= blockLen) {
          v.delaySamples -= blockLen;
          continue;
        }
        startIdx = v.delaySamples;
        v.delaySamples = 0;
      }

      const isSample = v.isSample;
      const chL = v.chL;
      const chR = v.chR;
      const maxPos = v.len - 2;
      const rate = v.rate;
      const attackSamples = v.attackSamples;
      const peakGain = v.peakGain;
      const holdSamples = v.holdSamples;
      const alphaTarget = v.alphaTarget;
      const alphaDecay = v.alphaDecay;
      const biteDecay = v.biteDecay;
      const basePan = v.basePan;
      const tremInc = v.tremInc;
      const tremDepth = v.tremDepth;

      let pos = v.pos;
      let phase = v.phase;
      let age = v.ageSamples;
      let env = v.env;
      let releasing = v.releasing;
      let relMult = v.relMult;
      let alphaCur = v.alphaCur;
      let biteCur = v.biteCur;
      let lpL1 = v.lpL1;
      let lpL2 = v.lpL2;
      let lpR1 = v.lpR1;
      let lpR2 = v.lpR2;
      let tremPhase = v.tremPhase;

      let pan = basePan;
      if (tremInc > 0) {
        pan = clamp(basePan + Math.sin(tremPhase) * tremDepth, -0.75, 0.75);
        tremPhase += tremInc * (blockLen - startIdx);
        if (tremPhase > TWO_PI) tremPhase -= TWO_PI;
      }
      const panAngle = (pan + 1) * 0.7853981634;
      const gainL = Math.cos(panAngle) * 1.41421356;
      const gainR = Math.sin(panAngle) * 1.41421356;

      for (let i = startIdx; i < blockLen; i++) {
        let sL = 0;
        let sR = 0;

        if (isSample) {
          if (pos >= maxPos) {
            v.active = false;
            break;
          }
          const idx = pos | 0;
          const frac = pos - idx;
          sL = chL[idx] + (chL[idx + 1] - chL[idx]) * frac;
          sR = chR[idx] + (chR[idx + 1] - chR[idx]) * frac;
          const rem = maxPos - pos;
          if (rem < 2000) {
            const fade = rem / 2000;
            sL *= fade;
            sR *= fade;
          }
          pos += rate;
        } else {
          const s =
            Math.sin(phase) * 0.72 +
            Math.sin(phase * 2) * 0.24 +
            Math.sin(phase * 3) * 0.08;
          sL = s;
          sR = s;
          phase += v.phaseInc;
          if (phase > TWO_PI) phase -= TWO_PI;
        }

        if (!releasing) {
          if (age < attackSamples) {
            env = peakGain * ((age + 1) / attackSamples);
          } else {
            env = peakGain;
          }
          if (holdSamples > 0 && age >= holdSamples) {
            this.triggerKeyOff(v);
            releasing = true;
          }
        } else {
          env *= relMult;
          if (env < 0.00008) {
            v.active = false;
            break;
          }
        }

        // Velocity-tracked 2-stage wool-hammer lowpass filter + natural sustain darkening
        alphaCur = alphaTarget + (alphaCur - alphaTarget) * alphaDecay;
        lpL1 += alphaCur * (sL - lpL1);
        lpL2 += alphaCur * (lpL1 - lpL2);
        lpR1 += alphaCur * (sR - lpR1);
        lpR2 += alphaCur * (lpR1 - lpR2);

        let outSampleL = lpL2;
        let outSampleR = lpR2;

        // Forte upper-harmonic hammer presence bloom (zero DC offset!)
        if (biteCur > 0.001) {
          const hiL = sL - lpL1;
          const hiR = sR - lpR1;
          outSampleL += biteCur * (hiL * 0.55 + lpL2 * Math.abs(lpL2) * 0.45);
          outSampleR += biteCur * (hiR * 0.55 + lpR2 * Math.abs(lpR2) * 0.45);
          biteCur *= biteDecay;
        }

        outL[i] += outSampleL * env * gainL;
        if (outR !== outL) {
          outR[i] += outSampleR * env * gainR;
        }
        age++;
      }

      v.pos = pos;
      v.phase = phase;
      v.ageSamples = age;
      v.env = env;
      v.releasing = releasing;
      v.alphaCur = alphaCur;
      v.biteCur = biteCur;
      v.lpL1 = lpL1;
      v.lpL2 = lpL2;
      v.lpR1 = lpR1;
      v.lpR2 = lpR2;
      v.tremPhase = tremPhase;
    }

    // 3. Sympathetic Open-String Pedal Resonance Bank (sample-rate invariant, strictly bounded -16 dB acoustic halo!)
    const cfgNow = TIMBRE_CFG[this.timbreId] || TIMBRE_CFG['concert-grand'];
    const sympGain = cfgNow.sympGain || 0;
    if (sympGain > 0) {
      const pedalOpen = this.sustainActive || this.seqPedalDown;
      const rPole = pedalOpen ? this.sympROpen : this.sympRDamp;
      // Normalized by (1 - rOpen): exact resonant peak gain = 0.16 * (sympGain / 0.11) (~ -16 dB subtle halo!)
      const feedGain = pedalOpen ? this.sympOneMinusR * 0.16 * (sympGain / 0.11) : 0;
      const resList = this.sympRes;
      let sLpL = this.sympLpL;
      let sLpR = this.sympLpR;

      for (let i = 0; i < blockLen; i++) {
        const monoIn = (outL[i] + outR[i]) * 0.5 * feedGain;
        let sumL = 0;
        let sumR = 0;
        for (let k = 0; k < 12; k++) {
          const rs = resList[k];
          const nextRe = rPole * (rs.re * rs.cosW - rs.im * rs.sinW) + monoIn;
          const nextIm = rPole * (rs.re * rs.sinW + rs.im * rs.cosW);
          rs.re = nextRe;
          rs.im = nextIm;
          sumL += nextRe * rs.gainL;
          sumR += nextRe * rs.gainR;
        }
        // Soft soundboard warmth filter on sympathetic halo
        sLpL += 0.28 * (sumL - sLpL);
        sLpR += 0.28 * (sumR - sLpR);
        outL[i] += sLpL * 0.85;
        if (outR !== outL) outR[i] += sLpR * 0.85;
      }
      this.sympLpL = sLpL;
      this.sympLpR = sLpR;
    }

    // 4. Subtle Felt Damper Key-Off Release Transients
    for (let ki = 0; ki < MAX_KEYOFFS; ki++) {
      const k = this.keyOffs[ki];
      if (!k.active) continue;
      for (let i = 0; i < blockLen; i++) {
        if (k.age >= k.total) {
          k.active = false;
          break;
        }
        const t = k.age / k.total;
        const env = (k.age < 18 ? k.age / 18 : 1) * (1 - t) * (1 - t) * k.amp;
        const white = this.nextRand() * 2 - 1;
        k.lp += k.alphaLp * (white - k.lp);
        k.hp += 0.015 * (k.lp - k.hp);
        const val = (k.lp - k.hp) * env;
        outL[i] += val * k.panL;
        if (outR !== outL) outR[i] += val * k.panR;
        k.age++;
      }
    }

    // 5. Render Wittner wooden metronome ticks cleanly
    for (let ci = this.clicks.length - 1; ci >= 0; ci--) {
      const c = this.clicks[ci];
      let sIdx = 0;
      if (c.delay > 0) {
        if (c.delay >= blockLen) {
          c.delay -= blockLen;
          continue;
        }
        sIdx = c.delay;
        c.delay = 0;
      }
      for (let i = sIdx; i < blockLen; i++) {
        if (c.age >= c.total) {
          this.clicks.splice(ci, 1);
          break;
        }
        const t = c.age / c.total;
        const freq = c.freqStart * Math.pow(c.freqEnd / c.freqStart, t);
        c.phase += (TWO_PI * freq) / sampleRate;
        if (c.phase > TWO_PI) c.phase -= TWO_PI;
        const env = (c.age < 40 ? c.age / 40 : 1) * Math.pow(1 - t, 2.4) * c.amp;
        const raw = c.isTri
          ? (2 / Math.PI) * Math.asin(Math.sin(c.phase))
          : Math.sin(c.phase);
        const val = raw * env;
        outL[i] += val;
        if (outR !== outL) outR[i] += val;
        c.age++;
      }
    }

    return true;
  }
}

registerProcessor('cadenza-piano-worklet', CadenzaPianoWorklet);
`;
