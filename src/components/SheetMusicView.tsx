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

// Staff vertical metrics (in SVG logical pixels before zoom)
const LINE_SPACING = 8.5;
const HALF_STEP = LINE_SPACING / 2; // 4.25px per diatonic step
const TREBLE_TOP_Y = 38; // F5 (diatonicIndex = 38)
const TREBLE_BOTTOM_Y = TREBLE_TOP_Y + LINE_SPACING * 4; // E4 (diatonicIndex = 30) = 72
const STAFF_GAP = 62;
const BASS_TOP_Y = TREBLE_BOTTOM_Y + STAFF_GAP; // A3 (diatonicIndex = 26) = 134
const BASS_BOTTOM_Y = BASS_TOP_Y + LINE_SPACING * 4; // G2 (diatonicIndex = 18) = 168
const SYSTEM_HEIGHT = 222;

// Sharp & flat staff diatonic positions for key signature rendering
const TREBLE_SHARP_DIATONIC = [38, 35, 39, 36, 33, 37, 34]; // F5 C5 G5 D5 A4 E5 B4
const BASS_SHARP_DIATONIC = [24, 21, 25, 22, 19, 23, 20]; // F3 C3 G3 D3 A2 E3 B2
const TREBLE_FLAT_DIATONIC = [34, 37, 33, 36, 32, 35, 31]; // B4 E5 A4 D5 G4 C5 F4
const BASS_FLAT_DIATONIC = [20, 23, 19, 22, 18, 21, 17]; // B2 E3 A2 D3 G2 C3 F2

function diatonicToY(diatonicIndex: number, hand: 'right' | 'left'): number {
  if (hand === 'right') {
    // E4 (30) is bottom line of treble staff (TREBLE_BOTTOM_Y)
    return TREBLE_BOTTOM_Y - (diatonicIndex - 30) * HALF_STEP;
  }
  // G2 (18) is bottom line of bass staff (BASS_BOTTOM_Y)
  return BASS_BOTTOM_Y - (diatonicIndex - 18) * HALF_STEP;
}

