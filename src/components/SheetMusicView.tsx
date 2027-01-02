import React, { startTransition, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  BeautifierSettings,
  LoopRange,
  Score,
  ScoreNote,
} from '../types/music';
import { VisualPreset } from '../themes/presets';
import {
  getBeatsPerMeasure,
  getKeySignatureInfo,
  midiToJianpu,
  midiToNoteName,
  midiToSolfege,
  midiToStaffPitch,
  PITCH_RAINBOW_COLORS,
} from '../utils/musicTheory';
import {
  BeamGroupLayout,
  buildEngravedMeasures,
  classifyNoteDuration,
  computeSubBeams,
  EngravedNoteSegment,
  TieArc,
} from '../utils/scoreEngraving';
import { liveVisualBus } from '../utils/liveVisualBus';
import { Download, Lightbulb, Printer, Repeat, X } from 'lucide-react';

interface SheetMusicViewProps {
  score: Score;
  preset: VisualPreset;
  settings: BeautifierSettings;
  currentBeat: number;
  beatRef?: React.MutableRefObject<number>;
  isPlaying: boolean;
  waitingNoteIds: Set<string>;
  loopRange: LoopRange;
  onSeekBeat: (beat: number) => void;
  onSelectLoopMeasure: (measureNum: number, shiftKey: boolean) => void;
  onStartSlowPractice: () => void;
}

const ACTIVE_HIGHLIGHT_POOL = 24;
const ACTIVE_POOL_INDICES = Array.from({ length: ACTIVE_HIGHLIGHT_POOL }, (_, i) => i);

/**
 * Strictly partitioned vertical engraving lanes (ZERO text/number/symbol collisions!):
 * - Lane 0 (y = 4..18):    Measure numbers & A/B loop markers (isolated top ruler!)
 * - Lane 1 (y = 22..52):   Treble fingerings (always strictly below measure numbers)
 * - Lane 2 (y = 60..94):   Treble 5-line staff (F5..E4)
 * - Lane 3 (y = 98..156):  Inter-staff valley -> Treble note labels (upper) & Dynamics (lower-mid)
 * - Lane 4 (y = 164..198): Bass 5-line staff (A3..G2)
 * - Lane 5 (y = 208..222): Bass fingerings
 * - Lane 6 (y = 226..238): Bass note labels
 * - Lane 7 (y = 242..254): Pedal markings (Ped.)
 */
const LINE_SPACING = 8.5;
const HALF_STEP = LINE_SPACING / 2;
const TREBLE_TOP_Y = 60;
const TREBLE_BOTTOM_Y = TREBLE_TOP_Y + LINE_SPACING * 4; // 94
const STAFF_GAP = 70;
const BASS_TOP_Y = TREBLE_BOTTOM_Y + STAFF_GAP; // 164
const BASS_BOTTOM_Y = BASS_TOP_Y + LINE_SPACING * 4; // 198
const SYSTEM_HEIGHT = 258;

const SVG_WIDTH = 980;
const LEFT_MARGIN = 34;
const RIGHT_MARGIN = 26;
const TIME_SIG_WIDTH = 30;
const INNER_PAD_LEFT = 22;
const INNER_PAD_RIGHT = 16;

const TREBLE_SHARP_DIATONIC = [38, 35, 39, 36, 33, 37, 34];
const BASS_SHARP_DIATONIC = [24, 21, 25, 22, 19, 23, 20];
const TREBLE_FLAT_DIATONIC = [34, 37, 33, 36, 32, 35, 31];
const BASS_FLAT_DIATONIC = [20, 23, 19, 22, 18, 21, 17];

const EMPTY_STRING_SET = new Set<string>();

function diatonicToY(diatonicIndex: number, hand: 'right' | 'left'): number {
  if (hand === 'right') {
    return TREBLE_BOTTOM_Y - (diatonicIndex - 30) * HALF_STEP;
  }
  return BASS_BOTTOM_Y - (diatonicIndex - 18) * HALF_STEP;
}

function getSystemGeometry(sysIdx: number, keyCount: number, measuresPerLine: number) {
  const clefAreaWidth = 52 + keyCount * 10.5;
  const headerW = clefAreaWidth + (sysIdx === 0 ? TIME_SIG_WIDTH : 8);
  const contentStartX = LEFT_MARGIN + headerW;
  const availableWidth = SVG_WIDTH - RIGHT_MARGIN - contentStartX;
  const measureWidth = availableWidth / measuresPerLine;
  const usableW = Math.max(40, measureWidth - INNER_PAD_LEFT - INNER_PAD_RIGHT);
  const sysTop = sysIdx * SYSTEM_HEIGHT + 6;
  return { clefAreaWidth, contentStartX, measureWidth, usableW, sysTop };
}

function TrebleClefGlyph({ x, y, color }: { x: number; y: number; color: string }) {
  return (
    <g transform={`translate(${x}, ${y}) scale(0.9)`} fill="none" stroke={color} strokeLinecap="round" strokeLinejoin="round">
      <path
        d="M 10.5 34 C 15.5 32.5 18 28 17 23.2 C 16 18.4 11.2 16 7.5 18.5 C 4.2 20.8 4.2 25.8 7.8 28 C 10.5 29.6 13.5 28.4 14.3 25.8"
        strokeWidth="2.2"
      />
      <path
        d="M 11.8 34 C 5 34 1.8 28.5 2.5 21.8 C 3.3 14.5 12.2 8.2 14.6 1.2 C 16 -3 14.2 -8.2 11.4 -8.2 C 8.4 -8.2 7.2 -3.4 8.2 3.2 L 12.2 39.2 C 12.6 43.2 10.2 46.2 7.2 46.2 C 4.8 46.2 3.6 44.3 4.3 42.3 C 4.9 40.7 7 40.5 7.8 42"
        strokeWidth="2.0"
      />
      <circle cx="5.8" cy="42.6" r="2.2" fill={color} stroke="none" />
    </g>
  );
}

function BassClefGlyph({ x, y, color }: { x: number; y: number; color: string }) {
  return (
    <g transform={`translate(${x}, ${y})`}>
      <circle cx="4.5" cy="9.5" r="3.0" fill={color} />
      <path
        d="M 4 9 C 4 2.2 12.5 0.5 16.2 5.4 C 19.6 9.8 17.8 18.4 11.5 23.4 C 7.5 26.6 3.5 28.2 1.2 28.8"
        fill="none"
        stroke={color}
        strokeWidth="2.35"
        strokeLinecap="round"
      />
      <circle cx="22.4" cy="5.0" r="1.85" fill={color} />
      <circle cx="22.4" cy="13.4" r="1.85" fill={color} />
    </g>
  );
}

function SharpGlyph({ x, y, color, scale = 1 }: { x: number; y: number; color: string; scale?: number }) {
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`} stroke={color} strokeLinecap="round">
      <line x1="-2.2" y1="-6.8" x2="-2.2" y2="7.2" strokeWidth="1.25" />
      <line x1="2.2" y1="-7.8" x2="2.2" y2="6.2" strokeWidth="1.25" />
      <line x1="-5" y1="-2" x2="5" y2="-3.6" strokeWidth="2.1" />
      <line x1="-5" y1="3.4" x2="5" y2="1.8" strokeWidth="2.1" />
    </g>
  );
}

function FlatGlyph({ x, y, color, scale = 1 }: { x: number; y: number; color: string; scale?: number }) {
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`} fill="none" stroke={color} strokeLinecap="round">
      <line x1="-2.2" y1="-10.5" x2="-2.2" y2="4.2" strokeWidth="1.35" />
      <path d="M -2.2 -0.5 C 1.8 -3.2 4.6 -0.8 3.6 2.1 C 2.8 4.4 -0.4 5.2 -2.2 4.2" strokeWidth="1.65" />
    </g>
  );
}

