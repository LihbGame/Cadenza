import { Hand, ScoreNote } from '../types/music';

export interface DurationGlyph {
  isWhole: boolean;
  isHollow: boolean;
  isDotted: boolean;
  flags: number; // 0 = quarter+, 1 = 8th, 2 = 16th, 3 = 32nd
  isTriplet: boolean;
}

export interface EngravedNoteSegment {
  segmentId: string;
  sourceNoteId: string;
  note: ScoreNote;
  measureIdx: number;
  startBeat: number; // Visual start beat (snapped to chord anchor for rolled chords, or bar start for tied continuations)
  durationBeats: number; // Visual duration inside this measure
  isContinuation: boolean; // True for 2nd+ segment of a tied note
  tieToNext: boolean; // True if tied forward to a subsequent segment
  tieFromPrev: boolean; // True if tied backward from a previous segment
  tieCrossesBar: boolean; // True if tieToNext crosses into the next measure
  tieFromPrevBar: boolean; // True if tieFromPrev comes from the previous measure
  arpeggioRoll: boolean; // True if this note belongs to a rolled arpeggiated chord
}

export interface SubBeamSegment {
  level: 2 | 3; // 2 = 16th secondary beam, 3 = 32nd tertiary beam
  x1: number;
  x2: number;
  y1: number;
  y2: number;
  stemUp: boolean;
}

export interface BeamGroupLayout {
  x1: number;
  x2: number;
  stemUp: boolean;
  y1: number;
  y2: number;
  subBeams: SubBeamSegment[];
}

export interface TieArc {
  id: string;
  hand: Hand;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  curveUp: boolean;
  isPartialExit?: boolean;
  isPartialEntry?: boolean;
}

const STANDARD_DURATIONS = [4, 3, 2, 1.5, 1, 0.75, 0.5, 0.375, 0.25, 0.125];

/**
 * Unambiguous, contradiction-free musical duration classifier.
 * Fixes the classic dotted-eighth bug (0.734 / 0.75 beats MUST have 1 flag + dot, NOT 0 flags + dot!).
 */
export function classifyNoteDuration(rawDur: number): DurationGlyph {
  const d = Math.max(0.0625, rawDur);

  // Detect exact triplet subdivisions before dotted thresholds so triplets never gain spurious dots
  if (Math.abs(d - 1 / 6) < 0.018) {
    return { isWhole: false, isHollow: false, isDotted: false, flags: 2, isTriplet: true };
  }
  if (Math.abs(d - 1 / 3) < 0.025) {
    return { isWhole: false, isHollow: false, isDotted: false, flags: 1, isTriplet: true };
  }
  if (Math.abs(d - 2 / 3) < 0.025) {
    return { isWhole: false, isHollow: false, isDotted: false, flags: 0, isTriplet: true };
  }
  if (Math.abs(d - 4 / 3) < 0.03) {
    return { isWhole: false, isHollow: true, isDotted: false, flags: 0, isTriplet: true };
  }

  // Whole note (4 beats)
  if (d >= 3.75) {
    return { isWhole: true, isHollow: true, isDotted: false, flags: 0, isTriplet: false };
  }
  // Dotted half note (3 beats)
  if (d >= 2.625) {
    return { isWhole: false, isHollow: true, isDotted: true, flags: 0, isTriplet: false };
  }
  // Half note (2 beats)
  if (d >= 1.75) {
    return { isWhole: false, isHollow: true, isDotted: false, flags: 0, isTriplet: false };
  }
  // Dotted quarter note (1.5 beats)
  if (d >= 1.25) {
    return { isWhole: false, isHollow: false, isDotted: true, flags: 0, isTriplet: false };
  }
  // Quarter note (1 beat)
  if (d >= 0.875) {
    return { isWhole: false, isHollow: false, isDotted: false, flags: 0, isTriplet: false };
  }
  // Dotted eighth note (0.75 beats -> 1 flag + dot!)
  if (d >= 0.625) {
    return { isWhole: false, isHollow: false, isDotted: true, flags: 1, isTriplet: false };
  }
  // Eighth note (0.5 beats -> 1 flag)
  if (d >= 0.4375) {
    return { isWhole: false, isHollow: false, isDotted: false, flags: 1, isTriplet: false };
  }
  // Dotted sixteenth note (0.375 beats -> 2 flags + dot)
  if (d >= 0.3125) {
    return { isWhole: false, isHollow: false, isDotted: true, flags: 2, isTriplet: false };
  }
  // Sixteenth note (0.25 beats -> 2 flags)
  if (d >= 0.175) {
    return { isWhole: false, isHollow: false, isDotted: false, flags: 2, isTriplet: false };
  }
  // Thirty-second note (0.125 beats -> 3 flags)
  return { isWhole: false, isHollow: false, isDotted: false, flags: 3, isTriplet: false };
}

