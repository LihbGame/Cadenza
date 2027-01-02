import { HandMode, PerformanceMode, Score, ScoreNote } from '../types/music';
import { getBeatsPerMeasure } from '../utils/musicTheory';

export interface PedalEvent {
  beat: number;
  down: boolean;
}

export interface TempoPoint {
  beat: number;
  factor: number; // Multiplier on base effective BPM (e.g. 0.94 = 6% ritardando, 1.02 = gentle push)
}

export interface PerformancePlan {
  startBeats: Float32Array;
  midis: Uint8Array;
  vels: Float32Array; // Zero marks a unison already played by another voice.
  acousticBeats: Float32Array;
  hands: Uint8Array; // 0 = right, 1 = left
  voicingRoles: Uint8Array; // 0 = melody, 1 = inner/chord, 2 = bass/accompaniment
  pedalEvents: PedalEvent[];
  tempoCurve: TempoPoint[];
  totalBeats: number;
  meta: {
    hasNativePedal: boolean;
    autoPedalApplied: boolean;
    pedalSpanCount: number;
    rubatoApplied: boolean;
  };
}

const DRY_PEDAL_CATEGORIES = new Set(['Baroque', 'Etude']);
const STRICT_TEMPO_CATEGORIES = new Set(['Baroque', 'Etude', 'Jazz']);

function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}

/**
 * Compute harmonic-change damper pedal spans for unpedaled lyrical scores.
 * Detects real bass/harmony root shifts (including odd-beat phrase shifts such as M9-M16 of Affections!)
 * so harmony changes stay crystal-clear with zero harmonic muddiness.
 */
export function computeHarmonicPedalSpans(
  sortedNotes: ScoreNote[],
  totalBeats: number,
  beatsPerMeasure: number
): Array<{ startBeat: number; endBeat: number }> {
  if (sortedNotes.length === 0) return [];

  // Bucket notes on integer beats (harmony changes land on beats, never on 8th-note offbeats!)
  interface Anchor {
    beat: number;
    bassMidi: number;
    bassPc: number;
    hasLeft: boolean;
    noteCount: number;
  }

  const anchors: Anchor[] = [];
  let i = 0;
  while (i < sortedNotes.length) {
    const b = sortedNotes[i].startBeat;
    let j = i + 1;
    while (j < sortedNotes.length && sortedNotes[j].startBeat - b < 0.08) {
      j++;
    }
    let minMidi = 127;
    let hasLeft = false;
    for (let k = i; k < j; k++) {
      const n = sortedNotes[k];
      if (n.midi < minMidi) minMidi = n.midi;
      if (n.hand === 'left') hasLeft = true;
    }

    // Harmonic pedal changes align to integer beat grid (avoiding offbeat .5 melody pickups!)
    const beatGridErr = Math.abs(b - Math.round(b));
    if (beatGridErr <= 0.08 && (hasLeft || minMidi <= 68)) {
      anchors.push({
        beat: Math.round(b),
        bassMidi: minMidi,
        bassPc: ((minMidi % 12) + 12) % 12,
        hasLeft,
        noteCount: j - i,
      });
    }
    i = j;
  }

  if (anchors.length === 0) return [];

  // Identify true harmony-root anchors (distinguishing bass roots from upper arpeggio continuations)
  const changeBeats: number[] = [];
  let lastBeat = -999;
  let lastBassPc = -1;
  let lastBassMidi = 127;
  const halfBar = beatsPerMeasure === 4 ? 2 : beatsPerMeasure;

  for (let idx = 0; idx < anchors.length; idx++) {
    const a = anchors[idx];
    const dt = a.beat - lastBeat;
    const next = anchors[idx + 1];

    // Skip anacrusis / solo melody pickup before the first harmonic chord or bass enters
    if (changeBeats.length === 0 && !a.hasLeft && a.noteCount <= 1) {
      if (next && next.beat - a.beat <= 2.1 && (next.hasLeft || next.bassMidi < a.bassMidi - 3 || next.noteCount >= 2)) {
        continue;
      }
    }

    // Skip upper arpeggio continuation notes (e.g., G3 at beat 36 right after Eb2 at beat 35 before F2 at beat 37!)
    const isUpperArpContinuation =
      changeBeats.length > 0 &&
      dt < halfBar - 0.08 &&
      a.bassMidi >= lastBassMidi + 7 &&
      next !== undefined &&
      next.beat - a.beat <= 1.1 &&
      next.bassMidi <= lastBassMidi + 5;
    if (isUpperArpContinuation) {
      continue;
    }

    const pcChanged = a.bassPc !== lastBassPc;
    const isLowBassReturn = a.bassMidi <= lastBassMidi - 5 && a.bassMidi < 60;
    const reachedHalfBar = dt >= halfBar - 0.08;
    const reachedFullBar = dt >= beatsPerMeasure - 0.08;
    const isMeasureDownbeat = a.beat % beatsPerMeasure === 0;

    const shouldChange =
      changeBeats.length === 0 ||
      reachedFullBar ||
      (reachedHalfBar && (pcChanged || isLowBassReturn || a.hasLeft || a.noteCount >= 2)) ||
      (dt >= 0.95 && pcChanged && (isLowBassReturn || (isMeasureDownbeat && a.hasLeft && a.bassMidi < 56)));

    if (shouldChange) {
      changeBeats.push(a.beat);
      lastBeat = a.beat;
      lastBassPc = a.bassPc;
      lastBassMidi = a.bassMidi;
    }
  }

  if (changeBeats.length === 0) return [];

  const spans: Array<{ startBeat: number; endBeat: number }> = [];
  for (let s = 0; s < changeBeats.length; s++) {
    const start = changeBeats[s];
    const nextStart = s + 1 < changeBeats.length ? changeBeats[s + 1] : totalBeats;
    const maxSpan = beatsPerMeasure;
    const end = Math.min(nextStart, start + maxSpan, totalBeats);
    if (end > start + 0.45) {
      spans.push({ startBeat: start, endBeat: end });
    }
  }
  return spans;
}

