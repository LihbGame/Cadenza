/**
 * Self-contained AudioWorkletProcessor source string loaded via Blob URL.
 * Works identically in Vite dev, web builds, and Electron packaged file:// app.asar!
 *
 * Runs entirely on the OS high-priority real-time AudioRenderThread:
 * - Zero AudioNode allocations during playback
 * - Stereo real-sample PCM playback (Yamaha C5 Grand, Vintage Rhodes, Concert Celesta)
 * - Velocity-tracked 2-stage wool-hammer lowpass filter + natural sustain darkening
 * - Pianist stereo panning + Vintage Rhodes Suitcase 73 stereo autopan LFO
 * - Authentic damper release curves + undamped top treble (>= F#6) + per-pitch voice stealing
 * - Sample-accurate built-in score sequencer + A-B loop wraparound + woodblock metronome
 */
export const PIANO_WORKLET_SOURCE = /* js */ `
const MAX_VOICES = 48;
const MAX_PER_PITCH = 2;
const TWO_PI = Math.PI * 2;

const TIMBRE_CFG = {
  'concert-grand': {
    bank: 'piano', gainScale: 0.92, velGamma: 1.52, attackSec: 0.0018, releaseSec: 0.27,
    undampedHigh: true, fMin: 1450, fMax: 18500, darken: 0.72, stereoW: 0.24, tremHz: 0, tremDepth: 0
  },
  'bright-grand': {
    bank: 'piano', gainScale: 0.90, velGamma: 1.42, attackSec: 0.0012, releaseSec: 0.23,
    undampedHigh: true, fMin: 2600, fMax: 20000, darken: 0.82, stereoW: 0.28, tremHz: 0, tremDepth: 0
  },
  'felt-upright': {
    bank: 'piano', gainScale: 1.04, velGamma: 1.48, attackSec: 0.015, releaseSec: 0.35,
    undampedHigh: false, fMin: 680, fMax: 2450, darken: 0.65, stereoW: 0.16, tremHz: 0, tremDepth: 0
  },
  'warm-salon': {
    bank: 'piano', gainScale: 0.96, velGamma: 1.56, attackSec: 0.0045, releaseSec: 0.32,
    undampedHigh: true, fMin: 1150, fMax: 8600, darken: 0.68, stereoW: 0.20, tremHz: 0, tremDepth: 0
  },
  'electric-rhodes': {
    bank: 'rhodes', gainScale: 0.86, velGamma: 1.40, attackSec: 0.002, releaseSec: 0.28,
    undampedHigh: false, fMin: 1400, fMax: 14500, darken: 0.78, stereoW: 0.30, tremHz: 4.2, tremDepth: 0.24
  },
  'music-box': {
    bank: 'celesta', gainScale: 0.88, velGamma: 1.35, attackSec: 0.0012, releaseSec: 0.45,
    undampedHigh: true, fMin: 3200, fMax: 20000, darken: 0.88, stereoW: 0.32, tremHz: 0, tremDepth: 0
  }
};

function midiToFreq(m) {
  return 440 * Math.pow(2, (m - 69) / 12);
}

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

class CadenzaPianoWorklet extends AudioWorkletProcessor {
  constructor() {
    super();
    this.banks = { piano: [], rhodes: [], celesta: [] };
    this.timbreId = 'concert-grand';
    this.sustainActive = false;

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
        // Velocity-tracked 2-stage wool-hammer lowpass filter
        lpL1: 0, lpL2: 0,
        lpR1: 0, lpR2: 0,
        alphaCur: 0.9,
        alphaTarget: 0.7,
        alphaDecay: 0.9999,
        // Stereo pan & optional Rhodes autopan LFO
        basePan: 0,
        tremPhase: 0,
        tremInc: 0,
        tremDepth: 0,
        bornSeq: 0,
      });
    }
    this.voiceBirthSeq = 0;

    // Lightweight woodblock metronome transient pool (up to 4 overlapping clicks)
    this.clicks = [];

    // Sample-accurate built-in Score Sequencer (runs completely inside AudioRenderThread!)
    this.seqPlaying = false;
    this.seqBeat = 0;
    this.seqBpm = 100;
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
    this.seqCount = 0;
    this.seqCursor = 0;
    this.clockEmitCounter = 0;

    this.port.onmessage = (e) => this.handleMessage(e.data);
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
              this.beginRelease(v, cfg.releaseSec * (v.midi < 48 ? 1.28 : 1.0));
            }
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
          delaySamples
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
              // Real acoustic piano top treble has no dampers: let it ring naturally!
              v.id = '';
            } else {
              this.beginRelease(v, cfg.releaseSec * (v.midi < 48 ? 1.28 : 1.0));
              v.id = '';
            }
          }
        }
        break;
      }

      case 'stopAll': {
        for (let i = 0; i < MAX_VOICES; i++) {
          const v = this.voices[i];
          if (v.active) {
            if (v.delaySamples > 0) {
              v.active = false;
            } else {
              this.beginRelease(v, 0.045);
            }
            v.id = '';
            v.sustained = false;
          }
        }
        break;
      }

      case 'metronomeClick': {
        const delaySec = msg.audioTime ? Math.max(0, msg.audioTime - currentTime) : 0;
        const freq = msg.accent === 'downbeat' ? 1480 : msg.accent === 'beat' ? 1040 : 760;
        const amp = (msg.accent === 'downbeat' ? 0.36 : msg.accent === 'beat' ? 0.24 : 0.14) * (msg.volume ?? 0.55);
        this.clicks.push({
          delay: Math.floor(delaySec * sampleRate),
          age: 0,
          total: Math.floor(0.045 * sampleRate),
          phase: 0,
          freqStart: freq,
          freqEnd: freq * 0.52,
          amp,
          isTri: msg.accent === 'downbeat',
        });
        if (this.clicks.length > 6) this.clicks.shift();
        break;
      }

      case 'loadSequence': {
        this.seqStartBeats = msg.startBeats;
        this.seqMidis = msg.midis;
        this.seqVels = msg.vels;
        this.seqAcousticBeats = msg.acousticBeats;
        this.seqHands = msg.hands;
        this.seqCount = msg.startBeats ? msg.startBeats.length : 0;
        this.seqTotalBeats = msg.totalBeats || 16;
        this.seqCursor = this.lowerBound(this.seqBeat - 0.002);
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
        this.seqPlaying = true;
        this.clockEmitCounter = 0;
        this.port.postMessage({ type: 'clock', beat: this.seqBeat, audioTime: currentTime, bpm: this.seqBpm, playing: true });
        break;
      }

      case 'stopSequence': {
        this.seqPlaying = false;
        if (msg.stopVoices !== false) {
          for (let i = 0; i < MAX_VOICES; i++) {
            const v = this.voices[i];
            if (v.active && v.id.startsWith('seq-')) {
              if (v.delaySamples > 0) v.active = false;
              else this.beginRelease(v, 0.05);
              v.id = '';
            }
          }
        }
        this.port.postMessage({ type: 'clock', beat: this.seqBeat, audioTime: currentTime, bpm: this.seqBpm, playing: false });
        break;
      }

      case 'updateSequenceParams': {
        if (msg.effBpm !== undefined) this.seqBpm = Math.max(15, msg.effBpm);
        if (msg.handMode !== undefined) this.seqHandMode = msg.handMode;
        if (msg.loopEnabled !== undefined) this.seqLoopEnabled = Boolean(msg.loopEnabled);
        if (msg.loopStart !== undefined) this.seqLoopStart = msg.loopStart;
        if (msg.loopEnd !== undefined) this.seqLoopEnd = msg.loopEnd;
        if (msg.tempoPyramid !== undefined) this.seqTempoPyramid = Boolean(msg.tempoPyramid);
        if (msg.seekBeat !== undefined) {
          this.seqBeat = Math.max(0, msg.seekBeat);
          this.seqCursor = this.lowerBound(this.seqBeat - 0.002);
          this.port.postMessage({ type: 'clock', beat: this.seqBeat, audioTime: currentTime, bpm: this.seqBpm, playing: this.seqPlaying });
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
    if (m === 0) return true; // both
    if (m === 1) return hand === 0; // right
    if (m === 2) return hand === 1; // left
    if (m === 3) return hand === 1; // accompany-lh (auto plays LH)
    if (m === 4) return hand === 0; // accompany-rh (auto plays RH)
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

  beginRelease(v, relSec) {
    if (v.releasing) return;
    v.releasing = true;
    const tau = Math.max(0.012, relSec * 0.28);
    v.relMult = Math.exp(-1 / (tau * sampleRate));
  }

  allocateVoice(midi, voiceKey) {
    // 1. Re-trigger exact same voiceKey -> smooth short fade
    if (voiceKey) {
      for (let i = 0; i < MAX_VOICES; i++) {
        const v = this.voices[i];
        if (v.active && v.id === voiceKey) {
          this.beginRelease(v, 0.035);
          v.id = '';
        }
      }
    }

    // 2. Real acoustic piano damper rule: max 2 simultaneous voices per exact pitch!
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
      this.beginRelease(oldestSame, 0.032);
    }

    // 3. Grab first inactive slot
    for (let i = 0; i < MAX_VOICES; i++) {
      if (!this.voices[i].active) return this.voices[i];
    }

    // 4. Steal quietest releasing voice first, else oldest voice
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

  triggerVoice(midi, velocity, durationSec, voiceKey, delaySamples) {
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

    const regBal = midi < 42 ? 0.88 : midi > 82 ? 1.08 : 1.0;
    v.peakGain = cfg.gainScale * Math.pow(vel, cfg.velGamma) * regBal;
    v.attackSamples = Math.max(8, Math.floor(cfg.attackSec * sampleRate));

    // Velocity-tracked 2-stage lowpass cutoff (soft pp = warm felt; ff = sparkling harmonics)
    const velCurve = Math.pow(vel, 1.15);
    const pitchLift = clamp(midiToFreq(midi) / 340, 0.85, 1.45);
    const fAttack = clamp((cfg.fMin + (cfg.fMax - cfg.fMin) * velCurve) * pitchLift, cfg.fMin * 0.85, 20000);
    const fSustain = Math.max(480, fAttack * cfg.darken);
    const aStart = 1 - Math.exp(-TWO_PI * Math.min(fAttack, sampleRate * 0.44) / sampleRate);
    const aEnd = 1 - Math.exp(-TWO_PI * Math.min(fSustain, sampleRate * 0.44) / sampleRate);
    v.alphaCur = aStart;
    v.alphaTarget = aEnd;
    v.alphaDecay = Math.exp(-1 / (1.5 * sampleRate));
    v.lpL1 = 0; v.lpL2 = 0; v.lpR1 = 0; v.lpR2 = 0;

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
      v.rate = Math.pow(2, (midi - sample.midi) / 12) * sample.sampleRateRatio;
      const playableSamples = Math.max(800, Math.floor((sample.len - sample.onsetSample) / v.rate));
      if (durationSec !== undefined && durationSec > 0 && !isUndamped) {
        v.holdSamples = Math.min(playableSamples - 1200, Math.max(Math.floor(0.065 * sampleRate), Math.floor(durationSec * sampleRate)));
      } else {
        v.holdSamples = -1; // Ring naturally until key release or natural sample end!
      }
    } else {
      // Warm harmonic fallback only if samples haven't finished decoding yet (first ~40ms on cold boot)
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

  process(_inputs, outputs) {
    const out = outputs[0];
    if (!out || out.length === 0) return true;
    const outL = out[0];
    const outR = out.length > 1 ? out[1] : outL;
    const blockLen = outL.length;

    // Zero output buffers
    outL.fill(0);
    if (outR !== outL) outR.fill(0);

    // 1. Sample-Accurate Sequencer Step (runs right here on the AudioRenderThread!)
    if (this.seqPlaying && this.seqCount > 0) {
      const beatsPerSample = this.seqBpm / (60 * sampleRate);
      const blockBeats = beatsPerSample * blockLen;
      let startB = this.seqBeat;
      let endB = startB + blockBeats;

      const boundary = this.seqLoopEnabled ? this.seqLoopEnd : this.seqTotalBeats;
      const secPerBeat = 60 / this.seqBpm;

      // Trigger all notes falling inside [startB, min(endB, boundary)) with exact sub-block sample offset!
      const limitB = Math.min(endB, boundary - 0.00001);
      while (this.seqCursor < this.seqCount && this.seqStartBeats[this.seqCursor] <= limitB) {
        const nb = this.seqStartBeats[this.seqCursor];
        if (nb >= (this.seqLoopEnabled ? this.seqLoopStart - 0.005 : -0.005)) {
          const hand = this.seqHands[this.seqCursor];
          if (this.shouldAutoPlayHand(hand)) {
            const offsetSamples = nb <= startB ? 0 : Math.min(blockLen - 1, Math.floor((nb - startB) / beatsPerSample));
            const durSec = Math.max(0.08, this.seqAcousticBeats[this.seqCursor] * secPerBeat * 0.96);
            this.triggerVoice(
              this.seqMidis[this.seqCursor],
              this.seqVels[this.seqCursor],
              durSec,
              'seq-' + this.seqCursor,
              offsetSamples
            );
          }
        }
        this.seqCursor++;
      }

      if (endB >= boundary) {
        if (this.seqLoopEnabled) {
          const overflowBeats = endB - boundary;
          const boundaryOffset = Math.min(blockLen - 1, Math.max(0, Math.floor((boundary - startB) / beatsPerSample)));
          this.seqBeat = this.seqLoopStart + overflowBeats;
          this.seqCursor = this.lowerBound(this.seqLoopStart - 0.002);

          // Trigger any beat-0 notes of the wrapped loop inside the remainder of this 128-sample block!
          while (this.seqCursor < this.seqCount && this.seqStartBeats[this.seqCursor] <= this.seqBeat) {
            const nb = this.seqStartBeats[this.seqCursor];
            const hand = this.seqHands[this.seqCursor];
            if (this.shouldAutoPlayHand(hand)) {
              const offsetSamples = Math.min(
                blockLen - 1,
                boundaryOffset + Math.max(0, Math.floor((nb - this.seqLoopStart) / beatsPerSample))
              );
              const durSec = Math.max(0.08, this.seqAcousticBeats[this.seqCursor] * secPerBeat * 0.96);
              this.triggerVoice(
                this.seqMidis[this.seqCursor],
                this.seqVels[this.seqCursor],
                durSec,
                'seq-' + this.seqCursor,
                offsetSamples
              );
            }
            this.seqCursor++;
          }

          this.port.postMessage({
            type: 'loopWrapped',
            beat: this.seqBeat,
            audioTime: currentTime + blockLen / sampleRate,
            bpm: this.seqBpm,
            tempoPyramid: this.seqTempoPyramid,
          });
        } else {
          this.seqBeat = this.seqTotalBeats;
          this.seqPlaying = false;
          this.port.postMessage({
            type: 'seqEnded',
            beat: this.seqTotalBeats,
            audioTime: currentTime + blockLen / sampleRate,
          });
        }
      } else {
        this.seqBeat = endB;
      }

      // Emit tiny high-precision clock sync (~60-80Hz) so visual playhead/waterfall lock 1:1 to audio thread!
      this.clockEmitCounter++;
      if (this.clockEmitCounter >= 5) {
        this.clockEmitCounter = 0;
        this.port.postMessage({
          type: 'clock',
          beat: this.seqBeat,
          audioTime: currentTime + blockLen / sampleRate,
          bpm: this.seqBpm,
          playing: this.seqPlaying,
        });
      }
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
      let lpL1 = v.lpL1;
      let lpL2 = v.lpL2;
      let lpR1 = v.lpR1;
      let lpR2 = v.lpR2;
      let tremPhase = v.tremPhase;

      // Update per-block stereo pan (plus gentle Rhodes autopan LFO!)
      let pan = basePan;
      if (tremInc > 0) {
        pan = clamp(basePan + Math.sin(tremPhase) * tremDepth, -0.75, 0.75);
        tremPhase += tremInc * (blockLen - startIdx);
        if (tremPhase > TWO_PI) tremPhase -= TWO_PI;
      }
      const panAngle = (pan + 1) * 0.7853981634; // (pan+1) * pi/4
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
          // Smooth 40ms tail fade near end of sample buffer so undamped notes never click
          const rem = maxPos - pos;
          if (rem < 2000) {
            const fade = rem / 2000;
            sL *= fade;
            sR *= fade;
          }
          pos += rate;
        } else {
          // Warm harmonic fallback wave
          const s =
            Math.sin(phase) * 0.72 +
            Math.sin(phase * 2) * 0.24 +
            Math.sin(phase * 3) * 0.08;
          sL = s;
          sR = s;
          phase += v.phaseInc;
          if (phase > TWO_PI) phase -= TWO_PI;
        }

        // Envelope progression
        if (!releasing) {
          if (age < attackSamples) {
            env = peakGain * ((age + 1) / attackSamples);
          } else {
            env = peakGain;
          }
          if (holdSamples > 0 && age >= holdSamples) {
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

        outL[i] += lpL2 * env * gainL;
        if (outR !== outL) {
          outR[i] += lpR2 * env * gainR;
        }
        age++;
      }

      v.pos = pos;
      v.phase = phase;
      v.ageSamples = age;
      v.env = env;
      v.releasing = releasing;
      v.alphaCur = alphaCur;
      v.lpL1 = lpL1;
      v.lpL2 = lpL2;
      v.lpR1 = lpR1;
      v.lpR2 = lpR2;
      v.tremPhase = tremPhase;
    }

    // 3. Render Wittner wooden metronome ticks cleanly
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