// Crisp custom vector glyphs (zero dependency on external music fonts — works identically everywhere!)
function TrebleClefGlyph({ x, y, color }: { x: number; y: number; color: string }) {
  return (
    <g transform={`translate(${x}, ${y}) scale(0.92)`} fill="none" stroke={color} strokeLinecap="round" strokeLinejoin="round">
      {/* Main graceful G-clef spiral and vertical stem */}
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
      <circle cx="4.5" cy="9.5" r="3.1" fill={color} />
      <path
        d="M 4 9 C 4 2.2 12.5 0.5 16.2 5.4 C 19.6 9.8 17.8 18.4 11.5 23.4 C 7.5 26.6 3.5 28.2 1.2 28.8"
        fill="none"
        stroke={color}
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <circle cx="22.8" cy="5.2" r="1.9" fill={color} />
      <circle cx="22.8" cy="13.8" r="1.9" fill={color} />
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
  scale = 0.85,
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
  diatonicIndex: number;
  accidental: '' | '♯' | '♭' | '♮';
  isHollow: boolean;
  isWhole: boolean;
  isDotted: boolean;
  flags: number; // 0 = quarter+, 1 = eighth/triplet, 2 = sixteenth
}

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
    // Denser pieces (16th notes / triplets) look cleaner with 2–3 measures per system
    const avgNotesPerBar = score.notes.length / totalMeasures;
    if (avgNotesPerBar >= 15) return 2;
    if (avgNotesPerBar >= 9) return 3;
    return 4;
  }, [settings.measuresPerLine, score.notes.length, totalMeasures]);

  const numSystems = Math.ceil(totalMeasures / measuresPerLine);

  const SVG_WIDTH = 980;
  const LEFT_MARGIN = 32;
  const RIGHT_MARGIN = 26;
  const CLEF_AREA_WIDTH = 56 + Math.abs(keyInfo.fifths) * 10;
  const TIME_SIG_WIDTH = 28;

  // Group notes by 0-indexed measure
  const notesByMeasure = useMemo(() => {
    const map: ScoreNote[][] = Array.from({ length: totalMeasures }, () => []);
    for (const note of score.notes) {
      const mIdx = Math.min(totalMeasures - 1, Math.max(0, Math.floor((note.startBeat + 0.0005) / beatsPerMeasure)));
      map[mIdx].push(note);
    }
    return map;
  }, [score.notes, totalMeasures, beatsPerMeasure]);

  // Auto-scroll smoothly when playhead advances to a new system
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

  const handleExportSvg = async () => {
    if (!svgRef.current) return;
    const clone = svgRef.current.cloneNode(true) as SVGSVGElement;
    clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    // Embed solid background rectangle for standalone viewing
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

    const blob = new Blob([svgString], {
      type: 'image/svg+xml;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    a.click();
    URL.revokeObjectURL(url);
  };

  const totalSvgHeight = numSystems * SYSTEM_HEIGHT + 24;

  return (
    <div
      ref={scrollContainerRef}
      className="relative h-full w-full overflow-y-auto overflow-x-auto px-4 py-2 md:px-7 md:py-2.5"
    >
      {/* Floating quick action pill inside sheet viewport */}
      <div className="sticky top-0 z-20 mb-2 flex items-center justify-between gap-2 pointer-events-none">
        <div
          className="pointer-events-auto inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs backdrop-blur-md transition-all"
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
          <span className="hidden sm:inline text-[11px]" style={{ color: preset.textMuted }}>
            点击小节跳转 · Shift+点击设 A-B 循环
          </span>
        </div>

        <div className="pointer-events-auto flex items-center gap-1.5">
          {loopRange.enabled && (
            <span
              className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium backdrop-blur-md"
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
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium backdrop-blur-md transition hover:scale-[1.02] cursor-pointer"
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
            onClick={handleExportSvg}
            className="inline-flex h-7 w-7 items-center justify-center rounded-full backdrop-blur-md transition hover:scale-105 cursor-pointer"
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
            className="inline-flex h-7 w-7 items-center justify-center rounded-full backdrop-blur-md transition hover:scale-105 cursor-pointer"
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

      {/* The Beautified Paper Sheet */}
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
        {/* Optional subtle organic paper texture */}
        {settings.showPaperTexture && preset.paperTextureOpacity > 0 && (
          <div
            className="paper-grain pointer-events-none absolute inset-0"
            style={{ opacity: preset.paperTextureOpacity }}
          />
        )}

        {/* Optional bespoke editorial artwork vignette banner */}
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
              className="absolute top-3 right-4 rounded-full px-2.5 py-0.5 text-[10px] tracking-[0.18em] uppercase backdrop-blur-md"
              style={{
                backgroundColor: preset.isDark ? 'rgba(13,19,34,0.65)' : 'rgba(255,255,255,0.72)',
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
          {/* Decorative top hairline ornament */}
          <div className="mx-auto mb-1 flex items-center justify-center gap-3 opacity-65">
            <span className="h-px w-10" style={{ backgroundColor: preset.accent }} />
            <span className="text-[10px] tracking-[0.25em] uppercase" style={{ color: preset.accent }}>
              {score.era || score.category} · {score.grade}
            </span>
            <span className="h-px w-10" style={{ backgroundColor: preset.accent }} />
          </div>

          <h1
            className="m-0 text-xl sm:text-2xl font-semibold tracking-tight"
            style={{
              fontFamily: preset.titleFont,
              color: preset.inkPrimary,
            }}
          >
            {score.title}
          </h1>
          {score.subtitle && (
            <p
              className="mt-0 text-xs italic"
              style={{
                fontFamily: preset.titleFont,
                color: preset.inkSecondary,
              }}
            >
              {score.subtitle}
            </p>
          )}

          {/* Composer + Musical metadata row */}
          <div
            className="mt-2 flex flex-wrap items-center justify-between gap-2 border-b pb-1.5 text-xs"
            style={{
              borderColor: preset.paperEdge,
              color: preset.inkSecondary,
            }}
          >
            <div className="flex items-center gap-3 font-mono text-[11px]">
              <span>♩ = {score.bpm} BPM</span>
              <span>·</span>
              <span>{keyInfo.label} ({score.keySignature})</span>
              <span>·</span>
              <span>
                {score.timeSignature[0]}/{score.timeSignature[1]}
              </span>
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
        <div className="relative px-2 pb-6 sm:px-4">
          <svg
            ref={svgRef}
            viewBox={`0 0 ${SVG_WIDTH} ${totalSvgHeight}`}
            className="block w-full h-auto select-none"
            style={{ overflow: 'visible' }}
          >
            <defs>
              {/* Luminous glow filters for active & waiting notes */}
              <filter id="cadenza-glow-rh" x="-80%" y="-80%" width="260%" height="260%">
                <feGaussianBlur stdDeviation="4.5" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
              <filter id="cadenza-glow-lh" x="-80%" y="-80%" width="260%" height="260%">
                <feGaussianBlur stdDeviation="4.5" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
              <linearGradient id="cadenza-playhead-grad" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor={preset.playheadColor} stopOpacity="0" />
                <stop offset="50%" stopColor={preset.playheadColor} stopOpacity="0.34" />
                <stop offset="100%" stopColor={preset.playheadColor} stopOpacity="0" />
              </linearGradient>
            </defs>

            {Array.from({ length: numSystems }).map((_, sysIdx) => {
              const startMeasureIdx = sysIdx * measuresPerLine;
              const endMeasureIdx = Math.min(totalMeasures, startMeasureIdx + measuresPerLine);
              const barsInThisSystem = endMeasureIdx - startMeasureIdx;
              const sysTop = sysIdx * SYSTEM_HEIGHT + 8;

              const headerW = CLEF_AREA_WIDTH + (sysIdx === 0 ? TIME_SIG_WIDTH : 6);
              const contentStartX = LEFT_MARGIN + headerW;
              const availableWidth = SVG_WIDTH - RIGHT_MARGIN - contentStartX;
              const measureWidth = availableWidth / measuresPerLine;
              const systemEndX = contentStartX + measureWidth * barsInThisSystem;

              const keyCount = Math.abs(keyInfo.fifths);
              const isSharpKey = keyInfo.fifths > 0;

              return (
                <g key={`sys-${sysIdx}`} transform={`translate(0, ${sysTop})`} data-system-index={sysIdx}>
                  {/* Grand Staff Curly Brace */}
                  <path
                    d={`M ${LEFT_MARGIN - 3} ${TREBLE_TOP_Y}
                        C ${LEFT_MARGIN - 16} ${TREBLE_TOP_Y + 22}, ${LEFT_MARGIN - 6} ${(TREBLE_BOTTOM_Y + BASS_TOP_Y) / 2 - 14}, ${LEFT_MARGIN - 17} ${(TREBLE_BOTTOM_Y + BASS_TOP_Y) / 2}
                        C ${LEFT_MARGIN - 6} ${(TREBLE_BOTTOM_Y + BASS_TOP_Y) / 2 + 14}, ${LEFT_MARGIN - 16} ${BASS_BOTTOM_Y - 22}, ${LEFT_MARGIN - 3} ${BASS_BOTTOM_Y}`}
                    fill="none"
                    stroke={preset.barLine}
                    strokeWidth="2.1"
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
                  <TrebleClefGlyph x={LEFT_MARGIN + 9} y={TREBLE_TOP_Y + 4} color={preset.inkPrimary} />
                  <BassClefGlyph x={LEFT_MARGIN + 10} y={BASS_TOP_Y + 3} color={preset.inkPrimary} />

                  {/* Key Signature Accidentals */}
                  {Array.from({ length: keyCount }).map((__, kIdx) => {
                    const kx = LEFT_MARGIN + 42 + kIdx * 9.5;
                    const tDiatonic = isSharpKey
                      ? TREBLE_SHARP_DIATONIC[kIdx]
                      : TREBLE_FLAT_DIATONIC[kIdx];
                    const bDiatonic = isSharpKey
                      ? BASS_SHARP_DIATONIC[kIdx]
                      : BASS_FLAT_DIATONIC[kIdx];
                    return (
                      <g key={`ks-${kIdx}`}>
                        {isSharpKey ? (
                          <>
                            <SharpGlyph x={kx} y={diatonicToY(tDiatonic, 'right')} color={preset.inkPrimary} scale={0.85} />
                            <SharpGlyph x={kx} y={diatonicToY(bDiatonic, 'left')} color={preset.inkPrimary} scale={0.85} />
                          </>
                        ) : (
                          <>
                            <FlatGlyph x={kx} y={diatonicToY(tDiatonic, 'right')} color={preset.inkPrimary} scale={0.85} />
                            <FlatGlyph x={kx} y={diatonicToY(bDiatonic, 'left')} color={preset.inkPrimary} scale={0.85} />
                          </>
                        )}
                      </g>
                    );
                  })}

                  {/* Time Signature (only on first system) */}
                  {sysIdx === 0 && (
                    <g
                      fill={preset.inkPrimary}
                      fontFamily={preset.titleFont}
                      fontWeight="700"
                      fontSize="19"
                      textAnchor="middle"
                    >
                      <text x={LEFT_MARGIN + CLEF_AREA_WIDTH + 9} y={TREBLE_TOP_Y + 16}>
                        {score.timeSignature[0]}
                      </text>
                      <text x={LEFT_MARGIN + CLEF_AREA_WIDTH + 9} y={TREBLE_TOP_Y + 34}>
                        {score.timeSignature[1]}
                      </text>
                      <text x={LEFT_MARGIN + CLEF_AREA_WIDTH + 9} y={BASS_TOP_Y + 16}>
                        {score.timeSignature[0]}
                      </text>
                      <text x={LEFT_MARGIN + CLEF_AREA_WIDTH + 9} y={BASS_TOP_Y + 34}>
                        {score.timeSignature[1]}
                      </text>
                    </g>
                  )}

                  {/* Measures in this system */}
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
                      currentBeat >= measureStartBeat - 0.001 &&
                      currentBeat < measureStartBeat + beatsPerMeasure - 0.001;

                    const barNotes = notesByMeasure[mIdx] || [];
                    const innerPadLeft = 18;
                    const innerPadRight = 14;
                    const usableW = measureWidth - innerPadLeft - innerPadRight;

                    // Compute accidental state per measure so repeated pitches don't spam accidentals
                    const seenAcc = new Map<string, string>();
                    const positioned: PositionedNote[] = barNotes.map((note) => {
                      const localBeat = Math.max(0, note.startBeat - measureStartBeat);
                      const frac = localBeat / beatsPerMeasure;
                      const nx = mx + innerPadLeft + frac * usableW;
                      const sp = midiToStaffPitch(note.midi, score.keySignature);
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
                        Math.abs(d - 3) < 0.08 ||
                        Math.abs(d - 1.5) < 0.08 ||
                        Math.abs(d - 0.75) < 0.08;
                      const flags = d < 0.31 ? 2 : d < 0.72 ? 1 : 0;

                      return {
                        note,
                        x: nx,
                        y: ny,
                        diatonicIndex: sp.diatonicIndex,
                        accidental: displayAcc,
                        isHollow,
                        isWhole,
                        isDotted,
                        flags,
                      };
                    });

                    // Group simultaneous chord columns per hand so stems unite cleanly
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
                        if (prev && Math.abs(prev.startBeat - p.note.startBeat) < 0.02) {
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
                      const STEM_LEN = 27;

                      columns.forEach((col) => {
                        col.minY = Math.min(...col.items.map((it) => it.y));
                        col.maxY = Math.max(...col.items.map((it) => it.y));
                        const avgY = (col.minY + col.maxY) / 2;
                        col.stemUp = avgY >= midLineY;
                        col.stemX = col.stemUp ? col.x + 5.1 : col.x - 5.1;
                        col.stemTipY = col.stemUp ? col.minY - STEM_LEN : col.maxY + STEM_LEN;
                        col.flags = Math.max(...col.items.map((it) => it.flags));
                        col.isWhole = col.items.every((it) => it.isWhole);
                      });

                      // Identify contiguous beamable groups (eighth / triplet / sixteenth notes in same beat bucket)
                      const beamedColIndices = new Set<number>();
                      const beamSegments: Array<{ cols: ChordColumn[]; stemUp: boolean; y1: number; y2: number; doubleBeam: boolean }> = [];

                      let idx = 0;
                      while (idx < columns.length) {
                        if (columns[idx].flags > 0 && !columns[idx].isWhole) {
                          const group: ChordColumn[] = [columns[idx]];
                          const startBucket = Math.floor((columns[idx].startBeat - measureStartBeat + 0.001) / (beatsPerMeasure === 3 ? 1 : 2));
                          let j = idx + 1;
                          while (j < columns.length) {
                            const cand = columns[j];
                            const candBucket = Math.floor((cand.startBeat - measureStartBeat + 0.001) / (beatsPerMeasure === 3 ? 1 : 2));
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
                              g.stemX = stemUp ? g.x + 5.1 : g.x - 5.1;
                            });
                            // Compute clean horizontal or gently sloped beam Y
                            const extremeY = stemUp
                              ? Math.min(...group.map((g) => g.minY)) - 26
                              : Math.max(...group.map((g) => g.maxY)) + 26;
                            const firstY = stemUp ? group[0].minY - 26 : group[0].maxY + 26;
                            const lastY = stemUp ? group[group.length - 1].minY - 26 : group[group.length - 1].maxY + 26;
                            const rawSlope = Math.max(-7, Math.min(7, (lastY - firstY) * 0.35));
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

                      return (
                        <g key={`hand-${mIdx}-${hand}`}>
                          {/* Beams */}
                          {beamSegments.map((seg, bIdx) => {
                            const x1 = seg.cols[0].stemX;
                            const x2 = seg.cols[seg.cols.length - 1].stemX;
                            const beamColor =
                              settings.noteheadStyle === 'hand-coded'
                                ? hand === 'right'
                                  ? preset.rhColor
                                  : preset.lhColor
                                : preset.inkPrimary;
                            const secondOffset = seg.stemUp ? 5.2 : -5.2;
                            return (
                              <g key={`beam-${bIdx}`}>
                                <polygon
                                  points={`${x1},${seg.y1} ${x2},${seg.y2} ${x2},${seg.y2 + (seg.stemUp ? 3.5 : -3.5)} ${x1},${seg.y1 + (seg.stemUp ? 3.5 : -3.5)}`}
                                  fill={beamColor}
                                  opacity={0.92}
                                />
                                {seg.doubleBeam && (
                                  <polygon
                                    points={`${x1},${seg.y1 + secondOffset} ${x2},${seg.y2 + secondOffset} ${x2},${seg.y2 + secondOffset + (seg.stemUp ? 3.2 : -3.2)} ${x1},${seg.y1 + secondOffset + (seg.stemUp ? 3.2 : -3.2)}`}
                                    fill={beamColor}
                                    opacity={0.86}
                                  />
                                )}
                              </g>
                            );
                          })}

                          {/* Columns: stems, ledger lines, noteheads, accidentals, fingerings, labels */}
                          {columns.map((col, cIdx) => {
                            const colActive = col.items.some((it) => activeNoteIds.has(it.note.id));
                            const colWaiting = col.items.some((it) => waitingNoteIds.has(it.note.id));
                            const stemColor = getNoteColor(col.items[0].note, colActive, colWaiting);

                            return (
                              <g key={`col-${cIdx}`}>
                                {/* Stem + Flag (if not whole note) */}
                                {!col.isWhole && (
                                  <>
                                    <line
                                      x1={col.stemX}
                                      y1={col.stemUp ? col.maxY - 1 : col.minY + 1}
                                      x2={col.stemX}
                                      y2={col.stemTipY}
                                      stroke={stemColor}
                                      strokeWidth={colActive ? 1.7 : 1.25}
                                    />
                                    {!beamedColIndices.has(cIdx) && col.flags > 0 && (
                                      <g fill="none" stroke={stemColor} strokeWidth="1.8" strokeLinecap="round">
                                        {col.stemUp ? (
                                          <>
                                            <path
                                              d={`M ${col.stemX} ${col.stemTipY} C ${col.stemX + 6} ${col.stemTipY + 4}, ${col.stemX + 9} ${col.stemTipY + 11}, ${col.stemX + 4.5} ${col.stemTipY + 17}`}
                                            />
                                            {col.flags >= 2 && (
                                              <path
                                                d={`M ${col.stemX} ${col.stemTipY + 6} C ${col.stemX + 6} ${col.stemTipY + 10}, ${col.stemX + 8.5} ${col.stemTipY + 16}, ${col.stemX + 4} ${col.stemTipY + 21}`}
                                              />
                                            )}
                                          </>
                                        ) : (
                                          <>
                                            <path
                                              d={`M ${col.stemX} ${col.stemTipY} C ${col.stemX + 6} ${col.stemTipY - 4}, ${col.stemX + 9} ${col.stemTipY - 11}, ${col.stemX + 4.5} ${col.stemTipY - 17}`}
                                            />
                                            {col.flags >= 2 && (
                                              <path
                                                d={`M ${col.stemX} ${col.stemTipY - 6} C ${col.stemX + 6} ${col.stemTipY - 10}, ${col.stemX + 8.5} ${col.stemTipY - 16}, ${col.stemX + 4} ${col.stemTipY - 21}`}
                                              />
                                            )}
                                          </>
                                        )}
                                      </g>
                                    )}
                                  </>
                                )}

                                {/* Individual notes inside chord column */}
                                {col.items.map((p, nIdx) => {
                                  const isActive = activeNoteIds.has(p.note.id);
                                  const isWaiting = waitingNoteIds.has(p.note.id);
                                  const color = getNoteColor(p.note, isActive, isWaiting);
                                  const glowFilter = isActive
                                    ? hand === 'right'
                                      ? 'url(#cadenza-glow-rh)'
                                      : 'url(#cadenza-glow-lh)'
                                    : undefined;

                                  // Compute ledger lines needed for this note
                                  const ledgers: number[] = [];
                                  const staffBottomDia = hand === 'right' ? 30 : 18;
                                  const staffTopDia = hand === 'right' ? 38 : 26;
                                  if (p.diatonicIndex < staffBottomDia) {
                                    for (let d = staffBottomDia - 2; d >= p.diatonicIndex; d -= 2) {
                                      ledgers.push(diatonicToY(d, hand));
                                    }
                                  } else if (p.diatonicIndex > staffTopDia) {
                                    for (let d = staffTopDia + 2; d <= p.diatonicIndex; d += 2) {
                                      ledgers.push(diatonicToY(d, hand));
                                    }
                                  }

                                  const labelText =
                                    settings.noteLabelMode === 'pitch'
                                      ? midiToNoteName(p.note.midi, keyInfo.preferFlats)
                                      : settings.noteLabelMode === 'solfege'
                                        ? midiToSolfege(p.note.midi, keyInfo.preferFlats)
                                        : settings.noteLabelMode === 'jianpu'
                                          ? midiToJianpu(p.note.midi, keyInfo.preferFlats)
                                          : '';

                                  return (
                                    <g key={p.note.id}>
                                      {/* Ledger lines */}
                                      {ledgers.map((ly, lIdx) => (
                                        <line
                                          key={`led-${lIdx}`}
                                          x1={p.x - 9.5}
                                          y1={ly}
                                          x2={p.x + 9.5}
                                          y2={ly}
                                          stroke={preset.barLine}
                                          strokeWidth="1.05"
                                        />
                                      ))}

                                      {/* Active or Wait-Mode Halo */}
                                      {isWaiting && (
                                        <circle
                                          cx={p.x}
                                          cy={p.y}
                                          r="11.5"
                                          fill={preset.guideGlow}
                                          opacity="0.34"
                                          stroke={preset.guideColor}
                                          strokeWidth="1.6"
                                        />
                                      )}
                                      {isActive && (
                                        <circle
                                          cx={p.x}
                                          cy={p.y}
                                          r="10.5"
                                          fill={hand === 'right' ? preset.rhGlow : preset.lhGlow}
                                          opacity="0.38"
                                        />
                                      )}

                                      {/* Accidental */}
                                      {p.accidental && (
                                        <AccidentalVector
                                          acc={p.accidental}
                                          x={p.x - 11.5}
                                          y={p.y}
                                          color={color}
                                          scale={0.8}
                                        />
                                      )}

                                      {/* Notehead (Classic tilted ellipse OR Petal diamond-oval) */}
                                      {settings.noteheadStyle === 'petal' ? (
                                        <path
                                          d={`M ${p.x - 6.2} ${p.y} Q ${p.x} ${p.y - 5.2} ${p.x + 6.2} ${p.y} Q ${p.x} ${p.y + 5.2} ${p.x - 6.2} ${p.y} Z`}
                                          transform={`rotate(-18 ${p.x} ${p.y})`}
                                          fill={p.isHollow ? preset.paperBg : color}
                                          stroke={color}
                                          strokeWidth={p.isHollow ? 1.85 : 1}
                                          filter={glowFilter}
                                        />
                                      ) : (
                                        <ellipse
                                          cx={p.x}
                                          cy={p.y}
                                          rx={p.isWhole ? 6.4 : 5.4}
                                          ry={3.9}
                                          transform={p.isWhole ? undefined : `rotate(-20 ${p.x} ${p.y})`}
                                          fill={p.isHollow ? preset.paperBg : color}
                                          stroke={color}
                                          strokeWidth={p.isHollow ? 1.85 : 0.7}
                                          filter={glowFilter}
                                        />
                                      )}

                                      {/* Augmentation dot */}
                                      {p.isDotted && (
                                        <circle cx={p.x + 9.2} cy={p.y - 1.5} r="1.75" fill={color} />
                                      )}

                                      {/* Fingering Badge (show on outermost note of chord for clarity) */}
                                      {settings.showFingerings &&
                                        p.note.finger &&
                                        ((hand === 'right' && nIdx === col.items.length - 1) ||
                                          (hand === 'left' && nIdx === 0)) && (
                                          <g
                                            transform={`translate(${p.x}, ${
                                              hand === 'right'
                                                ? Math.min(TREBLE_TOP_Y - 12, col.minY - 14)
                                                : Math.max(BASS_BOTTOM_Y + 15, col.maxY + 15)
                                            })`}
                                          >
                                            <circle
                                              r="6.4"
                                              fill={isActive || isWaiting ? color : preset.accentSoft}
                                              stroke={color}
                                              strokeWidth="0.7"
                                              opacity={isActive || isWaiting ? 1 : 0.85}
                                            />
                                            <text
                                              y="3.1"
                                              textAnchor="middle"
                                              fontSize="8.5"
                                              fontWeight="700"
                                              fontFamily="var(--font-mono)"
                                              fill={isActive || isWaiting ? '#FFFFFF' : color}
                                            >
                                              {p.note.finger}
                                            </text>
                                          </g>
                                        )}

                                      {/* Optional Note Label (Pitch / Solfege / Jianpu) */}
                                      {labelText &&
                                        ((hand === 'right' && nIdx === col.items.length - 1) ||
                                          (hand === 'left' && nIdx === 0)) && (
                                          <text
                                            x={p.x}
                                            y={
                                              hand === 'right'
                                                ? Math.max(TREBLE_BOTTOM_Y + 28, (!col.stemUp ? col.stemTipY + 11 : TREBLE_BOTTOM_Y + 20))
                                                : BASS_BOTTOM_Y + (settings.showFingerings ? 30 : 18)
                                            }
                                            textAnchor="middle"
                                            fontSize="8"
                                            fontWeight={isActive ? '700' : '500'}
                                            fontFamily="var(--font-mono)"
                                            fill={isActive ? color : preset.inkSecondary}
                                            opacity={isActive ? 1 : 0.78}
                                          >
                                            {labelText}
                                          </text>
                                        )}

                                      {/* Dynamics Marking (e.g. pp, mf) */}
                                      {settings.showDynamics && p.note.dynamic && (
                                        <text
                                          x={p.x}
                                          y={(TREBLE_BOTTOM_Y + BASS_TOP_Y) / 2 + 6}
                                          textAnchor="middle"
                                          fontSize="13.5"
                                          fontWeight="700"
                                          fontStyle="italic"
                                          fontFamily={preset.titleFont}
                                          fill={preset.accent}
                                        >
                                          {p.note.dynamic}
                                        </text>
                                      )}

                                      {/* Pedal Marking */}
                                      {settings.showDynamics && p.note.pedal === 'down' && (
                                        <text
                                          x={p.x}
                                          y={BASS_BOTTOM_Y + (labelText ? 42 : 34)}
                                          textAnchor="middle"
                                          fontSize="9.5"
                                          fontStyle="italic"
                                          fontFamily={preset.titleFont}
                                          fill={preset.inkSecondary}
                                          opacity="0.75"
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

                    // Playhead X inside this measure
                    const localPlayFrac = isActiveMeasure
                      ? Math.max(0, Math.min(1, (currentBeat - measureStartBeat) / beatsPerMeasure))
                      : -1;
                    const playheadX = mx + innerPadLeft + localPlayFrac * usableW;

                    return (
                      <g key={`bar-${mIdx}`}>
                        {/* Clickable measure hitbox (click to seek, Shift+click to set A-B loop) */}
                        <rect
                          x={mx}
                          y={TREBLE_TOP_Y - 22}
                          width={measureWidth}
                          height={BASS_BOTTOM_Y - TREBLE_TOP_Y + 50}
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

                        {/* Measure Number */}
                        {settings.showMeasureNumbers && (
                          <text
                            x={mx + 5}
                            y={TREBLE_TOP_Y - 12}
                            fontSize="9.5"
                            fontStyle="italic"
                            fontFamily={preset.titleFont}
                            fill={isActiveMeasure ? preset.accent : preset.inkSecondary}
                            fontWeight={isActiveMeasure ? '700' : '500'}
                          >
                            {measureNumber}
                          </text>
                        )}

                        {/* Loop A/B Marker Pills */}
                        {loopRange.enabled && measureNumber === loopRange.startMeasure && (
                          <g transform={`translate(${mx + 22}, ${TREBLE_TOP_Y - 20})`}>
                            <rect width="15" height="12" rx="3" fill={preset.accent} />
                            <text x="7.5" y="9" textAnchor="middle" fontSize="8" fontWeight="700" fill={preset.accentContrast}>
                              A
                            </text>
                          </g>
                        )}
                        {loopRange.enabled && measureNumber === loopRange.endMeasure && (
                          <g transform={`translate(${mx + measureWidth - 20}, ${TREBLE_TOP_Y - 20})`}>
                            <rect width="15" height="12" rx="3" fill={preset.accent} />
                            <text x="7.5" y="9" textAnchor="middle" fontSize="8" fontWeight="700" fill={preset.accentContrast}>
                              B
                            </text>
                          </g>
                        )}

                        {/* Active Luminous Playhead Beam */}
                        {isActiveMeasure && (
                          <g className="pointer-events-none">
                            <rect
                              x={playheadX - 14}
                              y={TREBLE_TOP_Y - 14}
                              width="28"
                              height={BASS_BOTTOM_Y - TREBLE_TOP_Y + 28}
                              fill="url(#cadenza-playhead-grad)"
                            />
                            <line
                              x1={playheadX}
                              y1={TREBLE_TOP_Y - 14}
                              x2={playheadX}
                              y2={BASS_BOTTOM_Y + 14}
                              stroke={preset.playheadColor}
                              strokeWidth="2"
                              strokeLinecap="round"
                              opacity="0.92"
                            />
                            <circle cx={playheadX} cy={TREBLE_TOP_Y - 14} r="3.4" fill={preset.playheadColor} />
                          </g>
                        )}

                        {/* Render Treble & Bass Notes */}
                        {renderHandGroup('right')}
                        {renderHandGroup('left')}

                        {/* Measure Right Barline (Final Double Barline on last measure) */}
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
            })}
          </svg>
        </div>
      </div>
    </div>
  );
};
