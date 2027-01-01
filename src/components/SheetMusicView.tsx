import React, { useMemo, useRef, useEffect } from 'react';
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
import { Download, Printer, Repeat, Sparkles } from 'lucide-react';

interface SheetMusicViewProps {
  score: Score;
  preset: VisualPreset;
  settings: BeautifierSettings;
  currentBeat: number;
  isPlaying: boolean;
  activeNoteIds: Set<string>;
  waitingNoteIds: Set<string>;
  loopRange: LoopRange;
  onSeekBeat: (beat: number) => void;
  onSelectLoopMeasure: (measureNum: number, shiftKey: boolean) => void;
  onOpenBeautifier: () => void;
}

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

interface PositionedNote {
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
  systemMeasuresNotes: ScoreNote[][];
  preset: VisualPreset;
  settings: BeautifierSettings;
  activeBeat: number; // -1 when playhead is NOT in this system (enables React.memo 60fps skip!)
  activeNoteIds: Set<string>;
  waitingNoteIds: Set<string>;
  loopRange: LoopRange;
  onSeekBeat: (beat: number) => void;
  onSelectLoopMeasure: (measureNum: number, shiftKey: boolean) => void;
}

/**
 * Memoized single Grand Staff system row.
 * During 60fps playback of a 150-bar full masterpiece, ONLY the 1 active row re-renders;
 * all other 50+ rows stay 100% frozen with zero CPU overhead!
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
    systemMeasuresNotes,
    preset,
    settings,
    activeBeat,
    activeNoteIds,
    waitingNoteIds,
    loopRange,
    onSeekBeat,
    onSelectLoopMeasure,
  }) => {
    const keyInfo = getKeySignatureInfo(keySignature);
    const keyCount = Math.abs(keyInfo.fifths);
    const isSharpKey = keyInfo.fifths > 0;
    const CLEF_AREA_WIDTH = 52 + keyCount * 10.5;
    const sysTop = sysIdx * SYSTEM_HEIGHT + 6;
    const headerW = CLEF_AREA_WIDTH + (sysIdx === 0 ? TIME_SIG_WIDTH : 8);
    const contentStartX = LEFT_MARGIN + headerW;
    const availableWidth = SVG_WIDTH - RIGHT_MARGIN - contentStartX;
    const measureWidth = availableWidth / measuresPerLine;
    const systemEndX = contentStartX + measureWidth * barsInThisSystem;

    const getNoteColor = (note: ScoreNote, isActive: boolean, isWaiting: boolean) => {
      if (isWaiting) return preset.guideColor;
      if (isActive) return note.hand === 'right' ? preset.rhColor : preset.lhColor;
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

        {/* 5 Treble Staff Lines */}
        {[0, 1, 2, 3, 4].map((lineIdx) => (
          <line
            key={`t-line-${lineIdx}`}
            x1={LEFT_MARGIN}
            y1={TREBLE_TOP_Y + lineIdx * LINE_SPACING}
            x2={systemEndX}
            y2={TREBLE_TOP_Y + lineIdx * LINE_SPACING}
            stroke={preset.staffLine}
            strokeWidth="1"
          />
        ))}

        {/* 5 Bass Staff Lines */}
        {[0, 1, 2, 3, 4].map((lineIdx) => (
          <line
            key={`b-line-${lineIdx}`}
            x1={LEFT_MARGIN}
            y1={BASS_TOP_Y + lineIdx * LINE_SPACING}
            x2={systemEndX}
            y2={BASS_TOP_Y + lineIdx * LINE_SPACING}
            stroke={preset.staffLine}
            strokeWidth="1"
          />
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
            <text x={LEFT_MARGIN + CLEF_AREA_WIDTH + 10} y={TREBLE_TOP_Y + 15}>
              {timeSignature[0]}
            </text>
            <text x={LEFT_MARGIN + CLEF_AREA_WIDTH + 10} y={TREBLE_TOP_Y + 32}>
              {timeSignature[1]}
            </text>
            <text x={LEFT_MARGIN + CLEF_AREA_WIDTH + 10} y={BASS_TOP_Y + 15}>
              {timeSignature[0]}
            </text>
            <text x={LEFT_MARGIN + CLEF_AREA_WIDTH + 10} y={BASS_TOP_Y + 32}>
              {timeSignature[1]}
            </text>
          </g>
        )}

        {/* Measures */}
        {Array.from({ length: barsInThisSystem }).map((__, localBarIdx) => {
          const mIdx = startMeasureIdx + localBarIdx;
          const measureNumber = mIdx + 1;
          const mx = contentStartX + localBarIdx * measureWidth;
          const measureStartBeat = mIdx * beatsPerMeasure;
          const isLastMeasure = mIdx === totalMeasures - 1;
          const isInLoop =
            loopRange.enabled &&
            measureNumber >= loopRange.startMeasure &&
            measureNumber <= loopRange.endMeasure;
          const isActiveMeasure =
            activeBeat >= 0 &&
            activeBeat >= measureStartBeat - 0.001 &&
            activeBeat < measureStartBeat + beatsPerMeasure - 0.001;

          const barNotes = systemMeasuresNotes[localBarIdx] || [];
          const innerPadLeft = 22;
          const innerPadRight = 16;
          const usableW = Math.max(40, measureWidth - innerPadLeft - innerPadRight);

          const seenAcc = new Map<string, string>();
          const positioned: PositionedNote[] = barNotes.map((note) => {
            const localBeat = Math.max(0, note.startBeat - measureStartBeat);
            const frac = localBeat / beatsPerMeasure;
            const nx = mx + innerPadLeft + frac * usableW;
            const sp = midiToStaffPitch(note.midi, keySignature);
            const ny = diatonicToY(sp.diatonicIndex, note.hand);

            const accKey = `${note.hand}-${sp.diatonicIndex}`;
            let displayAcc = sp.accidental;
            if (seenAcc.get(accKey) === sp.accidental) {
              displayAcc = '';
            } else if (sp.accidental) {
              seenAcc.set(accKey, sp.accidental);
            }

            const d = note.durationBeats;
            const isWhole = d >= 3.5;
            const isHollow = d >= 1.75;
            const isDotted =
              Math.abs(d - 3) < 0.08 || Math.abs(d - 1.5) < 0.08 || Math.abs(d - 0.75) < 0.08;
            const flags = d < 0.31 ? 2 : d < 0.72 ? 1 : 0;

            return {
              note,
              x: nx,
              y: ny,
              headOffsetX: 0,
              diatonicIndex: sp.diatonicIndex,
              accidental: displayAcc,
              isHollow,
              isWhole,
              isDotted,
              flags,
            };
          });

          const activeNoteYsInMeasure: Array<{ y: number; color: string }> = [];
          if (isActiveMeasure && activeNoteIds.size > 0) {
            for (const p of positioned) {
              if (activeNoteIds.has(p.note.id)) {
                activeNoteYsInMeasure.push({
                  y: p.y,
                  color: p.note.hand === 'right' ? preset.rhColor : preset.lhColor,
                });
              }
            }
          }

          const renderHandGroup = (hand: 'right' | 'left') => {
            const handNotes = positioned
              .filter((p) => p.note.hand === hand)
              .sort((a, b) => a.note.startBeat - b.note.startBeat || a.note.midi - b.note.midi);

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
            }

            const columns: ChordColumn[] = [];
            for (const p of handNotes) {
              const prev = columns[columns.length - 1];
              if (prev && Math.abs(prev.startBeat - p.note.startBeat) < 0.03) {
                prev.items.push(p);
              } else {
                columns.push({
                  startBeat: p.note.startBeat,
                  x: p.x,
                  items: [p],
                  stemUp: true,
                  stemX: p.x,
                  stemTipY: p.y,
                  minY: p.y,
                  maxY: p.y,
                  flags: p.flags,
                  isWhole: p.isWhole,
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
              col.flags = Math.max(...col.items.map((it) => it.flags));
              col.isWhole = col.items.every((it) => it.isWhole);
            });

            const beamedColIndices = new Set<number>();
            const beamSegments: Array<{
              cols: ChordColumn[];
              stemUp: boolean;
              y1: number;
              y2: number;
              doubleBeam: boolean;
            }> = [];

            let idx = 0;
            while (idx < columns.length) {
              if (columns[idx].flags > 0 && !columns[idx].isWhole) {
                const group: ChordColumn[] = [columns[idx]];
                const startBucket = Math.floor(
                  (columns[idx].startBeat - measureStartBeat + 0.001) / (beatsPerMeasure === 3 ? 1 : 2)
                );
                let j = idx + 1;
                while (j < columns.length) {
                  const cand = columns[j];
                  const candBucket = Math.floor(
                    (cand.startBeat - measureStartBeat + 0.001) / (beatsPerMeasure === 3 ? 1 : 2)
                  );
                  const gap = cand.startBeat - group[group.length - 1].startBeat;
                  if (cand.flags > 0 && !cand.isWhole && candBucket === startBucket && gap <= 0.6) {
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
                  group.forEach((g, gIdx) => {
                    const t = xEnd === xStart ? 0 : (g.stemX - xStart) / (xEnd - xStart);
                    g.stemTipY = y1 + (y2 - y1) * t;
                    beamedColIndices.add(idx + gIdx);
                  });

                  beamSegments.push({
                    cols: group,
                    stemUp,
                    y1,
                    y2,
                    doubleBeam: group.every((g) => g.flags >= 2),
                  });
                }
                idx = j;
              } else {
                idx++;
              }
            }

            const minColGap =
              columns.length >= 2
                ? Math.min(...columns.slice(1).map((c, ci) => c.x - columns[ci].x))
                : 40;
            const labelFontSize = minColGap < 18 ? 6.6 : minColGap < 24 ? 7.3 : 8.0;

            return (
              <g key={`hand-${mIdx}-${hand}`}>
                {beamSegments.map((seg, bIdx) => {
                  const x1 = seg.cols[0].stemX;
                  const x2 = seg.cols[seg.cols.length - 1].stemX;
                  const beamColor =
                    settings.noteheadStyle === 'hand-coded'
                      ? hand === 'right'
                        ? preset.rhColor
                        : preset.lhColor
                      : preset.inkPrimary;
                  const secondOffset = seg.stemUp ? 4.8 : -4.8;
                  return (
                    <g key={`beam-${bIdx}`}>
                      <polygon
                        points={`${x1},${seg.y1} ${x2},${seg.y2} ${x2},${seg.y2 + (seg.stemUp ? 3.2 : -3.2)} ${x1},${seg.y1 + (seg.stemUp ? 3.2 : -3.2)}`}
                        fill={beamColor}
                        opacity={0.92}
                      />
                      {seg.doubleBeam && (
                        <polygon
                          points={`${x1},${seg.y1 + secondOffset} ${x2},${seg.y2 + secondOffset} ${x2},${seg.y2 + secondOffset + (seg.stemUp ? 3.0 : -3.0)} ${x1},${seg.y1 + secondOffset + (seg.stemUp ? 3.0 : -3.0)}`}
                          fill={beamColor}
                          opacity={0.86}
                        />
                      )}
                    </g>
                  );
                })}

                {columns.map((col, cIdx) => {
                  const colActive = col.items.some((it) => activeNoteIds.has(it.note.id));
                  const colWaiting = col.items.some((it) => waitingNoteIds.has(it.note.id));
                  const stemColor = getNoteColor(col.items[0].note, colActive, colWaiting);

                  const highestPointY =
                    col.stemUp && !col.isWhole ? Math.min(col.minY, col.stemTipY) : col.minY;
                  const lowestPointY =
                    !col.stemUp && !col.isWhole ? Math.max(col.maxY, col.stemTipY) : col.maxY;

                  const trebleFingerY = Math.max(22, Math.min(TREBLE_TOP_Y - 12, highestPointY - 11));
                  const trebleLabelY = Math.min(130, Math.max(TREBLE_BOTTOM_Y + 18, lowestPointY + 12));
                  const bassFingerY = Math.max(BASS_BOTTOM_Y + 14, lowestPointY + 11);
                  const bassLabelY = settings.showFingerings ? bassFingerY + 14 : BASS_BOTTOM_Y + 17;

                  // Skip dense overlapping labels when notes are < 12px apart horizontally (keeps fast virtuoso runs crisp!)
                  const prevColX = cIdx > 0 ? columns[cIdx - 1].x : -999;
                  const allowLabelHere = col.x - prevColX >= 14;

                  return (
                    <g key={`col-${cIdx}`}>
                      {!col.isWhole && (
                        <>
                          <line
                            x1={col.stemX}
                            y1={col.stemUp ? col.maxY - 1 : col.minY + 1}
                            x2={col.stemX}
                            y2={col.stemTipY}
                            stroke={stemColor}
                            strokeWidth={colActive ? 1.65 : 1.2}
                          />
                          {!beamedColIndices.has(cIdx) && col.flags > 0 && (
                            <g fill="none" stroke={stemColor} strokeWidth="1.7" strokeLinecap="round">
                              {col.stemUp ? (
                                <>
                                  <path
                                    d={`M ${col.stemX} ${col.stemTipY} C ${col.stemX + 6} ${col.stemTipY + 4}, ${col.stemX + 8.5} ${col.stemTipY + 11}, ${col.stemX + 4} ${col.stemTipY + 16}`}
                                  />
                                  {col.flags >= 2 && (
                                    <path
                                      d={`M ${col.stemX} ${col.stemTipY + 5.5} C ${col.stemX + 6} ${col.stemTipY + 9.5}, ${col.stemX + 8} ${col.stemTipY + 15.5}, ${col.stemX + 3.8} ${col.stemTipY + 20}`}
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
                                      d={`M ${col.stemX} ${col.stemTipY - 5.5} C ${col.stemX + 6} ${col.stemTipY - 9.5}, ${col.stemX + 8} ${col.stemTipY - 15.5}, ${col.stemX + 3.8} ${col.stemTipY - 20}`}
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
                        const isActive = activeNoteIds.has(p.note.id);
                        const isWaiting = waitingNoteIds.has(p.note.id);
                        const color = getNoteColor(p.note, isActive, isWaiting);
                        const glowFilter = isActive
                          ? hand === 'right'
                            ? 'url(#cadenza-glow-rh)'
                            : 'url(#cadenza-glow-lh)'
                          : undefined;

                        const ledgers: number[] = [];
                        const staffBottomDia = hand === 'right' ? 30 : 18;
                        const staffTopDia = hand === 'right' ? 38 : 26;
                        if (p.diatonicIndex < staffBottomDia) {
                          for (let d = staffBottomDia - 2; d >= Math.max(staffBottomDia - 12, p.diatonicIndex); d -= 2) {
                            ledgers.push(diatonicToY(d, hand));
                          }
                        } else if (p.diatonicIndex > staffTopDia) {
                          for (let d = staffTopDia + 2; d <= Math.min(staffTopDia + 12, p.diatonicIndex); d += 2) {
                            ledgers.push(diatonicToY(d, hand));
                          }
                        }

                        const labelText =
                          allowLabelHere
                            ? settings.noteLabelMode === 'pitch'
                              ? midiToNoteName(p.note.midi, keyInfo.preferFlats)
                              : settings.noteLabelMode === 'solfege'
                                ? midiToSolfege(p.note.midi, keyInfo.preferFlats)
                                : settings.noteLabelMode === 'jianpu'
                                  ? midiToJianpu(p.note.midi, keyInfo.preferFlats)
                                  : ''
                            : '';

                        return (
                          <g key={p.note.id}>
                            {ledgers.map((ly, lIdx) => (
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
                            {isActive && (
                              <g className="pointer-events-none">
                                <circle
                                  cx={nx}
                                  cy={p.y}
                                  r="14"
                                  fill={
                                    hand === 'right'
                                      ? 'url(#cadenza-note-aura-rh)'
                                      : 'url(#cadenza-note-aura-lh)'
                                  }
                                />
                                <circle
                                  cx={nx}
                                  cy={p.y}
                                  r="8.8"
                                  fill="none"
                                  stroke={color}
                                  strokeWidth="1.35"
                                  opacity="0.72"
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
                                filter={glowFilter}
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
                                filter={glowFilter}
                              />
                            )}

                            {p.isDotted && <circle cx={nx + 9.0} cy={p.y - 1.5} r="1.7" fill={color} />}

                            {settings.showFingerings &&
                              p.note.finger &&
                              ((hand === 'right' && nIdx === col.items.length - 1) ||
                                (hand === 'left' && nIdx === 0)) && (
                                <g transform={`translate(${p.x}, ${hand === 'right' ? trebleFingerY : bassFingerY})`}>
                                  <circle
                                    r="5.8"
                                    fill={isActive || isWaiting ? color : preset.paperBg}
                                    stroke={color}
                                    strokeWidth={isActive || isWaiting ? '1.1' : '0.85'}
                                  />
                                  <text
                                    y="2.9"
                                    textAnchor="middle"
                                    fontSize="8"
                                    fontWeight="700"
                                    fontFamily="var(--font-mono)"
                                    fill={isActive || isWaiting ? '#FFFFFF' : color}
                                  >
                                    {p.note.finger}
                                  </text>
                                </g>
                              )}

                            {labelText &&
                              ((hand === 'right' && nIdx === col.items.length - 1) ||
                                (hand === 'left' && nIdx === 0)) && (
                                <text
                                  x={p.x}
                                  y={hand === 'right' ? trebleLabelY : bassLabelY}
                                  textAnchor="middle"
                                  fontSize={labelFontSize}
                                  fontWeight={isActive ? '700' : '500'}
                                  fontFamily="var(--font-mono)"
                                  fill={isActive ? color : preset.inkSecondary}
                                  stroke={preset.paperBg}
                                  strokeWidth="2.5"
                                  paintOrder="stroke"
                                  opacity={isActive ? 1 : 0.85}
                                >
                                  {labelText}
                                </text>
                              )}

                            {settings.showDynamics && p.note.dynamic && (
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

                            {settings.showDynamics && p.note.pedal === 'down' && (
                              <text
                                x={p.x}
                                y={Math.max(242, bassLabelY + 13)}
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
          };

          const localPlayFrac = isActiveMeasure
            ? Math.max(0, Math.min(1, (activeBeat - measureStartBeat) / beatsPerMeasure))
            : -1;
          const playheadX = mx + innerPadLeft + localPlayFrac * usableW;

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
                className="cursor-pointer transition-colors hover:fill-current/5"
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

              {renderHandGroup('right')}
              {renderHandGroup('left')}

              {/* Graceful Luminous Silk-Needle & Starlight Diamond Playhead */}
              {isActiveMeasure && (
                <g className="pointer-events-none">
                  <rect
                    x={playheadX - 2.5}
                    y={TREBLE_TOP_Y - 12}
                    width="5"
                    height={BASS_BOTTOM_Y - TREBLE_TOP_Y + 24}
                    rx="2.5"
                    fill="url(#cadenza-silk-needle)"
                    opacity="0.22"
                  />
                  <rect
                    x={playheadX - 0.85}
                    y={TREBLE_TOP_Y - 12}
                    width="1.7"
                    height={BASS_BOTTOM_Y - TREBLE_TOP_Y + 24}
                    rx="0.85"
                    fill="url(#cadenza-silk-needle)"
                    filter="url(#cadenza-needle-glow)"
                  />
                  <path
                    d={`M ${playheadX} ${TREBLE_TOP_Y - 18} L ${playheadX + 3.6} ${TREBLE_TOP_Y - 13} L ${playheadX} ${TREBLE_TOP_Y - 8} L ${playheadX - 3.6} ${TREBLE_TOP_Y - 13} Z`}
                    fill={preset.playheadColor}
                    filter="url(#cadenza-needle-glow)"
                  />
                  <circle cx={playheadX} cy={TREBLE_TOP_Y - 13} r="1.2" fill="#FFFFFF" />
                  <path
                    d={`M ${playheadX} ${BASS_BOTTOM_Y + 9} L ${playheadX + 2.4} ${BASS_BOTTOM_Y + 12.5} L ${playheadX} ${BASS_BOTTOM_Y + 16} L ${playheadX - 2.4} ${BASS_BOTTOM_Y + 12.5} Z`}
                    fill={preset.playheadColor}
                    opacity="0.85"
                  />
                  {activeNoteYsInMeasure.map((node, idxNode) => (
                    <circle
                      key={`pearl-${idxNode}`}
                      cx={playheadX}
                      cy={node.y}
                      r="2.8"
                      fill="#FFFFFF"
                      stroke={node.color}
                      strokeWidth="1.5"
                      filter="url(#cadenza-needle-glow)"
                    />
                  ))}
                </g>
              )}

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
      </g>
    );
  }
);

export const SheetMusicView: React.FC<SheetMusicViewProps> = ({
  score,
  preset,
  settings,
  currentBeat,
  isPlaying,
  activeNoteIds,
  waitingNoteIds,
  loopRange,
  onSeekBeat,
  onSelectLoopMeasure,
  onOpenBeautifier,
}) => {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const lastScrolledSystemRef = useRef<number>(-1);

  const beatsPerMeasure = getBeatsPerMeasure(score.timeSignature);
  const totalMeasures = Math.max(1, Math.ceil(score.totalBeats / beatsPerMeasure));
  const keyInfo = getKeySignatureInfo(score.keySignature);

  const measuresPerLine = useMemo(() => {
    if (settings.measuresPerLine !== 'auto') return settings.measuresPerLine;
    const totalCount = score.notes.length || score.noteCount || 0;
    const avgNotesPerBar = totalCount / totalMeasures;
    if (avgNotesPerBar >= 15) return 2;
    if (avgNotesPerBar >= 8.5) return 3;
    return 4;
  }, [settings.measuresPerLine, score.notes.length, score.noteCount, totalMeasures]);

  const numSystems = Math.ceil(totalMeasures / measuresPerLine);

  const systemNotesList = useMemo(() => {
    const byMeasure: ScoreNote[][] = Array.from({ length: totalMeasures }, () => []);
    for (const note of score.notes) {
      const mIdx = Math.min(
        totalMeasures - 1,
        Math.max(0, Math.floor((note.startBeat + 0.0005) / beatsPerMeasure))
      );
      byMeasure[mIdx].push(note);
    }
    const systems: ScoreNote[][][] = [];
    for (let s = 0; s < numSystems; s++) {
      const startM = s * measuresPerLine;
      const endM = Math.min(totalMeasures, startM + measuresPerLine);
      systems.push(byMeasure.slice(startM, endM));
    }
    return systems;
  }, [score.notes, totalMeasures, beatsPerMeasure, numSystems, measuresPerLine]);

  const activeMeasureIdx = Math.min(
    totalMeasures - 1,
    Math.max(0, Math.floor((currentBeat + 0.001) / beatsPerMeasure))
  );
  const activeSystemIdx = Math.floor(activeMeasureIdx / measuresPerLine);

  useEffect(() => {
    if (!isPlaying && currentBeat === 0) {
      lastScrolledSystemRef.current = -1;
      return;
    }
    if (activeSystemIdx !== lastScrolledSystemRef.current && scrollContainerRef.current) {
      lastScrolledSystemRef.current = activeSystemIdx;
      const targetEl = scrollContainerRef.current.querySelector(
        `[data-system-index="${activeSystemIdx}"]`
      );
      if (targetEl) {
        targetEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
  }, [activeSystemIdx, isPlaying, currentBeat]);

  const handleExportSvg = async () => {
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
  };

  const totalSvgHeight = numSystems * SYSTEM_HEIGHT + 24;

  return (
    <div className="flex h-full w-full flex-col overflow-hidden">
      {/* Dedicated Non-Overlapping Top Sheet Utility Bar */}
      <div className="shrink-0 flex items-center justify-between gap-2 px-4 pt-2 pb-1 md:px-7">
        <div
          className="inline-flex items-center gap-2 rounded-full px-3 py-1 text-[11px] backdrop-blur-md"
          style={{
            backgroundColor: preset.surface,
            border: `1px solid ${preset.surfaceBorder}`,
            color: preset.textSecondary,
          }}
        >
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full" style={{ backgroundColor: preset.rhColor }} />
            右手 Treble
          </span>
          <span className="opacity-30">|</span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full" style={{ backgroundColor: preset.lhColor }} />
            左手 Bass
          </span>
          <span className="hidden sm:inline opacity-30">|</span>
          <span className="hidden sm:inline" style={{ color: preset.textMuted }}>
            完整 {totalMeasures} 小节 · 点击跳转 · Shift+点击设 A-B 循环
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {loopRange.enabled && (
            <span
              className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium"
              style={{
                backgroundColor: preset.accentSoft,
                border: `1px solid ${preset.loopBorder}`,
                color: preset.accent,
              }}
            >
              <Repeat className="h-3 w-3" />
              循环 M{loopRange.startMeasure}–M{loopRange.endMeasure}
            </span>
          )}
          <button
            type="button"
            onClick={onOpenBeautifier}
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-medium transition hover:scale-[1.02] cursor-pointer"
            style={{
              backgroundColor: preset.surface,
              border: `1px solid ${preset.surfaceBorder}`,
              color: preset.textPrimary,
            }}
            title="打开乐谱美学预设与排版美化面板"
          >
            <Sparkles className="h-3.5 w-3.5" style={{ color: preset.accent }} />
            <span>{preset.name}</span>
          </button>
          <button
            type="button"
            onClick={() => void handleExportSvg()}
            className="inline-flex h-7 w-7 items-center justify-center rounded-full transition hover:scale-105 cursor-pointer"
            style={{
              backgroundColor: preset.surface,
              border: `1px solid ${preset.surfaceBorder}`,
              color: preset.textSecondary,
            }}
            title="导出高清美化 SVG 乐谱"
          >
            <Download className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex h-7 w-7 items-center justify-center rounded-full transition hover:scale-105 cursor-pointer"
            style={{
              backgroundColor: preset.surface,
              border: `1px solid ${preset.surfaceBorder}`,
              color: preset.textSecondary,
            }}
            title="打印乐谱"
          >
            <Printer className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Scrollable Sheet Music Paper Area */}
      <div
        ref={scrollContainerRef}
        className="flex-1 min-h-0 overflow-y-auto overflow-x-auto px-4 pt-1 pb-4 md:px-7"
      >
        <div
          id="cadenza-sheet-printable"
          className="relative mx-auto overflow-hidden rounded-2xl transition-all duration-500"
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

          {settings.showArtworkVignette && (
            <div className="relative h-16 sm:h-20 w-full overflow-hidden">
              <img
                src={score.coverArt || preset.artwork}
                alt={score.title}
                className="h-full w-full object-cover object-center opacity-85 transition-opacity duration-500"
              />
              <div
                className="absolute inset-0"
                style={{
                  background: `linear-gradient(180deg, rgba(0,0,0,0.06) 0%, ${preset.paperBg} 96%)`,
                }}
              />
              <div
                className="absolute top-2.5 right-4 rounded-full px-2.5 py-0.5 text-[10px] tracking-[0.18em] uppercase backdrop-blur-md"
                style={{
                  backgroundColor: preset.isDark ? 'rgba(13,19,34,0.65)' : 'rgba(255,255,255,0.74)',
                  color: preset.textSecondary,
                  border: `1px solid ${preset.surfaceBorder}`,
                }}
              >
                CADENZA URTEXT EDITION · {preset.nameEn}
              </div>
            </div>
          )}

          {/* Ornamental Title & Composer Header */}
          <div
            className={`relative px-7 text-center ${settings.showArtworkVignette ? '-mt-4 pb-2' : 'pt-5 pb-2'}`}
          >
            <div className="mx-auto mb-1 flex items-center justify-center gap-3 opacity-65">
              <span className="h-px w-10" style={{ backgroundColor: preset.accent }} />
              <span className="text-[10px] tracking-[0.25em] uppercase" style={{ color: preset.accent }}>
                {score.era || score.category} · {score.grade}
              </span>
              <span className="h-px w-10" style={{ backgroundColor: preset.accent }} />
            </div>

            <h1
              className="m-0 text-xl sm:text-2xl font-semibold tracking-tight"
              style={{ fontFamily: preset.titleFont, color: preset.inkPrimary }}
            >
              {score.title}
            </h1>
            {score.subtitle && (
              <p
                className="mt-0 text-xs italic"
                style={{ fontFamily: preset.titleFont, color: preset.inkSecondary }}
              >
                {score.subtitle}
              </p>
            )}

            <div
              className="mt-2 flex flex-wrap items-center justify-between gap-2 border-b pb-1.5 text-xs"
              style={{ borderColor: preset.paperEdge, color: preset.inkSecondary }}
            >
              <div className="flex items-center gap-3 font-mono text-[11px]">
                <span>♩ = {score.bpm} BPM</span>
                <span>·</span>
                <span>
                  {keyInfo.label} ({score.keySignature})
                </span>
                <span>·</span>
                <span>
                  {score.timeSignature[0]}/{score.timeSignature[1]}
                </span>
                <span>·</span>
                <span>{totalMeasures} 小节</span>
              </div>
              <div
                className="font-medium tracking-wide"
                style={{ fontFamily: preset.titleFont, fontSize: '0.95rem', color: preset.inkPrimary }}
              >
                {score.composer}
              </div>
            </div>
          </div>

          {/* Engraved Grand Staff SVG */}
          <div className="relative px-2 pb-5 pt-1 sm:px-4">
            {score.notes.length === 0 ? (
              <div className="flex h-56 items-center justify-center text-xs" style={{ color: preset.textMuted }}>
                正在雕版排版完整乐谱...
              </div>
            ) : (
              <svg
                ref={svgRef}
                viewBox={`0 0 ${SVG_WIDTH} ${totalSvgHeight}`}
                className="block w-full h-auto select-none"
                style={{ overflow: 'visible' }}
              >
                <defs>
                  <filter id="cadenza-glow-rh" x="-90%" y="-90%" width="280%" height="280%">
                    <feGaussianBlur stdDeviation="3.8" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                  <filter id="cadenza-glow-lh" x="-90%" y="-90%" width="280%" height="280%">
                    <feGaussianBlur stdDeviation="3.8" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                  <filter id="cadenza-needle-glow" x="-400%" y="-20%" width="900%" height="140%">
                    <feGaussianBlur stdDeviation="2.6" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>

                  <linearGradient id="cadenza-silk-needle" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={preset.playheadColor} stopOpacity="0" />
                    <stop offset="12%" stopColor={preset.playheadColor} stopOpacity="0.95" />
                    <stop offset="50%" stopColor={preset.accent} stopOpacity="0.82" />
                    <stop offset="88%" stopColor={preset.playheadColor} stopOpacity="0.95" />
                    <stop offset="100%" stopColor={preset.playheadColor} stopOpacity="0" />
                  </linearGradient>

                  <radialGradient id="cadenza-note-aura-rh" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor={preset.rhColor} stopOpacity="0.48" />
                    <stop offset="62%" stopColor={preset.rhColor} stopOpacity="0.18" />
                    <stop offset="100%" stopColor={preset.rhColor} stopOpacity="0" />
                  </radialGradient>
                  <radialGradient id="cadenza-note-aura-lh" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor={preset.lhColor} stopOpacity="0.48" />
                    <stop offset="62%" stopColor={preset.lhColor} stopOpacity="0.18" />
                    <stop offset="100%" stopColor={preset.lhColor} stopOpacity="0" />
                  </radialGradient>
                </defs>

                {systemNotesList.map((sysMeasures, sysIdx) => {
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
                      systemMeasuresNotes={sysMeasures}
                      preset={preset}
                      settings={settings}
                      activeBeat={isThisActiveSystem ? currentBeat : -1}
                      activeNoteIds={isThisActiveSystem ? activeNoteIds : EMPTY_STRING_SET}
                      waitingNoteIds={isThisActiveSystem ? waitingNoteIds : EMPTY_STRING_SET}
                      loopRange={loopRange}
                      onSeekBeat={onSeekBeat}
                      onSelectLoopMeasure={onSelectLoopMeasure}
                    />
                  );
                })}
              </svg>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