function isSingleStandardDuration(d: number): boolean {
  // Check exact triplet values
  if (
    Math.abs(d - 1 / 6) < 0.02 ||
    Math.abs(d - 1 / 3) < 0.025 ||
    Math.abs(d - 2 / 3) < 0.025 ||
    Math.abs(d - 4 / 3) < 0.03
  ) {
    return true;
  }
  for (const std of STANDARD_DURATIONS) {
    const tol = std >= 1.5 ? 0.11 : std >= 0.5 ? 0.075 : 0.045;
    if (Math.abs(d - std) <= tol) return true;
  }
  return false;
}

/**
 * Decompose an intra-bar non-standard duration (such as 1.75 = 1.5 + 0.25, 2.5 = 2 + 0.5, 3.5 = 3 + 0.5)
 * into at most 2–3 tied standard rhythmic values so the written notehead + tie matches playback duration 1:1.
 */
function decomposeIntraBarDuration(startInBar: number, dur: number): number[] {
  if (dur <= 0.15 || isSingleStandardDuration(dur)) {
    return [dur];
  }

  // Prefer musical beat-boundary split first if clean (e.g. offbeat quarter+eighth or half+eighth)
  const parts: number[] = [];
  let remaining = dur;
  let pos = startInBar;
  let guard = 0;

  while (remaining > 0.11 && guard < 3) {
    guard++;
    if (isSingleStandardDuration(remaining)) {
      parts.push(remaining);
      remaining = 0;
      break;
    }

    // Choose the largest standard duration strictly <= remaining (+ tiny epsilon)
    // Prefer aligning to beat boundary when starting off-beat (e.g., 0.5 + 1.0 instead of 1.0 + 0.5 if offbeat)
    const fracInBeat = pos - Math.floor(pos + 0.001);
    let chosen = 0;
    if (fracInBeat > 0.12 && fracInBeat < 0.88) {
      const toNextBeat = 1 - fracInBeat;
      if (toNextBeat < remaining - 0.11 && isSingleStandardDuration(toNextBeat)) {
        chosen = toNextBeat;
      }
    }

    if (chosen === 0) {
      for (const std of STANDARD_DURATIONS) {
        if (std <= remaining + 0.04) {
          // Ensure remainder isn't an unprintable tiny sliver (< 0.12 beats)
          const rem = remaining - std;
          if (rem < 0.11 || rem >= 0.18) {
            chosen = Math.min(std, remaining);
            break;
          }
        }
      }
    }

    if (chosen <= 0) {
      parts.push(remaining);
      remaining = 0;
      break;
    }

    const actual = remaining - chosen < 0.11 ? remaining : chosen;
    parts.push(actual);
    pos += actual;
    remaining -= actual;
  }

  if (remaining >= 0.11) {
    parts.push(remaining);
  }
  return parts.length > 0 ? parts : [dur];
}

interface NormalizedNote {
  note: ScoreNote;
  displayStartBeat: number;
  displayDurationBeats: number;
  arpeggioRoll: boolean;
}

/**
 * Detect MIDI-expanded rolled chords (arpeggiated chord symbols exported with staggered ~0.05..0.16 beat offsets
 * and identical endBeat, e.g. Bar 1 Eb3-G3-Bb3 at 2.0/2.133/2.266 -> 4.0 and Bars 26/28/30 G4-D5-G5 at 100/100.133/100.266 -> 101).
 * Aligns their visual engraving onset & duration to the anchor chord while preserving raw playback timestamps!
 */