/**
 * Compute subtle, musical phrase-breathing tempo curves (agogic rubato & cadence ritardando)
 * for Expressive Performance Mode. Returns flat 1.0 in Strict Metronome Mode.
 */
function computeTempoCurve(
  sortedNotes: ScoreNote[],
  score: Score,
  beatsPerMeasure: number,
  mode: PerformanceMode
): { curve: TempoPoint[]; applied: boolean } {
  const totalBeats = Math.max(beatsPerMeasure, score.totalBeats);
  if (mode === 'strict' || STRICT_TEMPO_CATEGORIES.has(score.category) || sortedNotes.length < 16) {
    return {
      curve: [
        { beat: 0, factor: 1.0 },
        { beat: totalBeats, factor: 1.0 },
      ],
      applied: false,
    };
  }

  // Only apply gentle rubato to lyrical / Romantic / Anime / Ghibli / Cinematic / Impressionist / slow Classical
  const isFastClassical = score.category === 'Classical' && score.bpm >= 118;
  if (isFastClassical) {
    return {
      curve: [
        { beat: 0, factor: 1.0 },
        { beat: totalBeats, factor: 1.0 },
      ],
      applied: false,
    };
  }

  const totalMeasures = Math.max(1, Math.ceil(totalBeats / beatsPerMeasure));
  const barCounts = new Float32Array(totalMeasures);
  const barMaxRhDur = new Float32Array(totalMeasures);

  for (const n of sortedNotes) {
    const m = clamp(Math.floor((n.startBeat + 0.001) / beatsPerMeasure), 0, totalMeasures - 1);
    barCounts[m] += 1;
    if (n.hand === 'right' && n.durationBeats > barMaxRhDur[m]) {
      barMaxRhDur[m] = n.durationBeats;
    }
  }

  const avgDensity = sortedNotes.length / totalMeasures;
  const points: TempoPoint[] = [{ beat: 0, factor: 0.985 }];

  for (let m = 0; m < totalMeasures; m++) {
    const barStart = m * beatsPerMeasure;
    const barMid = barStart + beatsPerMeasure * 0.5;
    const density = barCounts[m];
    const nextDensity = m + 1 < totalMeasures ? barCounts[m + 1] : density;
    const prevDensity = m > 0 ? barCounts[m - 1] : density;
    const isFinalBar = m === totalMeasures - 1;
    const isPenultimateBar = m === totalMeasures - 2;
    const isPhraseEnd =
      (m + 1) % 4 === 0 ||
      (barMaxRhDur[m] >= beatsPerMeasure * 0.48 && density <= avgDensity * 0.95);
    const isBigClimaxEntry = nextDensity >= Math.max(density * 1.75, avgDensity * 1.6);
    const isInsideDenseClimax = density >= avgDensity * 1.65;
    const isExitingClimax = prevDensity >= avgDensity * 1.65 && density < avgDensity * 1.2;

    if (isFinalBar) {
      points.push({ beat: barStart, factor: 0.87 });
      points.push({ beat: barMid, factor: 0.81 });
      points.push({ beat: Math.min(totalBeats, barStart + beatsPerMeasure), factor: 0.78 });
      continue;
    }

    if (isPenultimateBar) {
      points.push({ beat: barStart, factor: 0.94 });
      points.push({ beat: barMid, factor: 0.90 });
      continue;
    }

    if (isBigClimaxEntry) {
      // Natural pianist's breath right before a dense climax (e.g. Bar 25 -> Bar 26 of Affections)
      points.push({ beat: barStart, factor: 0.965 });
      points.push({ beat: barStart + beatsPerMeasure * 0.75, factor: 0.925 });
      continue;
    }

    if (isInsideDenseClimax) {
      // Slightly broad, expressive pacing in dense 16th-note climaxes so they sound grand, never rushed!
      const isClimaxEnd = nextDensity < density * 0.7;
      points.push({ beat: barStart, factor: prevDensity < density * 0.7 ? 0.96 : 0.985 });
      if (isClimaxEnd) {
        points.push({ beat: barStart + beatsPerMeasure * 0.7, factor: 0.935 });
      }
      continue;
    }

    if (isExitingClimax) {
      points.push({ beat: barStart, factor: 0.93 });
      points.push({ beat: barMid, factor: 0.97 });
      continue;
    }

    if (isPhraseEnd) {
      // Gentle cadential ritardando at 4-bar / 8-bar phrase breaths
      points.push({ beat: barStart, factor: 1.0 });
      points.push({ beat: barStart + beatsPerMeasure * 0.75, factor: 0.945 });
    } else if (m % 4 === 1 || m % 4 === 2) {
      // Subtle forward musical flow in mid-phrase
      points.push({ beat: barStart, factor: 1.015 });
    } else {
      points.push({ beat: barStart, factor: 0.995 });
    }
  }

  // Ensure strictly monotonic beats and final endpoint
  const deduped: TempoPoint[] = [];
  for (const pt of points) {
    const clampedBeat = clamp(pt.beat, 0, totalBeats);
    const clampedFactor = clamp(pt.factor, 0.76, 1.04);
    const prev = deduped[deduped.length - 1];
    if (prev && Math.abs(prev.beat - clampedBeat) < 0.05) {
      prev.factor = clampedFactor;
    } else if (!prev || clampedBeat > prev.beat) {
      deduped.push({ beat: clampedBeat, factor: clampedFactor });
    }
  }
  const last = deduped[deduped.length - 1];
  if (!last || last.beat < totalBeats) {
    deduped.push({ beat: totalBeats, factor: last ? last.factor : 1.0 });
  }

  return { curve: deduped, applied: true };
}

