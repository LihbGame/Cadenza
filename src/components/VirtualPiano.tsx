import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ActiveNoteVisual, KeyboardRange } from '../types/music';
import { VisualPreset } from '../themes/presets';
import {
  detectChordOrInterval,
  getComputerKeyLabelForMidi,
  midiToNoteName,
} from '../utils/musicTheory';
import { liveVisualBus } from '../utils/liveVisualBus';
import { computePianoKeyLayout } from './FallingNotesCanvas';

interface VirtualPianoProps {
  preset: VisualPreset;
  keyboardRange: KeyboardRange;
  userActiveNotes: Map<number, ActiveNoteVisual>;
  guideNotes: Map<number, { finger?: number; hand: 'right' | 'left' }>;
  scaleHintNotes: Map<number, { finger?: number; isRoot?: boolean }>;
  sustainActive: boolean;
  showKeyHints: boolean;
  showFingerings: boolean;
  baseOctaveMidi: number;
  onUserNoteOn: (midi: number, velocity?: number) => void;
  onUserNoteOff: (midi: number) => void;
  onToggleSustain: () => void;
  onChangeRange: (range: KeyboardRange) => void;
}

interface MemoKeyProps {
  midi: number;
  xFrac: number;
  wFrac: number;
  isActive: boolean;
  activeColor: string | null;
  activeGlow: string | null;
  isGuide: boolean;
  guideColor: string;
  scaleHintColor: string | null;
  scaleHintFinger: number | undefined;
  fingerNum: number | undefined;
  shortcut: string | null;
  isC: boolean;
  isMiddleC: boolean;
  accentColor: string;
  noteLabel: string;
  showFingerings: boolean;
  is88: boolean;
  whiteKeyBg: string;
  whiteKeyGradient: string;
  whiteKeyBorder: string;
  blackKeyGradient: string;
  onKeyDown: (midi: number, e: React.PointerEvent) => void;
  onKeyEnter: (midi: number) => void;
}

/**
 * Per-key React.memo white piano key:
 * When 2 keys strike during fast runs, the other 86 keys skip React reconciliation completely!
 */