function normalizeRolledChords(notes: ScoreNote[]): NormalizedNote[] {
  const result: NormalizedNote[] = [];

  for (const hand of ['right', 'left'] as const) {
    const handNotes = notes
      .filter((n) => n.hand === hand)
      .sort((a, b) => a.startBeat - b.startBeat || a.midi - b.midi);

    const used = new Uint8Array(handNotes.length);

    for (let i = 0; i < handNotes.length; i++) {
      if (used[i]) continue;
      const anchor = handNotes[i];
      const anchorEnd = anchor.startBeat + anchor.durationBeats;

      // Only treat anchor as a rolled-chord base if anchor itself sits cleanly near a 16th/8th/quarter grid
      const anchorGridErr = Math.abs(anchor.startBeat * 4 - Math.round(anchor.startBeat * 4));
      if (anchorGridErr <= 0.06 && anchor.durationBeats >= 0.45) {
        const groupIndices: number[] = [i];
        let prevStart = anchor.startBeat;
        let prevMidi = anchor.midi;
        let direction = 0; // +1 ascending, -1 descending

        for (let j = i + 1; j < handNotes.length; j++) {
          if (used[j]) continue;
          const cand = handNotes[j];
          const dt = cand.startBeat - prevStart;
          if (dt > 0.19) break;
          if (dt < 0.035) continue; // Simultaneous chord tone, not rolled

          const candEnd = cand.startBeat + cand.durationBeats;
          const totalSpan = cand.startBeat - anchor.startBeat;
          if (totalSpan > 0.48) break;

          // Candidate must be off the standard 16th grid (rolled micro-offset) OR end synchronously with anchor
          const candGridErr = Math.abs(cand.startBeat * 4 - Math.round(cand.startBeat * 4));
          const sameEnd = Math.abs(candEnd - anchorEnd) <= 0.045;
          const pitchDiff = cand.midi - prevMidi;
          if (!sameEnd || pitchDiff === 0) continue;
          if (candGridErr <= 0.05 && groupIndices.length === 1) continue; // True 16th note, not a roll

          const dir = pitchDiff > 0 ? 1 : -1;
          if (direction === 0) direction = dir;
          if (dir !== direction) continue;

          groupIndices.push(j);
          prevStart = cand.startBeat;
          prevMidi = cand.midi;
        }

        if (groupIndices.length >= 2) {
          for (const gIdx of groupIndices) {
            used[gIdx] = 1;
            result.push({
              note: handNotes[gIdx],
              displayStartBeat: anchor.startBeat,
              displayDurationBeats: anchor.durationBeats,
              arpeggioRoll: true,
            });
          }
          continue;
        }
      }

      used[i] = 1;
      result.push({
        note: anchor,
        displayStartBeat: anchor.startBeat,
        displayDurationBeats: anchor.durationBeats,
        arpeggioRoll: false,
      });
    }
  }

  return result;
}

/**
 * Partition all score notes into per-measure engraved segments with:
 * 1. Rolled-chord alignment (arpeggio squiggle glyph instead of broken 0.734/1.734 durations)
 * 2. Cross-barline splitting + tie flags (Bars 8, 12, 16, etc.)
 * 3. Intra-bar compound duration tie splitting (e.g., 1.75 -> 1.5 + 0.25, 2.5 -> 2 + 0.5)
 */
export function buildEngravedMeasures(
  notes: ScoreNote[],
  totalMeasures: number,
  beatsPerMeasure: number
): EngravedNoteSegment[][] {
  const byMeasure: EngravedNoteSegment[][] = Array.from({ length: totalMeasures }, () => []);
  if (notes.length === 0 || totalMeasures <= 0 || beatsPerMeasure <= 0) {
    return byMeasure;
  }

  const normalized = normalizeRolledChords(notes);
  const totalScoreBeats = totalMeasures * beatsPerMeasure;

  for (const item of normalized) {
    const { note, displayStartBeat, displayDurationBeats, arpeggioRoll } = item;
    const rawStart = Math.max(0, Math.min(totalScoreBeats - 0.05, displayStartBeat));
    const rawEnd = Math.min(totalScoreBeats, rawStart + Math.max(0.0625, displayDurationBeats));

    // Split across measure boundaries first
    const barChunks: Array<{ measureIdx: number; start: number; dur: number; crossesNextBar: boolean; fromPrevBar: boolean }> = [];
    let cursor = rawStart;
    let firstBar = true;

    while (cursor < rawEnd - 0.02) {
      const mIdx = Math.min(totalMeasures - 1, Math.max(0, Math.floor((cursor + 0.0005) / beatsPerMeasure)));
      const barEnd = (mIdx + 1) * beatsPerMeasure;
      const chunkEnd = Math.min(rawEnd, barEnd);
      const chunkDur = chunkEnd - cursor;

      if (chunkDur < 0.05 && !firstBar) break;

      const remainingAfterBar = rawEnd - chunkEnd;
      const crossesNextBar = remainingAfterBar >= 0.08 && mIdx < totalMeasures - 1;

      barChunks.push({
        measureIdx: mIdx,
        start: cursor,
        dur: Math.max(0.0625, chunkDur),
        crossesNextBar,
        fromPrevBar: !firstBar,
      });

      cursor = chunkEnd;
      firstBar = false;
      if (!crossesNextBar) break;
    }

    // Sub-split each bar chunk if its duration is a compound non-standard value (e.g. 2.5 or 1.75)
    const flatSegments: EngravedNoteSegment[] = [];
    let subIdx = 0;

    for (let cIdx = 0; cIdx < barChunks.length; cIdx++) {
      const chunk = barChunks[cIdx];
      const barStart = chunk.measureIdx * beatsPerMeasure;
      const subDurs = decomposeIntraBarDuration(chunk.start - barStart, chunk.dur);

      let subCursor = chunk.start;
      for (let sIdx = 0; sIdx < subDurs.length; sIdx++) {
        const subDur = subDurs[sIdx];
        const isFirstOverall = cIdx === 0 && sIdx === 0;
        const isLastInChunk = sIdx === subDurs.length - 1;
        const isLastOverall = cIdx === barChunks.length - 1 && isLastInChunk;

        flatSegments.push({
          segmentId: isFirstOverall ? note.id : `${note.id}__t${subIdx}`,
          sourceNoteId: note.id,
          note,
          measureIdx: chunk.measureIdx,
          startBeat: subCursor,
          durationBeats: subDur,
          isContinuation: !isFirstOverall,
          tieToNext: !isLastOverall,
          tieFromPrev: !isFirstOverall,
          tieCrossesBar: isLastInChunk && chunk.crossesNextBar,
          tieFromPrevBar: sIdx === 0 && chunk.fromPrevBar,
          arpeggioRoll: isFirstOverall && arpeggioRoll,
        });

        subCursor += subDur;
        subIdx++;
      }
    }

    for (const seg of flatSegments) {
      if (seg.measureIdx >= 0 && seg.measureIdx < totalMeasures) {
        byMeasure[seg.measureIdx].push(seg);
      }
    }
  }

  for (let m = 0; m < totalMeasures; m++) {
    byMeasure[m].sort((a, b) => a.startBeat - b.startBeat || a.note.midi - b.note.midi);
  }

  return byMeasure;
}