/**
 * Build a complete acoustic PerformancePlan for the AudioWorklet & WebAudio engines:
 * - Voices melody cantabile above left-hand / inner accompaniment (solves LH overpowering RH!)
 * - Adds harmonic-change sustain pedal spans & sympathetic resonance events for unpedaled lyrical scores
 * - Replaces the naive `* 0.96` note cutoff with authentic legato/pedal/re-strike articulation
 * - Generates expressive phrase rubato tempo curves in 'expressive' mode, or exact 1.000x grid in 'strict' mode
 */
export function buildPerformancePlan(
  score: Score,
  sortedNotes: ScoreNote[],
  mode: PerformanceMode,
  handMode: HandMode
): PerformancePlan {
  const count = sortedNotes.length;
  const beatsPerMeasure = getBeatsPerMeasure(score.timeSignature);
  const totalBeats = Math.max(beatsPerMeasure, score.totalBeats);

  const startBeats = new Float32Array(count);
  const midis = new Uint8Array(count);
  const vels = new Float32Array(count);
  const acousticBeats = new Float32Array(count);
  const hands = new Uint8Array(count);
  const voicingRoles = new Uint8Array(count);

  if (count === 0) {
    return {
      startBeats,
      midis,
      vels,
      acousticBeats,
      hands,
      voicingRoles,
      pedalEvents: [],
      tempoCurve: [
        { beat: 0, factor: 1.0 },
        { beat: totalBeats, factor: 1.0 },
      ],
      totalBeats,
      meta: { hasNativePedal: false, autoPedalApplied: false, pedalSpanCount: 0, rubatoApplied: false },
    };
  }

  // 1. Inspect native pedal coverage and hand velocity balance
  let nativePedalMarks = 0;
  let nativeExtendedNotes = 0;
  let firstPedalBeat = Infinity;
  let hasPedalRelease = false;
  let rhVelSum = 0;
  let rhCount = 0;
  let lhVelSum = 0;
  let lhCount = 0;

  const totalMeasures = Math.max(1, Math.ceil(totalBeats / beatsPerMeasure));
  const lhBarDensity = new Uint16Array(totalMeasures);
  const rhBarDensity = new Uint16Array(totalMeasures);
  const hasLead = new Uint8Array(totalMeasures);

  for (let i = 0; i < count; i++) {
    const n = sortedNotes[i];
    const v = n.velocity ?? (n.hand === 'right' ? 0.74 : 0.62);
    if (n.pedal === 'down') {
      nativePedalMarks++;
      firstPedalBeat = Math.min(firstPedalBeat, n.startBeat);
    }
    if (n.pedal === 'up') hasPedalRelease = true;
    if (n.soundDurationBeats !== undefined && n.soundDurationBeats > n.durationBeats + 0.05) {
      nativeExtendedNotes++;
    }
    const m = clamp(Math.floor((n.startBeat + 0.001) / beatsPerMeasure), 0, totalMeasures - 1);
    if (n.isMelody) {
      const endBar = Math.ceil((n.startBeat + n.durationBeats) / beatsPerMeasure);
      hasLead.fill(1, m, endBar);
    }
    if (n.hand === 'right') {
      rhVelSum += v;
      rhCount++;
      rhBarDensity[m]++;
    } else {
      lhVelSum += v;
      lhCount++;
      lhBarDensity[m]++;
    }
  }

  // A sparse pedal marking at the coda is legitimate. Reject an opening pedal
  // only if it never lifts and the export has baked sustain into most notes.
  const hasCorruptStuckPedal =
    nativePedalMarks === 1 && firstPedalBeat <= 0.05 && !hasPedalRelease &&
    totalBeats > 32 && nativeExtendedNotes > count / 2;
  const hasNativePedal =
    !hasCorruptStuckPedal &&
    (nativePedalMarks > 0 || nativeExtendedNotes > Math.max(3, count * 0.04));
  const allowAutoPedal =
    !hasNativePedal &&
    !DRY_PEDAL_CATEGORIES.has(score.category) &&
    !(score.category === 'Jazz' && score.bpm >= 105);

  const autoPedalSpans = allowAutoPedal
    ? computeHarmonicPedalSpans(sortedNotes, totalBeats, beatsPerMeasure)
    : [];

  // Build CC64 damper pedal events for sympathetic open-string resonance & live UI pedal indicator
  const pedalEvents: PedalEvent[] = [];
  if (allowAutoPedal && autoPedalSpans.length > 0) {
    for (let s = 0; s < autoPedalSpans.length; s++) {
      const span = autoPedalSpans[s];
      if (s > 0) {
        // Syncopated legato repedal: brief damper clear right at harmony shift, then re-engage!
        const prevEnd = autoPedalSpans[s - 1].endBeat;
        if (span.startBeat - prevEnd <= 0.15) {
          pedalEvents.push({ beat: Math.max(0, span.startBeat - 0.045), down: false });
        }
      }
      pedalEvents.push({ beat: span.startBeat + 0.015, down: true });
      const nextSpan = autoPedalSpans[s + 1];
      if (!nextSpan || nextSpan.startBeat - span.endBeat > 0.15) {
        pedalEvents.push({ beat: Math.max(span.startBeat + 0.05, span.endBeat - 0.03), down: false });
      }
    }
  } else if (hasNativePedal) {
    // 1. Collect explicit pedal='down' start beats (deduped within 0.25 beat)
    const explicitDownBeats: number[] = [];
    const explicitUpBeats: number[] = [];
    for (let i = 0; i < count; i++) {
      const n = sortedNotes[i];
      if (n.pedal === 'down') {
        const last = explicitDownBeats[explicitDownBeats.length - 1];
        if (last === undefined || n.startBeat - last > 0.25) {
          explicitDownBeats.push(n.startBeat);
        }
      } else if (n.pedal === 'up') {
        explicitUpBeats.push(n.startBeat);
      }
    }

    if (explicitDownBeats.length > 0) {
      // Pair each explicit pedal='down' with its true release beat (explicit 'up', max sustained note end, or next repedal)
      let noteScan = 0;
      let upScan = 0;
      for (let s = 0; s < explicitDownBeats.length; s++) {
        const start = explicitDownBeats[s];
        const nextStart = s + 1 < explicitDownBeats.length ? explicitDownBeats[s + 1] : totalBeats;

        while (noteScan < count && sortedNotes[noteScan].startBeat < start - 0.04) noteScan++;
        let maxSoundEnd = start + 0.5;
        for (let k = noteScan; k < count && sortedNotes[k].startBeat < nextStart - 0.04; k++) {
          const nk = sortedNotes[k];
          const endB = nk.startBeat + (nk.soundDurationBeats ?? nk.durationBeats);
          if (endB > maxSoundEnd) maxSoundEnd = endB;
        }

        while (upScan < explicitUpBeats.length && explicitUpBeats[upScan] <= start + 0.05) upScan++;
        const explicitUp =
          upScan < explicitUpBeats.length && explicitUpBeats[upScan] < nextStart
            ? explicitUpBeats[upScan]
            : Infinity;

        const spanEnd = Math.min(nextStart, explicitUp, maxSoundEnd, totalBeats);
        const prevEvent = pedalEvents[pedalEvents.length - 1];
        if (prevEvent && prevEvent.down) {
          pedalEvents.push({ beat: Math.max(prevEvent.beat + 0.02, start - 0.045), down: false });
        }
        pedalEvents.push({ beat: start + 0.01, down: true });
        if (s === explicitDownBeats.length - 1 || nextStart - spanEnd > 0.15) {
          pedalEvents.push({ beat: Math.max(start + 0.06, spanEnd - 0.03), down: false });
        }
      }
    } else if (nativeExtendedNotes > 0) {
      // Score has baked soundDurationBeats without explicit pedal='down' markers:
      // Merge actual sustained note intervals so pedal highlights strictly where sustain occurs!
      const rawSpans: Array<{ start: number; end: number }> = [];
      for (let i = 0; i < count; i++) {
        const n = sortedNotes[i];
        if (n.soundDurationBeats !== undefined && n.soundDurationBeats > n.durationBeats + 0.08) {
          const s = n.startBeat;
          const e = Math.min(totalBeats, n.startBeat + n.soundDurationBeats);
          const prev = rawSpans[rawSpans.length - 1];
          if (prev && s <= prev.end + 0.12) {
            if (e > prev.end) prev.end = e;
          } else {
            rawSpans.push({ start: s, end: e });
          }
        }
      }
      for (const sp of rawSpans) {
        pedalEvents.push({ beat: sp.start, down: true });
        pedalEvents.push({ beat: Math.max(sp.start + 0.05, sp.end - 0.03), down: false });
      }
    }
  }

  // Compute melody-vs-accompaniment voicing strength
  const avgRhVel = rhCount > 0 ? rhVelSum / rhCount : 0.72;
  const avgLhVel = lhCount > 0 ? lhVelSum / lhCount : 0.62;
  const isContrapuntal = score.category === 'Baroque' || score.category === 'Etude';
  const soloLeftPractice = handMode === 'left';

  // How much LH needs taming relative to RH (accounts for Salamander bass acoustic weight + pedaled polyphony!)
  const rawVelGap = avgRhVel - avgLhVel; // <= 0 means LH is equal or louder than RH!
  const baseLhScale = soloLeftPractice
    ? 1.0
    : isContrapuntal
      ? 0.90
      : rawVelGap < 0.05
        ? mode === 'expressive'
          ? 0.72
          : 0.78
        : mode === 'expressive'
          ? 0.80
          : 0.87;

  // Only audible notes can re-strike a key during hands-separate practice.
  const lastPlayed = new Int32Array(128).fill(-1);
  const lastDryDuration = new Float64Array(128);
  const soloHand = handMode === 'both' ? null
    : handMode === 'left' || handMode === 'accompany-lh' ? 'left' : 'right';

  // Pre-compute highest RH pitch inside each simultaneous vertical beat cluster (±0.08 beat)
  // AND check whether RH is carrying a high melody above a lower RH accompaniment figure (like Bars 6-7, 18-20, 34-35!)
  const isTopVoice = new Uint8Array(count);
  let ci = 0;
  while (ci < count) {
    const b = sortedNotes[ci].startBeat;
    let cj = ci + 1;
    while (cj < count && sortedNotes[cj].startBeat - b <= 0.08) {
      cj++;
    }
    let highestRhIdx = -1;
    let highestRhMidi = -1;
    for (let k = ci; k < cj; k++) {
      if (sortedNotes[k].hand === 'right' && sortedNotes[k].midi > highestRhMidi) {
        highestRhMidi = sortedNotes[k].midi;
        highestRhIdx = k;
      }
    }
    if (highestRhIdx >= 0) {
      isTopVoice[highestRhIdx] = 1;
    }
    ci = cj;
  }

  // Track recent RH melodic contour pitch to recognize RH accompaniment arpeggios below a sustained melody
  let runningMelodyPitch = 72;
  let runningMelodyEndBeat = -1;
  let spanIdx = 0;

  for (let i = 0; i < count; i++) {
    const n = sortedNotes[i];
    const isRight = n.hand === 'right';
    const rawVel = clamp(n.velocity ?? (isRight ? 0.74 : 0.62), 0.1, 1.0);
    const barIdx = clamp(Math.floor((n.startBeat + 0.001) / beatsPerMeasure), 0, totalMeasures - 1);
    const beatInBar = n.startBeat - barIdx * beatsPerMeasure;

    // Advance auto-pedal span pointer
    while (spanIdx < autoPedalSpans.length && autoPedalSpans[spanIdx].endBeat <= n.startBeat + 0.01) {
      spanIdx++;
    }
    const activeSpan =
      spanIdx < autoPedalSpans.length && n.startBeat >= autoPedalSpans[spanIdx].startBeat - 0.04
        ? autoPedalSpans[spanIdx]
        : null;

    // Determine musical voicing role & velocity shaping
    let role: 0 | 1 | 2 = isRight ? 0 : 2;
    let vel = rawVel;

    if (isRight) {
      const belowActiveMelody =
        n.startBeat < runningMelodyEndBeat - 0.02 && n.midi <= runningMelodyPitch - 7;
      // A notated lead can run below the piano accompaniment.
      if (n.isMelody || (!hasLead[barIdx] && isTopVoice[i] && !belowActiveMelody)) {
        role = 0; // Cantabile soprano melody
        runningMelodyPitch = n.midi;
        runningMelodyEndBeat = n.startBeat + n.durationBeats;
        const sparseMelodyBar = rhBarDensity[barIdx] <= 7 && lhBarDensity[barIdx] >= 5;
        const melodyLift = isContrapuntal
          ? 1.03
          : mode === 'expressive'
            ? sparseMelodyBar
              ? 1.16
              : 1.12
            : sparseMelodyBar
              ? 1.09
              : 1.06;
        // Subtle phrase dynamic arch (gently lean into downbeat / beat 3 singing notes)
        const metricWeight =
          mode === 'expressive' && (Math.abs(beatInBar) < 0.08 || Math.abs(beatInBar - 2) < 0.08)
            ? 1.03
            : 1.0;
        vel = rawVel * melodyLift * metricWeight;
      } else {
        role = 1; // Inner chord tone or RH arpeggio accompaniment beneath singing melody
        vel = rawVel * (mode === 'expressive' ? 0.84 : 0.89);
      }
    } else {
      role = 2; // Left-hand bass / accompaniment
      let lhScale = baseLhScale;
      const denseLhBar = lhBarDensity[barIdx] >= 8;

      if (denseLhBar && !soloLeftPractice && !isContrapuntal) {
        // Rapid 16th-note pedaled LH accompaniment (e.g. Bars 26-32 of Affections):
        // Because 6-8 LH strings ring together under pedal, keep bass root supportive & inner ripples silky-soft!
        const isHarmonicBass =
          n.midi <= 50 && (Math.abs(beatInBar) < 0.08 || Math.abs(beatInBar - 2) < 0.08);
        lhScale = isHarmonicBass
          ? baseLhScale * 0.96
          : baseLhScale * (mode === 'expressive' ? 0.74 : 0.82);
      } else if (mode === 'expressive' && !soloLeftPractice && !isContrapuntal) {
        const isBassAnchor = Math.abs(beatInBar) < 0.08 || Math.abs(beatInBar - 2) < 0.08;
        lhScale *= isBassAnchor ? 1.0 : 0.92;
      }
      vel = rawVel * lhScale;
    }

    // Discard the baked tail as well as the marker on a stuck-pedal export.
    const nativeHold = hasCorruptStuckPedal ? undefined : n.soundDurationBeats;
    let holdBeats = Math.max(n.durationBeats, nativeHold ?? 0);
    // Do not extend syllables into rests with the inferred piano pedal.
    const isDry = (!activeSpan || n.isMelody) && holdBeats === n.durationBeats;
    if (activeSpan && !n.isMelody) {
      holdBeats = Math.max(holdBeats, activeSpan.endBeat - n.startBeat - 0.04);
    } else if (isDry) {
      holdBeats = Math.max(0.06, n.durationBeats * 0.99);
    }

    startBeats[i] = n.startBeat;
    midis[i] = n.midi;
    vels[i] = clamp(vel, 0.1, 0.97);
    acousticBeats[i] = Math.min(holdBeats, totalBeats - n.startBeat);
    hands[i] = isRight ? 0 : 1;
    voicingRoles[i] = role;

    // Keep both score entries for hand practice, but strike each key only once.
    if (soloHand && n.hand !== soloHand) continue;
    const prev = lastPlayed[n.midi];
    if (prev >= 0) {
      const gap = n.startBeat - sortedNotes[prev].startBeat;
      if (gap === 0) {
        if (acousticBeats[i] > acousticBeats[prev]) {
          acousticBeats[prev] = acousticBeats[i];
          lastDryDuration[n.midi] = isDry ? n.durationBeats : 0;
        }
        if (vels[i] > vels[prev]) {
          vels[prev] = vels[i];
          voicingRoles[prev] = role;
        }
        vels[i] = 0;
        continue;
      }
      // Preserve the shorter articulation for adjacent dry repetitions.
      const dry = lastDryDuration[n.midi];
      if (dry && gap - dry >= -0.02 && gap - dry <= 0.06) {
        acousticBeats[prev] = Math.min(acousticBeats[prev], Math.max(0.06, dry * 0.93));
      }
      if (acousticBeats[prev] > gap) {
        acousticBeats[prev] = Math.max(gap * 0.5, gap - 0.035);
      }
    }
    lastPlayed[n.midi] = i;
    lastDryDuration[n.midi] = isDry ? n.durationBeats : 0;
  }

  const { curve: tempoCurve, applied: rubatoApplied } = computeTempoCurve(
    sortedNotes,
    score,
    beatsPerMeasure,
    mode
  );

  return {
    startBeats,
    midis,
    vels,
    acousticBeats,
    hands,
    voicingRoles,
    pedalEvents,
    tempoCurve,
    totalBeats,
    meta: {
      hasNativePedal,
      autoPedalApplied: allowAutoPedal && autoPedalSpans.length > 0,
      pedalSpanCount: autoPedalSpans.length,
      rubatoApplied,
    },
  };
}

/**
 * Evaluate the instantaneous piecewise-linear tempo factor at `beat` (shared by fallback scheduler & tests).
 */
export function evaluateTempoFactor(curve: TempoPoint[], beat: number): number {
  if (curve.length === 0) return 1.0;
  if (beat <= curve[0].beat) return curve[0].factor;
  const last = curve[curve.length - 1];
  if (beat >= last.beat) return last.factor;

  let lo = 0;
  let hi = curve.length - 1;
  while (lo + 1 < hi) {
    const mid = (lo + hi) >>> 1;
    if (curve[mid].beat <= beat) lo = mid;
    else hi = mid;
  }
  const a = curve[lo];
  const b = curve[hi];
  const span = b.beat - a.beat;
  if (span <= 0.0001) return a.factor;
  const t = (beat - a.beat) / span;
  return a.factor + (b.factor - a.factor) * t;
}