function NaturalGlyph({ x, y, color, scale = 1 }: { x: number; y: number; color: string; scale?: number }) {
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`} stroke={color} strokeLinecap="round">
      <line x1="-2.4" y1="-8.2" x2="-2.4" y2="3.2" strokeWidth="1.2" />
      <line x1="2.4" y1="-3.2" x2="2.4" y2="8.2" strokeWidth="1.2" />
      <line x1="-2.4" y1="-2.2" x2="2.4" y2="-3.4" strokeWidth="1.9" />
      <line x1="-2.4" y1="3.2" x2="2.4" y2="2.0" strokeWidth="1.9" />
    </g>
  );
}

function AccidentalVector({
  acc,
  x,
  y,
  color,
  scale = 0.82,
}: {
  acc: '♯' | '♭' | '♮';
  x: number;
  y: number;
  color: string;
  scale?: number;
}) {
  if (acc === '♯') return <SharpGlyph x={x} y={y} color={color} scale={scale} />;
  if (acc === '♭') return <FlatGlyph x={x} y={y} color={color} scale={scale} />;
  return <NaturalGlyph x={x} y={y} color={color} scale={scale} />;
}

function ArpeggioRollGlyph({
  x,
  minY,
  maxY,
  color,
}: {
  x: number;
  minY: number;
  maxY: number;
  color: string;
}) {
  const top = minY - 4;
  const bot = maxY + 4;
  const span = Math.max(10, bot - top);
  const segH = 4.6;
  const steps = Math.max(2, Math.round(span / segH));
  const stepH = span / steps;
  let d = `M ${x.toFixed(1)} ${top.toFixed(1)}`;
  for (let i = 0; i < steps; i++) {
    const yMid = top + (i + 0.5) * stepH;
    const yEnd = top + (i + 1) * stepH;
    const dx = i % 2 === 0 ? -2.2 : 2.2;
    d += ` Q ${(x + dx).toFixed(1)} ${yMid.toFixed(1)}, ${x.toFixed(1)} ${yEnd.toFixed(1)}`;
  }
  return <path d={d} fill="none" stroke={color} strokeWidth="1.25" strokeLinecap="round" opacity="0.86" />;
}

interface PositionedNote {
  segment: EngravedNoteSegment;
  note: ScoreNote;
  x: number;
  y: number;
  headOffsetX: number;
  diatonicIndex: number;
  accidental: '' | '♯' | '♭' | '♮';
  isHollow: boolean;
  isWhole: boolean;
  isDotted: boolean;
  flags: number;
  ledgers: number[];
  labelText: string;
}

interface ChordColumn {
  startBeat: number;
  x: number;
  items: PositionedNote[];
  stemUp: boolean;
  stemX: number;
  stemTipY: number;
  minY: number;
  maxY: number;
  flags: number;
  isWhole: boolean;
  isBeamed: boolean;
  hasArpeggioRoll: boolean;
  hasAccidental: boolean;
  trebleFingerY: number;
  trebleLabelY: number;
  bassFingerY: number;
  bassLabelY: number;
}

interface PrecomputedHand {
  hand: 'right' | 'left';
  columns: ChordColumn[];
  beamSegments: BeamGroupLayout[];
  labelFontSize: number;
}

interface PrecomputedBar {
  mIdx: number;
  measureNumber: number;
  mx: number;
  measureStartBeat: number;
  isLastMeasure: boolean;
  hands: [PrecomputedHand, PrecomputedHand];
}

interface SystemRowProps {
  sysIdx: number;
  startMeasureIdx: number;
  barsInThisSystem: number;
  measuresPerLine: number;
  totalMeasures: number;
  beatsPerMeasure: number;
  keySignature: string;
  timeSignature: [number, number];
  systemMeasuresSegments: EngravedNoteSegment[][];
  preset: VisualPreset;
  settings: BeautifierSettings;
  activeMeasureIdx: number; // -1 when not in this system (only changes ~0.5Hz via startTransition!)
  waitingNoteIds: Set<string>;
  loopRange: LoopRange;
  onSeekBeat: (beat: number) => void;
  onSelectLoopMeasure: (measureNum: number, shiftKey: boolean) => void;
}

function buildHandLayout(
  positioned: PositionedNote[],
  hand: 'right' | 'left',
  measureStartBeat: number,
  beatsPerMeasure: number,
  showFingerings: boolean,
  noteLabelMode: BeautifierSettings['noteLabelMode'],
  preferFlats: boolean
): PrecomputedHand {
  const handNotes = positioned
    .filter((p) => p.note.hand === hand)
    .sort((a, b) => a.segment.startBeat - b.segment.startBeat || a.note.midi - b.note.midi);

  const columns: ChordColumn[] = [];
  for (const p of handNotes) {
    const prev = columns[columns.length - 1];
    if (prev && Math.abs(prev.startBeat - p.segment.startBeat) < 0.03) {
      prev.items.push(p);
    } else {
      columns.push({
        startBeat: p.segment.startBeat,
        x: p.x,
        items: [p],
        stemUp: true,
        stemX: p.x,
        stemTipY: p.y,
        minY: p.y,
        maxY: p.y,
        flags: p.flags,
        isWhole: p.isWhole,
        isBeamed: false,
        hasArpeggioRoll: false,
        hasAccidental: false,
        trebleFingerY: 0,
        trebleLabelY: 0,
        bassFingerY: 0,
        bassLabelY: 0,
      });
    }
  }

  const midLineY =
    hand === 'right' ? TREBLE_TOP_Y + LINE_SPACING * 2 : BASS_TOP_Y + LINE_SPACING * 2;
  const STEM_LEN = 25;

  columns.forEach((col) => {
    for (let i = 1; i < col.items.length; i++) {
      if (
        col.items[i].diatonicIndex - col.items[i - 1].diatonicIndex === 1 &&
        col.items[i - 1].headOffsetX === 0
      ) {
        col.items[i].headOffsetX = 8.8;
      }
    }
    col.minY = Math.min(...col.items.map((it) => it.y));
    col.maxY = Math.max(...col.items.map((it) => it.y));
    const avgY = (col.minY + col.maxY) / 2;
    col.stemUp = avgY >= midLineY;
    col.stemX = col.stemUp ? col.x + 5.0 : col.x - 5.0;
    col.stemTipY = col.stemUp ? col.minY - STEM_LEN : col.maxY + STEM_LEN;
    col.isWhole = col.items.every((it) => it.isWhole);
    // Only assign beamable flags when the column contains no hollow (half/whole) noteheads
    const hasLongNote = col.items.some((it) => it.isHollow || it.flags === 0);
    col.flags = hasLongNote ? 0 : Math.max(...col.items.map((it) => it.flags));
    col.hasArpeggioRoll = col.items.length >= 2 && col.items.some((it) => it.segment.arpeggioRoll);
    col.hasAccidental = col.items.some((it) => Boolean(it.accidental));
  });

  const beamSegments: BeamGroupLayout[] = [];
  const beamBucketSize = beatsPerMeasure === 3 ? 1 : 2;
  let idx = 0;
  while (idx < columns.length) {
    if (columns[idx].flags > 0 && !columns[idx].isWhole) {
      const group: ChordColumn[] = [columns[idx]];
      const startBucket = Math.floor((columns[idx].startBeat - measureStartBeat + 0.001) / beamBucketSize);
      let j = idx + 1;
      while (j < columns.length) {
        const cand = columns[j];
        const candBucket = Math.floor((cand.startBeat - measureStartBeat + 0.001) / beamBucketSize);
        const prevCol = group[group.length - 1];
        const prevDur = Math.max(...prevCol.items.map((it) => it.segment.durationBeats));
        const gap = cand.startBeat - prevCol.startBeat;
        const maxGap = Math.max(0.62, prevDur + 0.06);
        if (cand.flags > 0 && !cand.isWhole && candBucket === startBucket && gap <= maxGap) {
          group.push(cand);
          j++;
        } else {
          break;
        }
      }
      if (group.length >= 2) {
        const upVotes = group.filter((g) => g.stemUp).length;
        const stemUp = upVotes >= group.length / 2;
        group.forEach((g) => {
          g.stemUp = stemUp;
          g.stemX = stemUp ? g.x + 5.0 : g.x - 5.0;
        });
        const extremeY = stemUp
          ? Math.min(...group.map((g) => g.minY)) - 24
          : Math.max(...group.map((g) => g.maxY)) + 24;
        const firstY = stemUp ? group[0].minY - 24 : group[0].maxY + 24;
        const lastY = stemUp
          ? group[group.length - 1].minY - 24
          : group[group.length - 1].maxY + 24;
        const rawSlope = Math.max(-6, Math.min(6, (lastY - firstY) * 0.32));
        const y1 = extremeY - (rawSlope > 0 ? rawSlope * 0.5 : 0);
        const y2 = y1 + rawSlope;

        const xStart = group[0].stemX;
        const xEnd = group[group.length - 1].stemX;
        group.forEach((g) => {
          const t = xEnd === xStart ? 0 : (g.stemX - xStart) / (xEnd - xStart);
          g.stemTipY = y1 + (y2 - y1) * t;
          g.isBeamed = true;
        });

        const subBeams = computeSubBeams(group, stemUp, xStart, xEnd, y1, y2);
        beamSegments.push({
          x1: xStart,
          x2: xEnd,
          stemUp,
          y1,
          y2,
          subBeams,
        });
      }
      idx = j;
    } else {
      idx++;
    }
  }

  let minColGap = 40;
  for (let ci = 1; ci < columns.length; ci++) {
    const gap = columns[ci].x - columns[ci - 1].x;
    if (gap < minColGap) minColGap = gap;
  }
  const labelFontSize = minColGap < 18 ? 6.6 : minColGap < 24 ? 7.3 : 8.0;

  const staffBottomDia = hand === 'right' ? 30 : 18;
  const staffTopDia = hand === 'right' ? 38 : 26;

  columns.forEach((col, cIdx) => {
    const highestPointY = col.stemUp && !col.isWhole ? Math.min(col.minY, col.stemTipY) : col.minY;
    const lowestPointY = !col.stemUp && !col.isWhole ? Math.max(col.maxY, col.stemTipY) : col.maxY;
    col.trebleFingerY = Math.max(22, Math.min(TREBLE_TOP_Y - 12, highestPointY - 11));
    col.trebleLabelY = Math.min(130, Math.max(TREBLE_BOTTOM_Y + 18, lowestPointY + 12));
    col.bassFingerY = Math.max(BASS_BOTTOM_Y + 14, lowestPointY + 11);
    col.bassLabelY = showFingerings ? col.bassFingerY + 14 : BASS_BOTTOM_Y + 17;

    const prevColX = cIdx > 0 ? columns[cIdx - 1].x : -999;
    const allowLabelHere = col.x - prevColX >= 14 && noteLabelMode !== 'none';

    for (const p of col.items) {
      const ledgers: number[] = [];
      if (p.diatonicIndex < staffBottomDia) {
        for (let d = staffBottomDia - 2; d >= Math.max(staffBottomDia - 12, p.diatonicIndex); d -= 2) {
          ledgers.push(diatonicToY(d, hand));
        }
      } else if (p.diatonicIndex > staffTopDia) {
        for (let d = staffTopDia + 2; d <= Math.min(staffTopDia + 12, p.diatonicIndex); d += 2) {
          ledgers.push(diatonicToY(d, hand));
        }
      }
      p.ledgers = ledgers;
      p.labelText = allowLabelHere && !p.segment.isContinuation
        ? noteLabelMode === 'pitch'
          ? midiToNoteName(p.note.midi, preferFlats)
          : noteLabelMode === 'solfege'
            ? midiToSolfege(p.note.midi, preferFlats)
            : noteLabelMode === 'jianpu'
              ? midiToJianpu(p.note.midi, preferFlats)
              : ''
        : '';
    }
  });

  return { hand, columns, beamSegments, labelFontSize };
}

/**
 * Memoized single Grand Staff system row with precomputed static engraving geometry.
 * - Mounted ONLY for systems inside the scroll viewport (±4 overscan).
 * - Never receives 30fps beat props; playhead glides independently at 60fps via SVG transform!
 * - When activeNoteIds updates, 100% of engraving geometry is reused from useMemo!
 */
const SystemRow = React.memo<SystemRowProps>(
  ({
    sysIdx,
    startMeasureIdx,
    barsInThisSystem,
    measuresPerLine,
    totalMeasures,
    beatsPerMeasure,
    keySignature,
    timeSignature,
    systemMeasuresSegments,
    preset,
    settings,
    activeMeasureIdx,
    waitingNoteIds,
    loopRange,
    onSeekBeat,
    onSelectLoopMeasure,
  }) => {
    const keyInfo = getKeySignatureInfo(keySignature);
    const keyCount = Math.abs(keyInfo.fifths);
    const isSharpKey = keyInfo.fifths > 0;
    const { clefAreaWidth, contentStartX, measureWidth, usableW, sysTop } = getSystemGeometry(
      sysIdx,
      keyCount,
      measuresPerLine
    );
    const systemEndX = contentStartX + measureWidth * barsInThisSystem;

    // Precompute ALL music engraving geometry + SVG tie arcs once per static score/settings change!
    const { precomputedBars, tieArcs } = useMemo<{
      precomputedBars: PrecomputedBar[];
      tieArcs: TieArc[];
    }>(() => {
      const bars: PrecomputedBar[] = [];
      const positionedBySourceId = new Map<
        string,
        Array<{ p: PositionedNote; stemUp: boolean; localBarIdx: number }>
      >();

      for (let localBarIdx = 0; localBarIdx < barsInThisSystem; localBarIdx++) {
        const mIdx = startMeasureIdx + localBarIdx;
        const measureNumber = mIdx + 1;
        const mx = contentStartX + localBarIdx * measureWidth;
        const measureStartBeat = mIdx * beatsPerMeasure;
        const isLastMeasure = mIdx === totalMeasures - 1;
        const barSegments = systemMeasuresSegments[localBarIdx] || [];

        const seenAcc = new Map<string, string>();
        const positioned: PositionedNote[] = barSegments.map((seg) => {
          const note = seg.note;
          const localBeat = Math.max(0, seg.startBeat - measureStartBeat);
          const frac = localBeat / beatsPerMeasure;
          const nx = mx + INNER_PAD_LEFT + frac * usableW;
          const sp = midiToStaffPitch(note.midi, keySignature);
          const ny = diatonicToY(sp.diatonicIndex, note.hand);

          const accKey = `${note.hand}-${sp.diatonicIndex}`;
          let displayAcc = sp.accidental;
          if (seg.isContinuation) {
            // Standard engraving rule: tied continuation across barline does not repeat the accidental
            displayAcc = '';
            if (sp.accidental) seenAcc.set(accKey, sp.accidental);
          } else if (seenAcc.get(accKey) === sp.accidental) {
            displayAcc = '';
          } else if (sp.accidental) {
            seenAcc.set(accKey, sp.accidental);
          }

          const glyph = classifyNoteDuration(seg.durationBeats);

          return {
            segment: seg,
            note,
            x: nx,
            y: ny,
            headOffsetX: 0,
            diatonicIndex: sp.diatonicIndex,
            accidental: displayAcc,
            isHollow: glyph.isHollow,
            isWhole: glyph.isWhole,
            isDotted: glyph.isDotted,
            flags: glyph.flags,
            ledgers: [],
            labelText: '',
          };
        });

        const rhLayout = buildHandLayout(
          positioned,
          'right',
          measureStartBeat,
          beatsPerMeasure,
          settings.showFingerings,
          settings.noteLabelMode,
          keyInfo.preferFlats
        );
        const lhLayout = buildHandLayout(
          positioned,
          'left',
          measureStartBeat,
          beatsPerMeasure,
          settings.showFingerings,
          settings.noteLabelMode,
          keyInfo.preferFlats
        );

        for (const handLayout of [rhLayout, lhLayout]) {
          for (const col of handLayout.columns) {
            for (const p of col.items) {
              if (p.segment.tieToNext || p.segment.tieFromPrev) {
                const arr = positionedBySourceId.get(p.segment.sourceNoteId) ?? [];
                arr.push({ p, stemUp: col.stemUp, localBarIdx });
                positionedBySourceId.set(p.segment.sourceNoteId, arr);
              }
            }
          }
        }

        bars.push({
          mIdx,
          measureNumber,
          mx,
          measureStartBeat,
          isLastMeasure,
          hands: [rhLayout, lhLayout],
        });
      }

      // Compute graceful SVG tie arcs (intra-bar, cross-barline, and cross-system half-ties!)
      const arcs: TieArc[] = [];
      positionedBySourceId.forEach((chain, srcId) => {
        chain.sort((a, b) => a.p.segment.startBeat - b.p.segment.startBeat);
        for (let i = 0; i < chain.length; i++) {
          const cur = chain[i];
          const nx1 = cur.p.x + cur.p.headOffsetX;
          const ny1 = cur.p.y;
          const curveUp = !cur.stemUp;

          // Incoming cross-system half-tie at start of this system
          if (i === 0 && cur.p.segment.tieFromPrev) {
            arcs.push({
              id: `tie-in-${srcId}-${cur.p.segment.segmentId}`,
              hand: cur.p.note.hand,
              x1: Math.max(contentStartX + 4, nx1 - 17),
              y1: ny1,
              x2: nx1 - 5.5,
              y2: ny1,
              curveUp,
              isPartialEntry: true,
            });
          }

          if (cur.p.segment.tieToNext) {
            const next = chain[i + 1];
            if (next) {
              const nx2 = next.p.x + next.p.headOffsetX;
              const ny2 = next.p.y;
              arcs.push({
                id: `tie-${srcId}-${cur.p.segment.segmentId}`,
                hand: cur.p.note.hand,
                x1: nx1 + 5.5,
                y1: ny1,
                x2: nx2 - 5.5,
                y2: ny2,
                curveUp,
              });
            } else {
              // Outgoing cross-system half-tie at right end of this system
              arcs.push({
                id: `tie-out-${srcId}-${cur.p.segment.segmentId}`,
                hand: cur.p.note.hand,
                x1: nx1 + 5.5,
                y1: ny1,
                x2: Math.min(systemEndX - 3, nx1 + 18),
                y2: ny1,
                curveUp,
                isPartialExit: true,
              });
            }
          }
        }
      });

      return { precomputedBars: bars, tieArcs: arcs };
    }, [
      barsInThisSystem,
      startMeasureIdx,
      contentStartX,
      measureWidth,
      usableW,
      systemEndX,
      beatsPerMeasure,
      totalMeasures,
      systemMeasuresSegments,
      keySignature,
      keyInfo.preferFlats,
      settings.showFingerings,
      settings.noteLabelMode,
    ]);

    const getNoteColor = (note: ScoreNote, isWaiting: boolean) => {
      if (isWaiting) return preset.guideColor;
      if (settings.noteheadStyle === 'hand-coded') {
        return note.hand === 'right' ? preset.rhColor : preset.lhColor;
      }
      if (settings.noteheadStyle === 'pitch-rainbow') {
        return PITCH_RAINBOW_COLORS[((note.midi % 12) + 12) % 12];
      }
      return preset.inkPrimary;
    };

    return (
      <g transform={`translate(0, ${sysTop})`} data-system-index={sysIdx}>
        {/* Grand Staff Curly Brace */}
        <path
          d={`M ${LEFT_MARGIN - 3} ${TREBLE_TOP_Y}
              C ${LEFT_MARGIN - 16} ${TREBLE_TOP_Y + 24}, ${LEFT_MARGIN - 6} ${(TREBLE_BOTTOM_Y + BASS_TOP_Y) / 2 - 14}, ${LEFT_MARGIN - 17} ${(TREBLE_BOTTOM_Y + BASS_TOP_Y) / 2}
              C ${LEFT_MARGIN - 6} ${(TREBLE_BOTTOM_Y + BASS_TOP_Y) / 2 + 14}, ${LEFT_MARGIN - 16} ${BASS_BOTTOM_Y - 24}, ${LEFT_MARGIN - 3} ${BASS_BOTTOM_Y}`}
          fill="none"
          stroke={preset.barLine}
          strokeWidth="2.0"
          strokeLinecap="round"
        />

        {/* Left connecting vertical barline */}
        <line
          x1={LEFT_MARGIN}
          y1={TREBLE_TOP_Y}
          x2={LEFT_MARGIN}
          y2={BASS_BOTTOM_Y}
          stroke={preset.barLine}
          strokeWidth="1.5"
        />

        {/* 5 Treble & 5 Bass Staff Lines */}
        {[0, 1, 2, 3, 4].map((lineIdx) => (
          <React.Fragment key={`lines-${lineIdx}`}>
            <line
              x1={LEFT_MARGIN}
              y1={TREBLE_TOP_Y + lineIdx * LINE_SPACING}
              x2={systemEndX}
              y2={TREBLE_TOP_Y + lineIdx * LINE_SPACING}
              stroke={preset.staffLine}
              strokeWidth="1"
            />
            <line
              x1={LEFT_MARGIN}
              y1={BASS_TOP_Y + lineIdx * LINE_SPACING}
              x2={systemEndX}
              y2={BASS_TOP_Y + lineIdx * LINE_SPACING}
              stroke={preset.staffLine}
              strokeWidth="1"
            />
          </React.Fragment>
        ))}

        {/* Clefs */}
        <TrebleClefGlyph x={LEFT_MARGIN + 8} y={TREBLE_TOP_Y + 3} color={preset.inkPrimary} />
        <BassClefGlyph x={LEFT_MARGIN + 9} y={BASS_TOP_Y + 2} color={preset.inkPrimary} />

        {/* Key Signature Accidentals */}
        {Array.from({ length: keyCount }).map((__, kIdx) => {
          const kx = LEFT_MARGIN + 42 + kIdx * 9.5;
          const tDiatonic = isSharpKey ? TREBLE_SHARP_DIATONIC[kIdx] : TREBLE_FLAT_DIATONIC[kIdx];
          const bDiatonic = isSharpKey ? BASS_SHARP_DIATONIC[kIdx] : BASS_FLAT_DIATONIC[kIdx];
          return (
            <g key={`ks-${kIdx}`}>
              {isSharpKey ? (
                <>
                  <SharpGlyph x={kx} y={diatonicToY(tDiatonic, 'right')} color={preset.inkPrimary} scale={0.82} />
                  <SharpGlyph x={kx} y={diatonicToY(bDiatonic, 'left')} color={preset.inkPrimary} scale={0.82} />
                </>
              ) : (
                <>
                  <FlatGlyph x={kx} y={diatonicToY(tDiatonic, 'right')} color={preset.inkPrimary} scale={0.82} />
                  <FlatGlyph x={kx} y={diatonicToY(bDiatonic, 'left')} color={preset.inkPrimary} scale={0.82} />
                </>
              )}
            </g>
          );
        })}

        {/* Time Signature (first system only) */}
        {sysIdx === 0 && (
          <g fill={preset.inkPrimary} fontFamily={preset.titleFont} fontWeight="700" fontSize="18" textAnchor="middle">
            <text x={LEFT_MARGIN + clefAreaWidth + 10} y={TREBLE_TOP_Y + 15}>
              {timeSignature[0]}
            </text>
            <text x={LEFT_MARGIN + clefAreaWidth + 10} y={TREBLE_TOP_Y + 32}>
              {timeSignature[1]}
            </text>
            <text x={LEFT_MARGIN + clefAreaWidth + 10} y={BASS_TOP_Y + 15}>
              {timeSignature[0]}
            </text>
            <text x={LEFT_MARGIN + clefAreaWidth + 10} y={BASS_TOP_Y + 32}>
              {timeSignature[1]}
            </text>
          </g>
        )}

        {/* Precomputed Measures */}
        {precomputedBars.map((bar) => {
          const { mIdx, measureNumber, mx, measureStartBeat, isLastMeasure, hands } = bar;
          const isInLoop =
            loopRange.enabled &&
            measureNumber >= loopRange.startMeasure &&
            measureNumber <= loopRange.endMeasure;
          const isActiveMeasure = mIdx === activeMeasureIdx;

          return (
            <g key={`bar-${mIdx}`}>
              <rect
                x={mx}
                y={22}
                width={measureWidth}
                height={BASS_BOTTOM_Y - 12}
                rx="6"
                fill={isInLoop ? preset.loopFill : 'transparent'}
                stroke={isInLoop ? preset.loopBorder : 'transparent'}
                strokeDasharray={isInLoop ? '4 3' : undefined}
                className="cursor-pointer hover:fill-current/5"
                onClick={(e) => {
                  if (e.shiftKey) {
                    onSelectLoopMeasure(measureNumber, true);
                  } else {
                    onSeekBeat(measureStartBeat);
                  }
                }}
              />

              {/* Lane 0: Isolated Measure Number */}
              {settings.showMeasureNumbers && (
                <g transform={`translate(${mx + 4}, 6)`}>
                  {isActiveMeasure && (
                    <rect
                      x="-2"
                      y="-2"
                      width={measureNumber >= 100 ? 25 : measureNumber >= 10 ? 20 : 15}
                      height="14"
                      rx="4"
                      fill={preset.accentSoft}
                      stroke={preset.accent}
                      strokeWidth="0.6"
                    />
                  )}
                  <text
                    x={measureNumber >= 100 ? 10.5 : measureNumber >= 10 ? 8 : 5.5}
                    y="8.5"
                    textAnchor="middle"
                    fontSize="9.5"
                    fontFamily="var(--font-mono)"
                    fontWeight={isActiveMeasure ? '700' : '500'}
                    fill={isActiveMeasure ? preset.accent : preset.inkSecondary}
                    opacity={isActiveMeasure ? 1 : 0.72}
                  >
                    {measureNumber}
                  </text>
                </g>
              )}

              {loopRange.enabled && measureNumber === loopRange.startMeasure && (
                <g transform={`translate(${mx + 30}, 4)`}>
                  <rect width="16" height="13" rx="3.5" fill={preset.accent} />
                  <text x="8" y="9.5" textAnchor="middle" fontSize="8.5" fontWeight="700" fill={preset.accentContrast}>
                    A
                  </text>
                </g>
              )}
              {loopRange.enabled && measureNumber === loopRange.endMeasure && (
                <g transform={`translate(${mx + measureWidth - 20}, 4)`}>
                  <rect width="16" height="13" rx="3.5" fill={preset.accent} />
                  <text x="8" y="9.5" textAnchor="middle" fontSize="8.5" fontWeight="700" fill={preset.accentContrast}>
                    B
                  </text>
                </g>
              )}

              {/* Treble & Bass Engraved Notes (ZERO SVG Gaussian Blur filters!) */}
              {hands.map((handData) => {
                const { hand, columns, beamSegments, labelFontSize } = handData;
                const beamColor =
                  settings.noteheadStyle === 'hand-coded'
                    ? hand === 'right'
                      ? preset.rhColor
                      : preset.lhColor
                    : preset.inkPrimary;

                return (
                  <g key={`hand-${mIdx}-${hand}`}>
                    {beamSegments.map((seg, bIdx) => (
                      <g key={`beam-${bIdx}`}>
                        {/* Primary 8th-note beam */}
                        <polygon
                          points={`${seg.x1},${seg.y1} ${seg.x2},${seg.y2} ${seg.x2},${seg.y2 + (seg.stemUp ? 3.2 : -3.2)} ${seg.x1},${seg.y1 + (seg.stemUp ? 3.2 : -3.2)}`}
                          fill={beamColor}
                          opacity={0.92}
                        />
                        {/* Secondary (16th) & Tertiary (32nd) full sub-beams & partial beamlets */}
                        {seg.subBeams.map((sub, sIdx) => {
                          const lvlOffset = (sub.level - 1) * (sub.stemUp ? 4.8 : -4.8);
                          const thick = sub.stemUp ? 2.9 : -2.9;
                          return (
                            <polygon
                              key={`sub-${sIdx}`}
                              points={`${sub.x1},${sub.y1 + lvlOffset} ${sub.x2},${sub.y2 + lvlOffset} ${sub.x2},${sub.y2 + lvlOffset + thick} ${sub.x1},${sub.y1 + lvlOffset + thick}`}
                              fill={beamColor}
                              opacity={0.88}
                            />
                          );
                        })}
                      </g>
                    ))}

                    {columns.map((col, cIdx) => {
                      const colWaiting =
                        waitingNoteIds.size > 0 &&
                        col.items.some((it) => !it.segment.isContinuation && waitingNoteIds.has(it.segment.sourceNoteId));
                      const stemColor = getNoteColor(col.items[0].note, colWaiting);

                      return (
                        <g key={`col-${cIdx}`}>
                          {/* Classic vertical wavy arpeggio roll glyph for rolled chords */}
                          {col.hasArpeggioRoll && (
                            <ArpeggioRollGlyph
                              x={col.x - (col.hasAccidental ? 18.5 : 10.5)}
                              minY={col.minY}
                              maxY={col.maxY}
                              color={stemColor}
                            />
                          )}

                          {!col.isWhole && (
                            <>
                              <line
                                x1={col.stemX}
                                y1={col.stemUp ? col.maxY - 1 : col.minY + 1}
                                x2={col.stemX}
                                y2={col.stemTipY}
                                stroke={stemColor}
                                strokeWidth={1.2}
                              />
                              {!col.isBeamed && col.flags > 0 && (
                                <g fill="none" stroke={stemColor} strokeWidth="1.7" strokeLinecap="round">
                                  {col.stemUp ? (
                                    <>
                                      <path
                                        d={`M ${col.stemX} ${col.stemTipY} C ${col.stemX + 6} ${col.stemTipY + 4}, ${col.stemX + 8.5} ${col.stemTipY + 11}, ${col.stemX + 4} ${col.stemTipY + 16}`}
                                      />
                                      {col.flags >= 2 && (
                                        <path
                                          d={`M ${col.stemX} ${col.stemTipY + 5.2} C ${col.stemX + 6} ${col.stemTipY + 9.2}, ${col.stemX + 8} ${col.stemTipY + 15.2}, ${col.stemX + 3.8} ${col.stemTipY + 19.8}`}
                                        />
                                      )}
                                      {col.flags >= 3 && (
                                        <path
                                          d={`M ${col.stemX} ${col.stemTipY + 10.2} C ${col.stemX + 6} ${col.stemTipY + 14.2}, ${col.stemX + 7.6} ${col.stemTipY + 19.5}, ${col.stemX + 3.6} ${col.stemTipY + 23.6}`}
                                        />
                                      )}
                                    </>
                                  ) : (
                                    <>
                                      <path
                                        d={`M ${col.stemX} ${col.stemTipY} C ${col.stemX + 6} ${col.stemTipY - 4}, ${col.stemX + 8.5} ${col.stemTipY - 11}, ${col.stemX + 4} ${col.stemTipY - 16}`}
                                      />
                                      {col.flags >= 2 && (
                                        <path
                                          d={`M ${col.stemX} ${col.stemTipY - 5.2} C ${col.stemX + 6} ${col.stemTipY - 9.2}, ${col.stemX + 8} ${col.stemTipY - 15.2}, ${col.stemX + 3.8} ${col.stemTipY - 19.8}`}
                                        />
                                      )}
                                      {col.flags >= 3 && (
                                        <path
                                          d={`M ${col.stemX} ${col.stemTipY - 10.2} C ${col.stemX + 6} ${col.stemTipY - 14.2}, ${col.stemX + 7.6} ${col.stemTipY - 19.5}, ${col.stemX + 3.6} ${col.stemTipY - 23.6}`}
                                        />
                                      )}
                                    </>
                                  )}
                                </g>
                              )}
                            </>
                          )}

                          {col.items.map((p, nIdx) => {
                            const nx = p.x + p.headOffsetX;
                            const isWaiting =
                              !p.segment.isContinuation &&
                              waitingNoteIds.size > 0 &&
                              waitingNoteIds.has(p.segment.sourceNoteId);
                            const color = getNoteColor(p.note, isWaiting);

                            return (
                              <g key={p.segment.segmentId}>
                                {p.ledgers.map((ly, lIdx) => (
                                  <line
                                    key={`led-${lIdx}`}
                                    x1={nx - 9.2}
                                    y1={ly}
                                    x2={nx + 9.2}
                                    y2={ly}
                                    stroke={preset.barLine}
                                    strokeWidth="1.0"
                                  />
                                ))}

                                {isWaiting && (
                                  <g className="pointer-events-none">
                                    <circle cx={nx} cy={p.y} r="12" fill={preset.guideColor} opacity="0.16" />
                                    <circle
                                      cx={nx}
                                      cy={p.y}
                                      r="9.2"
                                      fill="none"
                                      stroke={preset.guideColor}
                                      strokeWidth="1.6"
                                      strokeDasharray="3 2"
                                    />
                                  </g>
                                )}

                                {p.accidental && (
                                  <AccidentalVector acc={p.accidental} x={p.x - 11.2} y={p.y} color={color} scale={0.78} />
                                )}

                                {settings.noteheadStyle === 'petal' ? (
                                  <path
                                    d={`M ${nx - 6.0} ${p.y} Q ${nx} ${p.y - 5.0} ${nx + 6.0} ${p.y} Q ${nx} ${p.y + 5.0} ${nx - 6.0} ${p.y} Z`}
                                    transform={`rotate(-18 ${nx} ${p.y})`}
                                    fill={p.isHollow ? preset.paperBg : color}
                                    stroke={color}
                                    strokeWidth={p.isHollow ? 1.8 : 1}
                                  />
                                ) : (
                                  <ellipse
                                    cx={nx}
                                    cy={p.y}
                                    rx={p.isWhole ? 6.2 : 5.2}
                                    ry={3.8}
                                    transform={p.isWhole ? undefined : `rotate(-20 ${nx} ${p.y})`}
                                    fill={p.isHollow ? preset.paperBg : color}
                                    stroke={color}
                                    strokeWidth={p.isHollow ? 1.8 : 0.7}
                                  />
                                )}

                                {p.isDotted && <circle cx={nx + 9.0} cy={p.y - 1.5} r="1.7" fill={color} />}

                                {settings.showFingerings &&
                                  !p.segment.isContinuation &&
                                  p.note.finger &&
                                  ((hand === 'right' && nIdx === col.items.length - 1) ||
                                    (hand === 'left' && nIdx === 0)) && (
                                    <g transform={`translate(${p.x}, ${hand === 'right' ? col.trebleFingerY : col.bassFingerY})`}>
                                      <circle
                                        r="5.8"
                                        fill={isWaiting ? color : preset.paperBg}
                                        stroke={color}
                                        strokeWidth={isWaiting ? '1.1' : '0.85'}
                                      />
                                      <text
                                        y="2.9"
                                        textAnchor="middle"
                                        fontSize="8"
                                        fontWeight="700"
                                        fontFamily="var(--font-mono)"
                                        fill={isWaiting ? '#FFFFFF' : color}
                                      >
                                        {p.note.finger}
                                      </text>
                                    </g>
                                  )}

                                {p.labelText &&
                                  ((hand === 'right' && nIdx === col.items.length - 1) ||
                                    (hand === 'left' && nIdx === 0)) && (
                                    <text
                                      x={p.x}
                                      y={hand === 'right' ? col.trebleLabelY : col.bassLabelY}
                                      textAnchor="middle"
                                      fontSize={labelFontSize}
                                      fontWeight="500"
                                      fontFamily="var(--font-mono)"
                                      fill={preset.inkSecondary}
                                      stroke={preset.paperBg}
                                      strokeWidth="2.5"
                                      paintOrder="stroke"
                                      opacity={0.85}
                                    >
                                      {p.labelText}
                                    </text>
                                  )}

                                {settings.showDynamics && !p.segment.isContinuation && p.note.dynamic && (
                                  <text
                                    x={p.x}
                                    y={142}
                                    textAnchor="middle"
                                    fontSize="13"
                                    fontWeight="700"
                                    fontStyle="italic"
                                    fontFamily={preset.titleFont}
                                    fill={preset.accent}
                                    stroke={preset.paperBg}
                                    strokeWidth="3.5"
                                    paintOrder="stroke"
                                  >
                                    {p.note.dynamic}
                                  </text>
                                )}

                                {settings.showDynamics && !p.segment.isContinuation && p.note.pedal === 'down' && (
                                  <text
                                    x={p.x}
                                    y={Math.max(242, col.bassLabelY + 13)}
                                    textAnchor="middle"
                                    fontSize="9.2"
                                    fontStyle="italic"
                                    fontFamily={preset.titleFont}
                                    fill={preset.inkSecondary}
                                    opacity="0.78"
                                  >
                                    Ped.
                                  </text>
                                )}
                              </g>
                            );
                          })}
                        </g>
                      );
                    })}
                  </g>
                );
              })}

              {isLastMeasure ? (
                <g>
                  <line
                    x1={mx + measureWidth - 5}
                    y1={TREBLE_TOP_Y}
                    x2={mx + measureWidth - 5}
                    y2={BASS_BOTTOM_Y}
                    stroke={preset.barLine}
                    strokeWidth="1.2"
                  />
                  <line
                    x1={mx + measureWidth}
                    y1={TREBLE_TOP_Y}
                    x2={mx + measureWidth}
                    y2={BASS_BOTTOM_Y}
                    stroke={preset.inkPrimary}
                    strokeWidth="3.2"
                  />
                </g>
              ) : (
                <line
                  x1={mx + measureWidth}
                  y1={TREBLE_TOP_Y}
                  x2={mx + measureWidth}
                  y2={BASS_BOTTOM_Y}
                  stroke={preset.barLine}
                  strokeWidth="1.15"
                />
              )}
            </g>
          );
        })}

        {/* Curved Engraving Tie Arcs (intra-bar, cross-barline, and cross-system half-ties) */}
        {tieArcs.length > 0 && (
          <g className="pointer-events-none" fill="none">
            {tieArcs.map((arc) => {
              const tieColor =
                settings.noteheadStyle === 'hand-coded'
                  ? arc.hand === 'right'
                    ? preset.rhColor
                    : preset.lhColor
                  : preset.inkPrimary;
              const yOffset = arc.curveUp ? -4.2 : 4.2;
              const archDepth = arc.curveUp
                ? -Math.min(11, Math.max(6.5, (arc.x2 - arc.x1) * 0.16))
                : Math.min(11, Math.max(6.5, (arc.x2 - arc.x1) * 0.16));
              const yStart = arc.y1 + yOffset;
              const yEnd = arc.y2 + yOffset;
              const cx = (arc.x1 + arc.x2) * 0.5;
              const cy = (yStart + yEnd) * 0.5 + archDepth;
              return (
                <path
                  key={arc.id}
                  d={`M ${arc.x1.toFixed(1)} ${yStart.toFixed(1)} Q ${cx.toFixed(1)} ${cy.toFixed(1)}, ${arc.x2.toFixed(1)} ${yEnd.toFixed(1)}`}
                  stroke={tieColor}
                  strokeWidth="1.45"
                  strokeLinecap="round"
                  opacity="0.88"
                />
              );
            })}
          </g>
        )}
      </g>
    );
  }
);

export const SheetMusicView: React.FC<SheetMusicViewProps> = React.memo(({
  score,
  preset,
  settings,
  currentBeat,
  beatRef,
  isPlaying,
  waitingNoteIds,
  loopRange,
  onSeekBeat,
  onSelectLoopMeasure,
  onStartSlowPractice,
}) => {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const svgWrapperRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const playheadGroupRef = useRef<SVGGElement>(null);
  const activeSlotRefs = useRef<Array<SVGGElement | null>>([]);
  const [showTipsPopover, setShowTipsPopover] = useState(false);
  const [tipIndex, setTipIndex] = useState(0);

  const tips = score.practiceTips.length > 0 ? score.practiceTips : [score.description];
  const currentTip = tips[tipIndex % tips.length];

  useEffect(() => {
    setTipIndex(0);
    setShowTipsPopover(false);
  }, [score.id]);

  const beatsPerMeasure = getBeatsPerMeasure(score.timeSignature);
  const totalMeasures = Math.max(1, Math.ceil(score.totalBeats / beatsPerMeasure));
  const keyInfo = getKeySignatureInfo(score.keySignature);
  const keyCount = Math.abs(keyInfo.fifths);

  const measuresPerLine = useMemo(() => {
    if (settings.measuresPerLine !== 'auto') return settings.measuresPerLine;
    const totalCount = score.notes.length || score.noteCount || 0;
    const avgNotesPerBar = totalCount / totalMeasures;
    if (avgNotesPerBar >= 15) return 2;
    if (avgNotesPerBar >= 8.5) return 3;
    return 4;
  }, [settings.measuresPerLine, score.notes.length, score.noteCount, totalMeasures]);

  const numSystems = Math.ceil(totalMeasures / measuresPerLine);
  const totalSvgHeight = numSystems * SYSTEM_HEIGHT + 24;

  const systemSegmentsList = useMemo(() => {
    const byMeasure = buildEngravedMeasures(score.notes, totalMeasures, beatsPerMeasure);
    const systems: EngravedNoteSegment[][][] = [];
    for (let s = 0; s < numSystems; s++) {
      const startM = s * measuresPerLine;
      const endM = Math.min(totalMeasures, startM + measuresPerLine);
      systems.push(byMeasure.slice(startM, endM));
    }
    return systems;
  }, [score.notes, totalMeasures, beatsPerMeasure, numSystems, measuresPerLine]);

  // Precompute exact SVG coordinates of every engraved primary notehead once per score/layout for ZERO-React-render 60fps glow!
  const noteSvgCoords = useMemo(() => {
    const map = new Map<
      string,
      { x: number; y: number; hand: 'right' | 'left'; isWhole: boolean; isHollow: boolean }
    >();
    for (let s = 0; s < systemSegmentsList.length; s++) {
      const sysMeasures = systemSegmentsList[s];
      const { contentStartX, measureWidth, usableW, sysTop } = getSystemGeometry(
        s,
        keyCount,
        measuresPerLine
      );
      for (let localBarIdx = 0; localBarIdx < sysMeasures.length; localBarIdx++) {
        const mIdx = s * measuresPerLine + localBarIdx;
        const mx = contentStartX + localBarIdx * measureWidth;
        const measureStartBeat = mIdx * beatsPerMeasure;
        const barSegs = sysMeasures[localBarIdx];

        for (const hand of ['right', 'left'] as const) {
          const items = barSegs
            .filter((seg) => seg.note.hand === hand)
            .map((seg) => {
              const localBeat = Math.max(0, seg.startBeat - measureStartBeat);
              const sp = midiToStaffPitch(seg.note.midi, score.keySignature);
              return {
                seg,
                x: mx + INNER_PAD_LEFT + (localBeat / beatsPerMeasure) * usableW,
                y: sysTop + diatonicToY(sp.diatonicIndex, hand),
                dia: sp.diatonicIndex,
                offsetX: 0,
              };
            })
            .sort((a, b) => a.seg.startBeat - b.seg.startBeat || a.seg.note.midi - b.seg.note.midi);

          // Mirror exact 2nd-interval chord head offset (+8.8px) so highlights align 1:1 with engraved notes
          let colStart = 0;
          while (colStart < items.length) {
            let colEnd = colStart + 1;
            while (
              colEnd < items.length &&
              Math.abs(items[colEnd].seg.startBeat - items[colStart].seg.startBeat) < 0.03
            ) {
              if (
                items[colEnd].dia - items[colEnd - 1].dia === 1 &&
                items[colEnd - 1].offsetX === 0
              ) {
                items[colEnd].offsetX = 8.8;
              }
              colEnd++;
            }
            for (let k = colStart; k < colEnd; k++) {
              const it = items[k];
              if (!it.seg.isContinuation) {
                const glyph = classifyNoteDuration(it.seg.durationBeats);
                map.set(it.seg.sourceNoteId, {
                  x: it.x + it.offsetX,
                  y: it.y,
                  hand,
                  isWhole: glyph.isWhole,
                  isHollow: glyph.isHollow,
                });
              }
            }
            colStart = colEnd;
          }
        }
      }
    }
    return map;
  }, [systemSegmentsList, keyCount, measuresPerLine, beatsPerMeasure, score.keySignature]);

  // Subscribe imperatively to liveVisualBus -> ZERO React renders in SheetMusicView/SystemRow during playback!
  const syncActiveHighlightPool = useCallback(
    (activeIds: Set<string>) => {
      const slots = activeSlotRefs.current;
      let slotIdx = 0;
      if (activeIds.size > 0) {
        activeIds.forEach((id) => {
          if (slotIdx >= ACTIVE_HIGHLIGHT_POOL) return;
          const coord = noteSvgCoords.get(id);
          const g = slots[slotIdx];
          if (!coord || !g) return;
          const color = coord.hand === 'right' ? preset.rhColor : preset.lhColor;
          const auraFill =
            coord.hand === 'right' ? 'url(#cadenza-note-aura-rh)' : 'url(#cadenza-note-aura-lh)';
          g.setAttribute('transform', `translate(${coord.x.toFixed(2)}, ${coord.y.toFixed(2)})`);
          g.style.display = '';
          const aura = g.childNodes[0] as SVGCircleElement | undefined;
          const ring = g.childNodes[1] as SVGCircleElement | undefined;
          const head = g.childNodes[2] as SVGEllipseElement | undefined;
          if (aura) aura.setAttribute('fill', auraFill);
          if (ring) ring.setAttribute('stroke', color);
          if (head) {
            head.setAttribute('rx', coord.isWhole ? '6.2' : '5.2');
            head.setAttribute('fill', coord.isHollow ? preset.paperBg : color);
            head.setAttribute('stroke', color);
            head.setAttribute('stroke-width', coord.isHollow ? '1.8' : '0.8');
            head.setAttribute('transform', coord.isWhole ? '' : 'rotate(-20)');
          }
          slotIdx++;
        });
      }
      for (let i = slotIdx; i < ACTIVE_HIGHLIGHT_POOL; i++) {
        const g = slots[i];
        if (g && g.style.display !== 'none') {
          g.style.display = 'none';
        }
      }
    },
    [noteSvgCoords, preset.rhColor, preset.lhColor, preset.paperBg]
  );

  useLayoutEffect(() => {
    syncActiveHighlightPool(liveVisualBus.getSnapshot().activeNoteIds);
    return liveVisualBus.subscribe((snap) => {
      syncActiveHighlightPool(snap.activeNoteIds);
    });
  }, [syncActiveHighlightPool]);

  // Active measure & system indices (change only ~0.5Hz via startTransition -> never blocks paint frames!)
  const initialMeasureIdx = Math.min(
    totalMeasures - 1,
    Math.max(0, Math.floor((currentBeat + 0.001) / beatsPerMeasure))
  );
  const [activeMeasureIdx, setActiveMeasureIdx] = useState(initialMeasureIdx);
  const activeSystemIdx = Math.floor(activeMeasureIdx / measuresPerLine);
  const activeMeasureIdxRef = useRef(initialMeasureIdx);
  const lastScrolledSystemRef = useRef(-1);

  // Sync activeMeasureIdx when paused/seeking/switching score
  useEffect(() => {
    const mIdx = Math.min(
      totalMeasures - 1,
      Math.max(0, Math.floor(((isPlaying && beatRef ? beatRef.current : currentBeat) + 0.001) / beatsPerMeasure))
    );
    activeMeasureIdxRef.current = mIdx;
    setActiveMeasureIdx(mIdx);
    if (!isPlaying && currentBeat === 0) {
      lastScrolledSystemRef.current = -1;
      scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [currentBeat, isPlaying, beatRef, beatsPerMeasure, totalMeasures, score.id]);

  // Viewport virtualization state: generous pre-warm overscan (-5 / +7) + hysteresis + startTransition!
  const [visibleRange, setVisibleRange] = useState<{ start: number; end: number }>({
    start: 0,
    end: Math.min(numSystems - 1, 14),
  });
  const [isExportingSvg, setIsExportingSvg] = useState(false);
  const layoutMetricsRef = useRef({ svgOffsetTop: 180, pxPerSystem: SYSTEM_HEIGHT });

  const recomputeVisibleRange = useCallback(() => {
    const scroller = scrollContainerRef.current;
    const svgEl = svgRef.current;
    const wrapperEl = svgWrapperRef.current;
    if (!scroller) return;

    const svgWidth = svgEl ? svgEl.clientWidth : scroller.clientWidth - 48;
    const scale = svgWidth > 100 ? svgWidth / SVG_WIDTH : 1;
    const pxPerSystem = Math.max(80, SYSTEM_HEIGHT * scale);
    const svgOffsetTop = wrapperEl ? wrapperEl.offsetTop : 180;
    layoutMetricsRef.current = { svgOffsetTop, pxPerSystem };

    const scrollTop = scroller.scrollTop;
    const viewH = scroller.clientHeight || 600;
    const relTop = Math.max(0, scrollTop - svgOffsetTop);
    const visFirst = Math.floor(relTop / pxPerSystem);
    const visLast = Math.ceil((relTop + viewH) / pxPerSystem);
    const nextStart = Math.max(0, visFirst - 5);
    const nextEnd = Math.min(numSystems - 1, visLast + 7);

    // 2-system hysteresis + React.startTransition: avoids synchronous SVG mounts during smooth scroll!
    startTransition(() => {
      setVisibleRange((prev) => {
        const coveredTop = prev.start <= Math.max(0, visFirst - 2);
        const coveredBot = prev.end >= Math.min(numSystems - 1, visLast + 3);
        const notTooWide = prev.end - prev.start <= (nextEnd - nextStart) + 6;
        if (coveredTop && coveredBot && notTooWide && prev.end <= numSystems - 1) {
          return prev;
        }
        return { start: nextStart, end: nextEnd };
      });
    });
  }, [numSystems]);

  useEffect(() => {
    recomputeVisibleRange();
    const scroller = scrollContainerRef.current;
    if (!scroller) return;

    let scrollRaf = 0;
    const onScroll = () => {
      if (scrollRaf) return;
      scrollRaf = requestAnimationFrame(() => {
        scrollRaf = 0;
        recomputeVisibleRange();
      });
    };

    scroller.addEventListener('scroll', onScroll, { passive: true });
    const ro = new ResizeObserver(() => recomputeVisibleRange());
    ro.observe(scroller);
    if (svgWrapperRef.current) ro.observe(svgWrapperRef.current);

    return () => {
      scroller.removeEventListener('scroll', onScroll);
      ro.disconnect();
      if (scrollRaf) cancelAnimationFrame(scrollRaf);
    };
  }, [recomputeVisibleRange, score.id, score.notes.length, settings.zoom, settings.showArtworkVignette]);

  // Smooth auto-scroll strictly when entering a new system (computed arithmetically -> ZERO DOM querySelector!)
  useEffect(() => {
    if (!isPlaying && currentBeat === 0) return;
    if (activeSystemIdx !== lastScrolledSystemRef.current && scrollContainerRef.current) {
      lastScrolledSystemRef.current = activeSystemIdx;
      const scroller = scrollContainerRef.current;
      const { svgOffsetTop, pxPerSystem } = layoutMetricsRef.current;
      const targetTop = Math.max(
        0,
        svgOffsetTop + activeSystemIdx * pxPerSystem - scroller.clientHeight * 0.36
      );
      scroller.scrollTo({ top: targetTop, behavior: 'smooth' });
    }
  }, [activeSystemIdx, isPlaying, currentBeat]);

  // Imperative 60fps Silk-Needle Playhead Updater (ZERO React re-renders while gliding!)
  const positionPlayhead = useCallback(
    (beat: number) => {
      const group = playheadGroupRef.current;
      if (!group) return;
      const clampedBeat = Math.max(0, Math.min(score.totalBeats, beat));
      const mIdx = Math.min(
        totalMeasures - 1,
        Math.max(0, Math.floor((clampedBeat + 0.001) / beatsPerMeasure))
      );
      const sysIdx = Math.floor(mIdx / measuresPerLine);
      const localBarIdx = mIdx - sysIdx * measuresPerLine;
      const { contentStartX, measureWidth, usableW, sysTop } = getSystemGeometry(
        sysIdx,
        keyCount,
        measuresPerLine
      );
      const measureStartBeat = mIdx * beatsPerMeasure;
      const localFrac = Math.max(0, Math.min(1, (clampedBeat - measureStartBeat) / beatsPerMeasure));
      const playheadX = contentStartX + localBarIdx * measureWidth + INNER_PAD_LEFT + localFrac * usableW;

      group.setAttribute('transform', `translate(${playheadX.toFixed(2)}, ${sysTop})`);

      if (mIdx !== activeMeasureIdxRef.current) {
        activeMeasureIdxRef.current = mIdx;
        startTransition(() => setActiveMeasureIdx(mIdx));
      }
    },
    [score.totalBeats, totalMeasures, beatsPerMeasure, measuresPerLine, keyCount]
  );

  useEffect(() => {
    positionPlayhead(isPlaying && beatRef ? beatRef.current : currentBeat);
    if (!isPlaying || !beatRef) return;

    let rafId = 0;
    const tick = () => {
      positionPlayhead(beatRef.current);
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying, beatRef, currentBeat, positionPlayhead, score.notes.length]);

  // Full-score SVG export (temporarily mounts all systems for the 1-frame capture!)
  const handleExportSvg = async () => {
    setIsExportingSvg(true);
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    try {
      if (!svgRef.current) return;
      const clone = svgRef.current.cloneNode(true) as SVGSVGElement;
      clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
      const bgRect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
      bgRect.setAttribute('width', '100%');
      bgRect.setAttribute('height', '100%');
      bgRect.setAttribute('fill', preset.paperBg);
      clone.insertBefore(bgRect, clone.firstChild);

      const svgString = new XMLSerializer().serializeToString(clone);
      const fileName = `${score.title.replace(/\s+/g, '_')}_${preset.id}.svg`;

      if (window.cadenzaDesktop) {
        await window.cadenzaDesktop.saveFileDialog({
          defaultName: fileName,
          content: svgString,
          filters: [{ name: 'SVG 矢量乐谱', extensions: ['svg'] }],
        });
        return;
      }

      const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName;
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setIsExportingSvg(false);
    }
  };

  // Compute final list of system indices to render (virtualized window + next 2 systems pre-warmed!)
  const renderedSystemIndices = useMemo(() => {
    if (isExportingSvg || numSystems <= 16) {
      return Array.from({ length: numSystems }, (_, i) => i);
    }
    const indices = new Set<number>();
    for (let s = visibleRange.start; s <= Math.min(numSystems - 1, visibleRange.end); s++) {
      indices.add(s);
    }
    // Keep active system & next 2 systems warm so smooth auto-scroll NEVER mounts mid-animation!
    for (let offset = 0; offset <= 2; offset++) {
      const idx = activeSystemIdx + offset;
      if (idx >= 0 && idx < numSystems) indices.add(idx);
    }
    return Array.from(indices).sort((a, b) => a - b);
  }, [isExportingSvg, numSystems, visibleRange.start, visibleRange.end, activeSystemIdx]);

  const pillGlassStyle = {
    backgroundColor: preset.glassControl,
    border: `1px solid ${preset.surfaceBorder}`,
    color: preset.textSecondary,
  };

  return (
    <div className="flex h-full w-full flex-col overflow-hidden">
      {/* Scrollable Sheet Music Paper Area (No redundant stacked chrome bars above!) */}
      <div
        ref={scrollContainerRef}
        className="flex-1 min-h-0 overflow-y-auto overflow-x-auto px-4 pt-2.5 pb-4 md:px-7"
      >
        <div
          id="cadenza-sheet-printable"
          className="relative mx-auto overflow-hidden rounded-2xl"
          style={{
            maxWidth: `${Math.round(1040 * settings.zoom)}px`,
            backgroundColor: preset.paperBg,
            border: `1px solid ${preset.paperEdge}`,
            boxShadow: preset.paperShadow,
          }}
        >
          {settings.showPaperTexture && preset.paperTextureOpacity > 0 && (
            <div
              className="paper-grain pointer-events-none absolute inset-0"
              style={{ opacity: preset.paperTextureOpacity }}
            />
          )}

          {/* Slim Theme-Synchronized Artwork Banner OR Clean Top Utility Strip */}
          {settings.showArtworkVignette ? (
            <div className="relative h-11 w-full overflow-hidden">
              <img
                src={preset.artwork}
                alt={preset.name}
                className="h-full w-full object-cover object-center opacity-85"
              />
              <div
                className="absolute inset-0"
                style={{
                  background: `linear-gradient(180deg, rgba(0,0,0,0.06) 0%, ${preset.paperBg} 96%)`,
                }}
              />
              <div className="print:hidden absolute inset-x-3.5 top-2 flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <div
                    className="inline-flex items-center gap-2 rounded-full px-2.5 py-0.5 text-[10.5px] backdrop-blur-md"
                    style={pillGlassStyle}
                  >
                    <span className="inline-flex items-center gap-1">
                      <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: preset.rhColor }} />
                      右手
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: preset.lhColor }} />
                      左手
                    </span>
                  </div>
                  {loopRange.enabled && (
                    <span
                      className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10.5px] font-medium backdrop-blur-md"
                      style={{
                        backgroundColor: preset.accentSoft,
                        border: `1px solid ${preset.loopBorder}`,
                        color: preset.accent,
                      }}
                    >
                      <Repeat className="h-2.5 w-2.5" />
                      M{loopRange.startMeasure}–M{loopRange.endMeasure}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setShowTipsPopover((v) => !v)}
                    className="inline-flex h-6 items-center gap-1 rounded-full px-2 text-[10.5px] font-medium backdrop-blur-md cursor-pointer"
                    style={
                      showTipsPopover
                        ? { backgroundColor: preset.accent, color: preset.accentContrast }
                        : pillGlassStyle
                    }
                    title="查看本曲练琴贴士"
                  >
                    <Lightbulb className="h-3 w-3" />
                    <span className="hidden sm:inline">贴士</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleExportSvg()}
                    className="inline-flex h-6 w-6 items-center justify-center rounded-full backdrop-blur-md cursor-pointer"
                    style={pillGlassStyle}
                    title="导出高清美化 SVG 乐谱"
                  >
                    <Download className="h-3 w-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex h-6 w-6 items-center justify-center rounded-full backdrop-blur-md cursor-pointer"
                    style={pillGlassStyle}
                    title="打印乐谱"
                  >
                    <Printer className="h-3 w-3" />
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="print:hidden relative flex items-center justify-between gap-2 px-5 pt-2.5">
              <div className="flex items-center gap-2 text-[10.5px]" style={{ color: preset.textMuted }}>
                <span className="inline-flex items-center gap-1">
                  <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: preset.rhColor }} />
                  右手
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: preset.lhColor }} />
                  左手
                </span>
                {loopRange.enabled && (
                  <span
                    className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-medium"
                    style={{
                      backgroundColor: preset.accentSoft,
                      border: `1px solid ${preset.loopBorder}`,
                      color: preset.accent,
                    }}
                  >
                    <Repeat className="h-2.5 w-2.5" />
                    M{loopRange.startMeasure}–M{loopRange.endMeasure}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setShowTipsPopover((v) => !v)}
                  className="inline-flex h-6 items-center gap-1 rounded-full px-2 text-[10.5px] font-medium cursor-pointer"
                  style={
                    showTipsPopover
                      ? { backgroundColor: preset.accent, color: preset.accentContrast }
                      : pillGlassStyle
                  }
                  title="查看本曲练琴贴士"
                >
                  <Lightbulb className="h-3 w-3" />
                  <span className="hidden sm:inline">贴士</span>
                </button>
                <button
                  type="button"
                  onClick={() => void handleExportSvg()}
                  className="inline-flex h-6 w-6 items-center justify-center rounded-full cursor-pointer"
                  style={pillGlassStyle}
                  title="导出高清美化 SVG 乐谱"
                >
                  <Download className="h-3 w-3" />
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex h-6 w-6 items-center justify-center rounded-full cursor-pointer"
                  style={pillGlassStyle}
                  title="打印乐谱"
                >
                  <Printer className="h-3 w-3" />
                </button>
              </div>
            </div>
          )}

          {/* On-Demand Practice Tip Popover (0px clutter when closed) */}
          {showTipsPopover && (
            <div
              className="print:hidden animate-soft-in absolute top-10 right-4 z-20 w-80 max-w-[calc(100%-2rem)] rounded-2xl p-3.5 shadow-xl backdrop-blur-xl"
              style={{
                backgroundColor: preset.glassShell,
                border: `1px solid ${preset.surfaceBorder}`,
                color: preset.textPrimary,
              }}
            >
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold" style={{ color: preset.accent }}>
                  <Lightbulb className="h-3.5 w-3.5" />
                  本曲贴士 ({(tipIndex % tips.length) + 1}/{tips.length})
                </span>
                <button
                  type="button"
                  onClick={() => setShowTipsPopover(false)}
                  className="flex h-5 w-5 items-center justify-center rounded-md opacity-65 hover:opacity-100 cursor-pointer"
                  style={{ color: preset.textSecondary }}
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
              <p className="text-xs leading-relaxed" style={{ color: preset.textSecondary }}>
                {currentTip}
              </p>
              <div className="mt-2.5 flex items-center justify-between gap-2">
                {tips.length > 1 ? (
                  <button
                    type="button"
                    onClick={() => setTipIndex((i) => i + 1)}
                    className="text-[11px] font-medium underline cursor-pointer"
                    style={{ color: preset.accent }}
                  >
                    换一条贴士
                  </button>
                ) : (
                  <span />
                )}
                <button
                  type="button"
                  onClick={() => {
                    onStartSlowPractice();
                    setShowTipsPopover(false);
                  }}
                  className="rounded-full px-2.5 py-1 text-[11px] font-semibold cursor-pointer"
                  style={{
                    backgroundColor: preset.accentSoft,
                    color: preset.accent,
                    border: `1px solid ${preset.surfaceBorder}`,
                  }}
                >
                  70% 慢练开始
                </button>
              </div>
            </div>
          )}

          {/* Clean, Compact Editorial Score Title & Meta Baseline */}
          <div className="relative px-6 pt-1 pb-1.5 text-center">
            <h1
              className="m-0 text-lg sm:text-xl font-semibold tracking-tight leading-snug"
              style={{ fontFamily: preset.titleFont, color: preset.inkPrimary }}
              title={score.subtitle || score.title}
            >
              {score.title}
            </h1>

            <div
              className="mt-1 flex flex-wrap items-center justify-between gap-2 border-b pb-1.5 text-[11px]"
              style={{ borderColor: preset.paperEdge, color: preset.inkSecondary }}
            >
              <div
                className="flex items-center gap-2 font-mono"
                title="点击任意小节跳转 · Shift+点击设置 A-B 循环"
              >
                <span>♩ = {score.bpm}</span>
                <span className="opacity-45">·</span>
                <span>{keyInfo.label}</span>
                <span className="opacity-45">·</span>
                <span>
                  {score.timeSignature[0]}/{score.timeSignature[1]}
                </span>
                <span className="opacity-45">·</span>
                <span>{totalMeasures} 小节</span>
              </div>
              <div
                className="font-medium tracking-wide"
                style={{ fontFamily: preset.titleFont, fontSize: '0.9rem', color: preset.inkPrimary }}
              >
                {score.composer}
              </div>
            </div>
          </div>

          {/* Virtualized Engraved Grand Staff SVG (ZERO feGaussianBlur filters!) */}
          <div ref={svgWrapperRef} className="relative px-2 pb-5 pt-1 sm:px-4">
            {score.notes.length === 0 ? (
              <div className="flex h-56 items-center justify-center text-xs" style={{ color: preset.textMuted }}>
                正在雕版排版完整乐谱...
              </div>
            ) : (
              <svg
                ref={svgRef}
                viewBox={`0 0 ${SVG_WIDTH} ${totalSvgHeight}`}
                className="block w-full h-auto select-none"
              >
                <defs>
                  <linearGradient id="cadenza-silk-needle" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={preset.playheadColor} stopOpacity="0" />
                    <stop offset="12%" stopColor={preset.playheadColor} stopOpacity="0.96" />
                    <stop offset="50%" stopColor={preset.accent} stopOpacity="0.86" />
                    <stop offset="88%" stopColor={preset.playheadColor} stopOpacity="0.96" />
                    <stop offset="100%" stopColor={preset.playheadColor} stopOpacity="0" />
                  </linearGradient>

                  <radialGradient id="cadenza-note-aura-rh" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor={preset.rhColor} stopOpacity="0.52" />
                    <stop offset="58%" stopColor={preset.rhColor} stopOpacity="0.2" />
                    <stop offset="100%" stopColor={preset.rhColor} stopOpacity="0" />
                  </radialGradient>
                  <radialGradient id="cadenza-note-aura-lh" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor={preset.lhColor} stopOpacity="0.52" />
                    <stop offset="58%" stopColor={preset.lhColor} stopOpacity="0.2" />
                    <stop offset="100%" stopColor={preset.lhColor} stopOpacity="0" />
                  </radialGradient>
                </defs>

                {renderedSystemIndices.map((sysIdx) => {
                  const sysMeasures = systemSegmentsList[sysIdx];
                  const startMeasureIdx = sysIdx * measuresPerLine;
                  const isThisActiveSystem = sysIdx === activeSystemIdx;
                  return (
                    <SystemRow
                      key={`sys-${score.id}-${sysIdx}`}
                      sysIdx={sysIdx}
                      startMeasureIdx={startMeasureIdx}
                      barsInThisSystem={sysMeasures.length}
                      measuresPerLine={measuresPerLine}
                      totalMeasures={totalMeasures}
                      beatsPerMeasure={beatsPerMeasure}
                      keySignature={score.keySignature}
                      timeSignature={score.timeSignature}
                      systemMeasuresSegments={sysMeasures}
                      preset={preset}
                      settings={settings}
                      activeMeasureIdx={isThisActiveSystem ? activeMeasureIdx : -1}
                      waitingNoteIds={isThisActiveSystem ? waitingNoteIds : EMPTY_STRING_SET}
                      loopRange={loopRange}
                      onSeekBeat={onSeekBeat}
                      onSelectLoopMeasure={onSelectLoopMeasure}
                    />
                  );
                })}

                {/* Pre-allocated Zero-React-Render Active Note Luminous Highlight Pool (24 slots) */}
                <g className="pointer-events-none">
                  {ACTIVE_POOL_INDICES.map((slotIdx) => (
                    <g
                      key={`act-slot-${slotIdx}`}
                      ref={(el) => {
                        activeSlotRefs.current[slotIdx] = el;
                      }}
                      style={{ display: 'none' }}
                    >
                      <circle r="13.5" fill="url(#cadenza-note-aura-rh)" />
                      <circle r="8.4" fill="none" stroke={preset.rhColor} strokeWidth="1.45" opacity="0.82" />
                      <ellipse rx="5.2" ry="3.8" fill={preset.rhColor} stroke={preset.rhColor} strokeWidth="0.8" />
                    </g>
                  ))}
                </g>

                {/* Dedicated Zero-Re-Render 60fps Imperative Silk-Needle & Starlight Diamond Playhead */}
                <g ref={playheadGroupRef} className="pointer-events-none" transform="translate(110, 6)">
                  <rect
                    x="-3.2"
                    y={TREBLE_TOP_Y - 12}
                    width="6.4"
                    height={BASS_BOTTOM_Y - TREBLE_TOP_Y + 24}
                    rx="3.2"
                    fill="url(#cadenza-silk-needle)"
                    opacity="0.18"
                  />
                  <rect
                    x="-0.9"
                    y={TREBLE_TOP_Y - 12}
                    width="1.8"
                    height={BASS_BOTTOM_Y - TREBLE_TOP_Y + 24}
                    rx="0.9"
                    fill="url(#cadenza-silk-needle)"
                  />
                  <path
                    d={`M 0 ${TREBLE_TOP_Y - 20} L 5.2 ${TREBLE_TOP_Y - 13} L 0 ${TREBLE_TOP_Y - 6} L -5.2 ${TREBLE_TOP_Y - 13} Z`}
                    fill={preset.playheadColor}
                    opacity="0.22"
                  />
                  <path
                    d={`M 0 ${TREBLE_TOP_Y - 18} L 3.6 ${TREBLE_TOP_Y - 13} L 0 ${TREBLE_TOP_Y - 8} L -3.6 ${TREBLE_TOP_Y - 13} Z`}
                    fill={preset.playheadColor}
                  />
                  <circle cx="0" cy={TREBLE_TOP_Y - 13} r="1.2" fill="#FFFFFF" />
                  <path
                    d={`M 0 ${BASS_BOTTOM_Y + 9} L 2.5 ${BASS_BOTTOM_Y + 12.5} L 0 ${BASS_BOTTOM_Y + 16} L -2.5 ${BASS_BOTTOM_Y + 12.5} Z`}
                    fill={preset.playheadColor}
                    opacity="0.85"
                  />
                </g>
              </svg>
            )}
          </div>
        </div>
      </div>
    </div>
  );
});