/**
 * Compute secondary (16th) & tertiary (32nd) beam runs and partial beamlets (stubs)
 * for any mixed-rhythm beamed group (e.g., 16th-8th-16th in Bar 33, dotted-8th + 16th, 8th + two 16ths).
 */
export function computeSubBeams(
  group: Array<{ stemX: number; flags: number; startBeat: number }>,
  stemUp: boolean,
  xStart: number,
  xEnd: number,
  y1: number,
  y2: number
): SubBeamSegment[] {
  const subBeams: SubBeamSegment[] = [];
  const spanX = Math.max(1, xEnd - xStart);
  const yAt = (x: number) => y1 + ((y2 - y1) * (x - xStart)) / spanX;

  for (const level of [2, 3] as const) {
    let i = 0;
    while (i < group.length) {
      if (group[i].flags >= level) {
        let j = i;
        while (j + 1 < group.length && group[j + 1].flags >= level) {
          j++;
        }

        if (j > i) {
          // Contiguous run of >= 2 notes at this subdivision level
          const bx1 = group[i].stemX;
          const bx2 = group[j].stemX;
          subBeams.push({
            level,
            x1: bx1,
            x2: bx2,
            y1: yAt(bx1),
            y2: yAt(bx2),
            stemUp,
          });
        } else {
          // Isolated 16th/32nd note inside a mixed group -> draw crisp inward beamlet (stub)!
          const col = group[i];
          const prev = i > 0 ? group[i - 1] : null;
          const next = i < group.length - 1 ? group[i + 1] : null;

          let pointRight = true;
          if (!next && prev) {
            pointRight = false;
          } else if (next && prev) {
            // Point toward the neighbor that shares the same beat or is rhythmically closer
            const beatPrev = Math.floor(prev.startBeat + 0.001);
            const beatCur = Math.floor(col.startBeat + 0.001);
            const beatNext = Math.floor(next.startBeat + 0.001);
            if (beatCur === beatPrev && beatCur !== beatNext) {
              pointRight = false;
            } else if (beatCur === beatNext && beatCur !== beatPrev) {
              pointRight = true;
            } else {
              const dPrev = col.startBeat - prev.startBeat;
              const dNext = next.startBeat - col.startBeat;
              pointRight = dNext <= dPrev;
            }
          }

          const neighborGap = pointRight && next
            ? next.stemX - col.stemX
            : !pointRight && prev
              ? col.stemX - prev.stemX
              : 14;
          const stubLen = Math.max(5.5, Math.min(9.5, neighborGap * 0.44));
          const bx1 = pointRight ? col.stemX : col.stemX - stubLen;
          const bx2 = pointRight ? col.stemX + stubLen : col.stemX;

          subBeams.push({
            level,
            x1: bx1,
            x2: bx2,
            y1: yAt(bx1),
            y2: yAt(bx2),
            stemUp,
          });
        }
        i = j + 1;
      } else {
        i++;
      }
    }
  }

  return subBeams;
}