const MemoWhiteKey = React.memo<MemoKeyProps>(({
  midi,
  xFrac,
  wFrac,
  isActive,
  activeColor,
  activeGlow,
  isGuide,
  guideColor,
  scaleHintColor,
  scaleHintFinger,
  fingerNum,
  shortcut,
  isC,
  isMiddleC,
  accentColor,
  noteLabel,
  showFingerings,
  is88,
  whiteKeyBg,
  whiteKeyGradient,
  whiteKeyBorder,
  onKeyDown,
  onKeyEnter,
}) => (
  <div
    onPointerDown={(e) => onKeyDown(midi, e)}
    onPointerEnter={() => onKeyEnter(midi)}
    className="piano-white-key absolute top-0 bottom-0 flex flex-col items-center justify-end pb-2 cursor-pointer"
    style={{
      left: `${xFrac * 100}%`,
      width: `${wFrac * 100}%`,
      borderRight: `1px solid ${whiteKeyBorder}`,
      borderBottomLeftRadius: '5px',
      borderBottomRightRadius: '5px',
      transform: isActive ? 'translate3d(0, 3px, 0) scaleY(0.992)' : 'translate3d(0, 0, 0)',
      backgroundColor: whiteKeyBg,
      backgroundImage: activeColor
        ? `linear-gradient(180deg, ${activeColor}1A 0%, ${activeColor}45 30%, ${activeColor}99 66%, ${activeColor}F0 92%, ${activeColor} 100%), ${whiteKeyGradient}`
        : isGuide
          ? `linear-gradient(180deg, ${guideColor}0D 0%, ${guideColor}2E 52%, ${guideColor}75 100%), ${whiteKeyGradient}`
          : whiteKeyGradient,
      boxShadow: activeColor && activeGlow
        ? `inset 0 3px 6px rgba(0,0,0,0.14), inset 0 -3px 5px rgba(0,0,0,0.16), inset 1px 0 0 rgba(255,255,255,0.32), 0 2px 14px ${activeGlow}`
        : 'inset 0 -5px 6px rgba(0,0,0,0.1), inset 0 1px 0 rgba(255,255,255,0.9)',
      zIndex: isActive ? 4 : 1,
    }}
  >
    {isGuide && !isActive && (
      <div
        className="animate-guide-ring pointer-events-none absolute bottom-9 h-5 w-5 rounded-full border-2"
        style={{
          borderColor: guideColor,
          backgroundColor: `${guideColor}25`,
        }}
      />
    )}

    {scaleHintColor && !isActive && !isGuide && (
      <div
        className="pointer-events-none absolute bottom-9 flex h-4.5 w-4.5 items-center justify-center rounded-full text-[9px] font-bold text-white shadow-sm"
        style={{ backgroundColor: scaleHintColor }}
      >
        {scaleHintFinger ?? '•'}
      </div>
    )}

    {showFingerings && fingerNum && (isActive || isGuide) && (
      <div
        className="pointer-events-none mb-1 flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold text-white shadow-sm"
        style={{
          backgroundColor: activeColor ?? guideColor,
          border: isActive ? '1.5px solid rgba(255,255,255,0.82)' : undefined,
        }}
      >
        {fingerNum}
      </div>
    )}

    {shortcut && !is88 && (
      <span
        className="pointer-events-none mb-0.5 rounded px-1 py-0 text-[9px] font-mono font-semibold leading-tight"
        style={{
          backgroundColor: isActive ? 'rgba(255,255,255,0.88)' : 'rgba(30,25,20,0.08)',
          color: isActive ? '#111' : 'rgba(40,35,30,0.58)',
        }}
      >
        {shortcut}
      </span>
    )}

    {isC && (
      <span
        className="pointer-events-none font-mono text-[9px] font-semibold tracking-tight"
        style={{
          color: isActive ? '#FFFFFF' : isMiddleC ? accentColor : 'rgba(60, 52, 44, 0.5)',
          textShadow: isActive ? '0 1px 2px rgba(0,0,0,0.35)' : undefined,
        }}
      >
        {noteLabel}
      </span>
    )}
  </div>
));

const MemoBlackKey = React.memo<MemoKeyProps>(({
  midi,
  xFrac,
  wFrac,
  isActive,
  activeColor,
  activeGlow,
  isGuide,
  guideColor,
  scaleHintColor,
  scaleHintFinger,
  fingerNum,
  shortcut,
  showFingerings,
  is88,
  blackKeyGradient,
  onKeyDown,
  onKeyEnter,
}) => (
  <div
    onPointerDown={(e) => onKeyDown(midi, e)}
    onPointerEnter={() => onKeyEnter(midi)}
    className="piano-black-key absolute top-0 flex flex-col items-center justify-end pb-2 cursor-pointer"
    style={{
      left: `${xFrac * 100}%`,
      width: `${wFrac * 100}%`,
      height: '62%',
      borderBottomLeftRadius: '4px',
      borderBottomRightRadius: '4px',
      transform: isActive ? 'translate3d(0, 3px, 0) scaleY(0.985)' : 'translate3d(0, 0, 0)',
      background: activeColor
        ? `linear-gradient(180deg, #1E1C1A 0%, ${activeColor} 78%, #FFFFFF 100%)`
        : isGuide
          ? `linear-gradient(180deg, #252020 0%, ${guideColor}B8 90%, ${guideColor} 100%)`
          : blackKeyGradient,
      boxShadow: activeColor && activeGlow
        ? `0 2px 12px ${activeGlow}, inset 0 0 0 1px rgba(255,255,255,0.45)`
        : '0 4px 7px rgba(0,0,0,0.55), inset 0 -4px 4px rgba(255,255,255,0.08), inset 1px 0 0 rgba(255,255,255,0.1)',
      zIndex: isActive ? 15 : 10,
    }}
  >
    {scaleHintColor && !isActive && !isGuide && (
      <div
        className="pointer-events-none mb-1 flex h-3.5 w-3.5 items-center justify-center rounded-full text-[8px] font-bold text-white"
        style={{ backgroundColor: scaleHintColor }}
      >
        {scaleHintFinger ?? ''}
      </div>
    )}

    {showFingerings && fingerNum && (isActive || isGuide) && (
      <span
        className="pointer-events-none mb-0.5 flex h-4 w-4 items-center justify-center rounded-full text-[9px] font-bold text-white"
        style={{ backgroundColor: activeColor ?? guideColor }}
      >
        {fingerNum}
      </span>
    )}

    {shortcut && !is88 && (
      <span className="pointer-events-none font-mono text-[8px] text-white/45">
        {shortcut}
      </span>
    )}
  </div>
));

export const VirtualPiano: React.FC<VirtualPianoProps> = React.memo(({
  preset,
  keyboardRange,
  userActiveNotes,
  guideNotes,
  scaleHintNotes,
  sustainActive,
  showKeyHints,
  showFingerings,
  baseOctaveMidi,
  onUserNoteOn,
  onUserNoteOff,
  onToggleSustain,
  onChangeRange,
}) => {
  const layout = useMemo(() => computePianoKeyLayout(keyboardRange), [keyboardRange]);
  const whiteKeys = useMemo(() => layout.keys.filter((k) => !k.isBlack), [layout]);
  const blackKeys = useMemo(() => layout.keys.filter((k) => k.isBlack), [layout]);

  // Subscribe directly to out-of-band liveVisualBus so auto-play updates ONLY changed piano keys (0 App renders!)
  const [autoActiveNotes, setAutoActiveNotes] = useState<Map<number, ActiveNoteVisual>>(
    () => liveVisualBus.getSnapshot().autoActiveNotes
  );
  useEffect(() => {
    return liveVisualBus.subscribe((snap) => {
      setAutoActiveNotes(snap.autoActiveNotes);
    });
  }, []);

  const activeNotes = useMemo(() => {
    if (userActiveNotes.size === 0) return autoActiveNotes;
    if (autoActiveNotes.size === 0) return userActiveNotes;
    const merged = new Map<number, ActiveNoteVisual>(autoActiveNotes);
    userActiveNotes.forEach((v, k) => merged.set(k, v));
    return merged;
  }, [autoActiveNotes, userActiveNotes]);

  const pointerDownRef = useRef<boolean>(false);
  const pointerMidiRef = useRef<number | null>(null);

  const getSourceVisual = (source: ActiveNoteVisual['source']) => {
    if (source === 'auto-rh') return { color: preset.rhColor, glow: preset.rhGlow };
    if (source === 'auto-lh') return { color: preset.lhColor, glow: preset.lhGlow };
    if (source === 'user') return { color: preset.userColor, glow: preset.userGlow };
    if (source === 'guide') return { color: preset.guideColor, glow: preset.guideGlow };
    return { color: preset.accent, glow: preset.rhGlow };
  };

  const activeMidiList = useMemo(() => Array.from(activeNotes.keys()), [activeNotes]);
  const chordInfo = useMemo(() => detectChordOrInterval(activeMidiList), [activeMidiList]);

  const handleKeyPointerDown = useCallback(
    (midi: number, e: React.PointerEvent) => {
      e.preventDefault();
      pointerDownRef.current = true;
      pointerMidiRef.current = midi;
      const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
      const relY = Math.max(0.25, Math.min(1, (e.clientY - rect.top) / rect.height));
      const velocity = 0.55 + relY * 0.35;
      onUserNoteOn(midi, velocity);
    },
    [onUserNoteOn]
  );

  const handleKeyPointerEnter = useCallback(
    (midi: number) => {
      if (!pointerDownRef.current) return;
      if (pointerMidiRef.current !== null && pointerMidiRef.current !== midi) {
        onUserNoteOff(pointerMidiRef.current);
        pointerMidiRef.current = midi;
        onUserNoteOn(midi, 0.72);
      }
    },
    [onUserNoteOff, onUserNoteOn]
  );

  const handlePointerRelease = useCallback(() => {
    if (!pointerDownRef.current) return;
    pointerDownRef.current = false;
    if (pointerMidiRef.current !== null) {
      onUserNoteOff(pointerMidiRef.current);
      pointerMidiRef.current = null;
    }
  }, [onUserNoteOff]);

  const is88 = keyboardRange === '88';

  return (
    <div
      className="relative w-full select-none"
      onPointerUp={handlePointerRelease}
      onPointerLeave={handlePointerRelease}
    >
      {/* Sculpted Piano Fallboard Trim + Live Chord Badge + Range Selector */}
      <div
        className="relative flex items-center justify-between px-4 py-1.5"
        style={{
          background: `linear-gradient(180deg, ${preset.pianoWoodTop} 0%, ${preset.pianoWoodBottom} 100%)`,
          borderTop: '1px solid rgba(255,255,255,0.08)',
        }}
      >
        {/* Left: Live Chord / Interval Detection */}
        <div className="flex items-center gap-2.5 min-w-0 max-w-[36%]">
          <div className="flex items-center gap-1.5 shrink-0">
            <span
              className="h-2 w-2 rounded-full"
              style={{
                backgroundColor: chordInfo ? preset.accent : 'rgba(255,255,255,0.22)',
                boxShadow: chordInfo ? `0 0 10px ${preset.accent}` : 'none',
              }}
            />
            <span
              className="font-mono text-xs font-semibold tracking-wide"
              style={{ color: preset.pianoFallboardText }}
            >
              {chordInfo ? chordInfo.symbol : 'Cadenza Grand'}
            </span>
          </div>
          {chordInfo && (
            <span
              className="hidden sm:inline truncate text-[11px]"
              style={{ color: preset.pianoFallboardMuted }}
            >
              {chordInfo.detail}
            </span>
          )}
        </div>

        {/* Center subtle maker inlay — strictly pinned to geometric center (ZERO movement!) */}
        <div
          className="pointer-events-none hidden md:block absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap text-[10px] tracking-[0.38em] uppercase opacity-65"
          style={{ fontFamily: preset.titleFont, color: preset.pianoInlayColor }}
        >
          CADENZA · ATELIER
        </div>

        {/* Right: Sustain Pedal & Key Range Switch */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleSustain}
            className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-medium cursor-pointer"
            style={{
              backgroundColor: sustainActive ? `${preset.accent}33` : 'rgba(255,255,255,0.08)',
              color: sustainActive ? preset.pianoInlayColor : preset.pianoFallboardMuted,
              border: `1px solid ${sustainActive ? preset.accent : 'rgba(255,255,255,0.14)'}`,
            }}
            title="延音踏板 (快捷键: 空格键 Space)"
          >
            <span
              className="h-1.5 w-1.5 rounded-full"
              style={{
                backgroundColor: sustainActive ? preset.accent : 'rgba(255,255,255,0.35)',
                boxShadow: sustainActive ? `0 0 8px ${preset.accent}` : 'none',
              }}
            />
            <span>延音 Ped</span>
          </button>

          <div className="inline-flex items-center rounded-full bg-white/8 p-0.5 text-[10px]">
            {(['37', '61', '88'] as KeyboardRange[]).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => onChangeRange(r)}
                className="rounded-full px-2 py-0.5 font-mono cursor-pointer"
                style={{
                  backgroundColor: keyboardRange === r ? 'rgba(255,255,255,0.22)' : 'transparent',
                  color: keyboardRange === r ? preset.pianoFallboardText : preset.pianoFallboardMuted,
                }}
              >
                {r}键
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Theme-Matched Velvet Felt Strip */}
      <div
        className="h-[5px] w-full shadow-inner"
        style={{
          background: `linear-gradient(180deg, ${preset.feltStrip} 0%, ${preset.feltStripBottom} 100%)`,
          boxShadow: 'inset 0 2px 3px rgba(0,0,0,0.45)',
        }}
      />

      {/* Interactive Piano Keybed */}
      <div
        className="relative w-full overflow-hidden"
        style={{ height: is88 ? '122px' : '136px', backgroundColor: preset.keybedBg }}
      >
        {whiteKeys.map((key) => {
          const active = activeNotes.get(key.midi);
          const guide = guideNotes.get(key.midi);
          const scaleHint = scaleHintNotes.get(key.midi);
          const activeVisual = active ? getSourceVisual(active.source) : null;
          const isC = key.midi % 12 === 0;
          return (
            <MemoWhiteKey
              key={key.midi}
              midi={key.midi}
              xFrac={key.xFrac}
              wFrac={key.wFrac}
              isActive={Boolean(active)}
              activeColor={activeVisual ? activeVisual.color : null}
              activeGlow={activeVisual ? activeVisual.glow : null}
              isGuide={Boolean(guide)}
              guideColor={preset.guideColor}
              scaleHintColor={scaleHint ? (scaleHint.isRoot ? preset.accent : preset.lhColor) : null}
              scaleHintFinger={scaleHint?.finger}
              fingerNum={active?.finger ?? guide?.finger ?? scaleHint?.finger}
              shortcut={showKeyHints ? getComputerKeyLabelForMidi(key.midi, baseOctaveMidi) : null}
              isC={isC}
              isMiddleC={key.midi === 60}
              accentColor={preset.accent}
              noteLabel={isC ? midiToNoteName(key.midi) : ''}
              showFingerings={showFingerings}
              is88={is88}
              whiteKeyBg={preset.whiteKeyBg}
              whiteKeyGradient={preset.whiteKeyGradient}
              whiteKeyBorder={preset.whiteKeyBorder}
              blackKeyGradient={preset.blackKeyGradient}
              onKeyDown={handleKeyPointerDown}
              onKeyEnter={handleKeyPointerEnter}
            />
          );
        })}

        {blackKeys.map((key) => {
          const active = activeNotes.get(key.midi);
          const guide = guideNotes.get(key.midi);
          const scaleHint = scaleHintNotes.get(key.midi);
          const activeVisual = active ? getSourceVisual(active.source) : null;
          return (
            <MemoBlackKey
              key={key.midi}
              midi={key.midi}
              xFrac={key.xFrac}
              wFrac={key.wFrac}
              isActive={Boolean(active)}
              activeColor={activeVisual ? activeVisual.color : null}
              activeGlow={activeVisual ? activeVisual.glow : null}
              isGuide={Boolean(guide)}
              guideColor={preset.guideColor}
              scaleHintColor={scaleHint ? (scaleHint.isRoot ? preset.accent : preset.lhColor) : null}
              scaleHintFinger={scaleHint?.finger}
              fingerNum={active?.finger ?? guide?.finger ?? scaleHint?.finger}
              shortcut={showKeyHints ? getComputerKeyLabelForMidi(key.midi, baseOctaveMidi) : null}
              isC={false}
              isMiddleC={false}
              accentColor={preset.accent}
              noteLabel=""
              showFingerings={showFingerings}
              is88={is88}
              whiteKeyBg={preset.whiteKeyBg}
              whiteKeyGradient={preset.whiteKeyGradient}
              whiteKeyBorder={preset.whiteKeyBorder}
              blackKeyGradient={preset.blackKeyGradient}
              onKeyDown={handleKeyPointerDown}
              onKeyEnter={handleKeyPointerEnter}
            />
          );
        })}
      </div>
    </div>
  );
});
