import React, { useMemo, useRef, useState } from 'react';
import { ActiveNoteVisual, KeyboardRange } from '../types/music';
import { VisualPreset } from '../themes/presets';
import {
  detectChordOrInterval,
  getComputerKeyLabelForMidi,
  midiToNoteName,
} from '../utils/musicTheory';
import { computePianoKeyLayout } from './FallingNotesCanvas';

interface VirtualPianoProps {
  preset: VisualPreset;
  keyboardRange: KeyboardRange;
  activeNotes: Map<number, ActiveNoteVisual>;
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

interface RippleBurst {
  id: number;
  midi: number;
  color: string;
}

export const VirtualPiano: React.FC<VirtualPianoProps> = ({
  preset,
  keyboardRange,
  activeNotes,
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

  const [ripples, setRipples] = useState<RippleBurst[]>([]);
  const pointerDownRef = useRef<boolean>(false);
  const pointerMidiRef = useRef<number | null>(null);
  const prevActiveSetRef = useRef<Set<number>>(new Set());
  const rippleIdRef = useRef(0);

  // Spawn localized key ripple whenever a note becomes newly active
  const getSourceVisual = (source: ActiveNoteVisual['source']) => {
    if (source === 'auto-rh') return { color: preset.rhColor, glow: preset.rhGlow };
    if (source === 'auto-lh') return { color: preset.lhColor, glow: preset.lhGlow };
    if (source === 'user') return { color: preset.userColor, glow: preset.userGlow };
    if (source === 'guide') return { color: preset.guideColor, glow: preset.guideGlow };
    return { color: preset.accent, glow: preset.rhGlow };
  };

  // Trigger visual ripple on newly pressed notes
  React.useEffect(() => {
    const newRipples: RippleBurst[] = [];
    const currentSet = new Set<number>();
    activeNotes.forEach((vis, midi) => {
      currentSet.add(midi);
      if (!prevActiveSetRef.current.has(midi)) {
        const { color } = getSourceVisual(vis.source);
        newRipples.push({ id: ++rippleIdRef.current, midi, color });
      }
    });
    prevActiveSetRef.current = currentSet;

    if (newRipples.length > 0) {
      setRipples((prev) => [...prev.slice(-14), ...newRipples]);
      const ids = new Set(newRipples.map((r) => r.id));
      window.setTimeout(() => {
        setRipples((prev) => prev.filter((r) => !ids.has(r.id)));
      }, 620);
    }
  }, [activeNotes]);

  const activeMidiList = useMemo(() => Array.from(activeNotes.keys()), [activeNotes]);
  const chordInfo = useMemo(() => detectChordOrInterval(activeMidiList), [activeMidiList]);

  const handleKeyPointerDown = (midi: number, e: React.PointerEvent) => {
    e.preventDefault();
    pointerDownRef.current = true;
    pointerMidiRef.current = midi;
    // Slight velocity nuance based on where vertically on the key the user clicks (lower = fuller)
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const relY = Math.max(0.25, Math.min(1, (e.clientY - rect.top) / rect.height));
    const velocity = 0.55 + relY * 0.35;
    onUserNoteOn(midi, velocity);
  };

  const handleKeyPointerEnter = (midi: number) => {
    if (!pointerDownRef.current) return;
    if (pointerMidiRef.current !== null && pointerMidiRef.current !== midi) {
      onUserNoteOff(pointerMidiRef.current);
      pointerMidiRef.current = midi;
      onUserNoteOn(midi, 0.72);
    }
  };

  const handlePointerRelease = () => {
    if (!pointerDownRef.current) return;
    pointerDownRef.current = false;
    if (pointerMidiRef.current !== null) {
      onUserNoteOff(pointerMidiRef.current);
      pointerMidiRef.current = null;
    }
  };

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
        {/* Left: Live Chord / Interval Detection (fixed max width so it never pushes center title) */}
        <div className="flex items-center gap-2.5 min-w-0 max-w-[36%]">
          <div className="flex items-center gap-1.5 shrink-0">
            <span
              className="h-2 w-2 rounded-full transition-all"
              style={{
                backgroundColor: chordInfo ? preset.accent : 'rgba(255,255,255,0.2)',
                boxShadow: chordInfo ? `0 0 10px ${preset.accent}` : 'none',
              }}
            />
            <span className="font-mono text-xs font-semibold tracking-wide text-amber-50/95">
              {chordInfo ? chordInfo.symbol : 'Cadenza Grand'}
            </span>
          </div>
          {chordInfo && (
            <span className="hidden sm:inline truncate text-[11px] text-amber-100/65">
              {chordInfo.detail}
            </span>
          )}
        </div>

        {/* Center subtle gold maker inlay — strictly pinned to geometric center (ZERO movement!) */}
        <div
          className="pointer-events-none hidden md:block absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap text-[10px] tracking-[0.38em] uppercase opacity-55"
          style={{ fontFamily: preset.titleFont, color: '#E8CFA0' }}
        >
          CADENZA · ATELIER
        </div>

        {/* Right: Sustain Pedal & Key Range Switch */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleSustain}
            className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-medium transition cursor-pointer"
            style={{
              backgroundColor: sustainActive ? 'rgba(240,184,90,0.22)' : 'rgba(255,255,255,0.07)',
              color: sustainActive ? '#F5CB76' : 'rgba(255,255,255,0.68)',
              border: `1px solid ${sustainActive ? 'rgba(240,184,90,0.55)' : 'rgba(255,255,255,0.12)'}`,
            }}
            title="延音踏板 (快捷键: 空格键 Space)"
          >
            <span
              className="h-1.5 w-1.5 rounded-full"
              style={{
                backgroundColor: sustainActive ? '#F5CB76' : 'rgba(255,255,255,0.35)',
                boxShadow: sustainActive ? '0 0 8px #F5CB76' : 'none',
              }}
            />
            <span>延音 Ped</span>
          </button>

          <div className="inline-flex items-center rounded-full bg-white/8 p-0.5 text-[10px] text-white/75">
            {(['37', '61', '88'] as KeyboardRange[]).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => onChangeRange(r)}
                className="rounded-full px-2 py-0.5 font-mono transition cursor-pointer"
                style={{
                  backgroundColor: keyboardRange === r ? 'rgba(255,255,255,0.2)' : 'transparent',
                  color: keyboardRange === r ? '#FFFFFF' : 'rgba(255,255,255,0.6)',
                }}
              >
                {r}键
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Crimson Velvet Felt Strip */}
      <div
        className="h-[5px] w-full shadow-inner"
        style={{
          background: `linear-gradient(180deg, ${preset.feltStrip} 0%, #4A0E14 100%)`,
          boxShadow: 'inset 0 2px 3px rgba(0,0,0,0.55)',
        }}
      />

      {/* Interactive Piano Keybed */}
      <div
        className="relative w-full overflow-hidden bg-neutral-950"
        style={{ height: keyboardRange === '88' ? '122px' : '136px' }}
      >
        {/* White Keys Layer */}
        {whiteKeys.map((key) => {
          const active = activeNotes.get(key.midi);
          const guide = guideNotes.get(key.midi);
          const scaleHint = scaleHintNotes.get(key.midi);
          const isMiddleC = key.midi === 60;
          const isC = key.midi % 12 === 0;
          const shortcut = showKeyHints ? getComputerKeyLabelForMidi(key.midi, baseOctaveMidi) : null;
          const keyRipples = ripples.filter((r) => r.midi === key.midi);

          const activeColors = active ? getSourceVisual(active.source) : null;
          const fingerNum = active?.finger ?? guide?.finger ?? scaleHint?.finger;

          return (
            <div
              key={key.midi}
              onPointerDown={(e) => handleKeyPointerDown(key.midi, e)}
              onPointerEnter={() => handleKeyPointerEnter(key.midi)}
              className="piano-white-key absolute top-0 bottom-0 flex flex-col items-center justify-end pb-2 cursor-pointer"
              style={{
                left: `${key.xFrac * 100}%`,
                width: `${key.wFrac * 100}%`,
                borderRight: '1px solid rgba(25, 22, 20, 0.22)',
                borderBottomLeftRadius: '5px',
                borderBottomRightRadius: '5px',
                transform: active ? 'translateY(3px) scaleY(0.992)' : 'translateY(0)',
                background: activeColors
                  ? `linear-gradient(180deg, #FFFFFF 0%, ${activeColors.color}42 46%, ${activeColors.color}C8 100%)`
                  : guide
                    ? `linear-gradient(180deg, #FFFDFC 0%, ${preset.guideColor}26 65%, ${preset.guideColor}55 100%)`
                    : 'linear-gradient(180deg, #F4F1EA 0%, #FFFFFF 12%, #FAF8F3 88%, #E9E4DA 100%)',
                boxShadow: activeColors
                  ? `inset 0 3px 10px rgba(0,0,0,0.16), 0 0 22px ${activeColors.glow}`
                  : 'inset 0 -5px 6px rgba(0,0,0,0.1), inset 0 1px 0 rgba(255,255,255,0.9)',
                zIndex: active ? 4 : 1,
              }}
            >
              {/* Luminous top reflection bar when active */}
              {activeColors && (
                <div
                  className="pointer-events-none absolute top-0 left-0 right-0 h-1.5"
                  style={{
                    backgroundColor: activeColors.color,
                    boxShadow: `0 0 14px ${activeColors.glow}`,
                  }}
                />
              )}

              {/* Wait-mode pulsing guide beacon */}
              {guide && !active && (
                <div
                  className="animate-guide-ring pointer-events-none absolute bottom-9 h-5 w-5 rounded-full border-2"
                  style={{
                    borderColor: preset.guideColor,
                    backgroundColor: `${preset.guideColor}25`,
                  }}
                />
              )}

              {/* Scale / Chord Atlas Hint Dot */}
              {scaleHint && !active && !guide && (
                <div
                  className="pointer-events-none absolute bottom-9 flex h-4.5 w-4.5 items-center justify-center rounded-full text-[9px] font-bold text-white shadow-sm"
                  style={{
                    backgroundColor: scaleHint.isRoot ? preset.accent : preset.lhColor,
                  }}
                >
                  {scaleHint.finger ?? '•'}
                </div>
              )}

              {/* Ripple bursts */}
              {keyRipples.map((rp) => (
                <span
                  key={rp.id}
                  className="animate-key-ripple pointer-events-none absolute bottom-6 left-1/2 h-8 w-8 rounded-full border-2"
                  style={{
                    borderColor: rp.color,
                    backgroundColor: `${rp.color}30`,
                  }}
                />
              ))}

              {/* Active or Guide Fingering Bubble */}
              {showFingerings && fingerNum && (active || guide) && (
                <div
                  className="animate-float-pulse pointer-events-none mb-1 flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold text-white shadow-md"
                  style={{
                    backgroundColor: activeColors ? activeColors.color : preset.guideColor,
                  }}
                >
                  {fingerNum}
                </div>
              )}

              {/* Computer keyboard keycap badge */}
              {shortcut && keyboardRange !== '88' && (
                <span
                  className="pointer-events-none mb-0.5 rounded px-1 py-0 text-[9px] font-mono font-semibold leading-tight"
                  style={{
                    backgroundColor: active ? 'rgba(255,255,255,0.88)' : 'rgba(30,25,20,0.08)',
                    color: active ? '#111' : 'rgba(40,35,30,0.58)',
                  }}
                >
                  {shortcut}
                </span>
              )}

              {/* Octave C label & Middle C indicator */}
              {isC && (
                <span
                  className="pointer-events-none font-mono text-[9px] font-semibold tracking-tight"
                  style={{
                    color: active
                      ? '#FFFFFF'
                      : isMiddleC
                        ? preset.accent
                        : 'rgba(60, 52, 44, 0.5)',
                  }}
                >
                  {midiToNoteName(key.midi)}
                </span>
              )}
            </div>
          );
        })}

        {/* Black Keys Layer */}
        {blackKeys.map((key) => {
          const active = activeNotes.get(key.midi);
          const guide = guideNotes.get(key.midi);
          const scaleHint = scaleHintNotes.get(key.midi);
          const shortcut = showKeyHints ? getComputerKeyLabelForMidi(key.midi, baseOctaveMidi) : null;
          const activeColors = active ? getSourceVisual(active.source) : null;
          const fingerNum = active?.finger ?? guide?.finger ?? scaleHint?.finger;
          const keyRipples = ripples.filter((r) => r.midi === key.midi);

          return (
            <div
              key={key.midi}
              onPointerDown={(e) => handleKeyPointerDown(key.midi, e)}
              onPointerEnter={() => handleKeyPointerEnter(key.midi)}
              className="piano-black-key absolute top-0 flex flex-col items-center justify-end pb-2 cursor-pointer"
              style={{
                left: `${key.xFrac * 100}%`,
                width: `${key.wFrac * 100}%`,
                height: '62%',
                borderBottomLeftRadius: '4px',
                borderBottomRightRadius: '4px',
                transform: active ? 'translateY(3px) scaleY(0.985)' : 'translateY(0)',
                background: activeColors
                  ? `linear-gradient(180deg, #1E1C1A 0%, ${activeColors.color} 78%, #FFFFFF 100%)`
                  : guide
                    ? `linear-gradient(180deg, #252020 0%, ${preset.guideColor}B8 90%, ${preset.guideColor} 100%)`
                    : 'linear-gradient(180deg, #2B2826 0%, #161413 78%, #2E2A27 94%, #0E0D0C 100%)',
                boxShadow: activeColors
                  ? `0 2px 16px ${activeColors.glow}, inset 0 0 0 1px rgba(255,255,255,0.45)`
                  : '0 4px 7px rgba(0,0,0,0.55), inset 0 -4px 4px rgba(255,255,255,0.08), inset 1px 0 0 rgba(255,255,255,0.1)',
                zIndex: active ? 15 : 10,
              }}
            >
              {/* Scale Hint Dot on black key */}
              {scaleHint && !active && !guide && (
                <div
                  className="pointer-events-none mb-1 flex h-3.5 w-3.5 items-center justify-center rounded-full text-[8px] font-bold text-white"
                  style={{
                    backgroundColor: scaleHint.isRoot ? preset.accent : preset.lhColor,
                  }}
                >
                  {scaleHint.finger ?? ''}
                </div>
              )}

              {/* Ripples */}
              {keyRipples.map((rp) => (
                <span
                  key={rp.id}
                  className="animate-key-ripple pointer-events-none absolute bottom-3 left-1/2 h-6 w-6 rounded-full border-2"
                  style={{ borderColor: rp.color }}
                />
              ))}

              {/* Active/Guide Fingering */}
              {showFingerings && fingerNum && (active || guide) && (
                <span
                  className="pointer-events-none mb-0.5 flex h-4 w-4 items-center justify-center rounded-full text-[9px] font-bold text-white"
                  style={{
                    backgroundColor: activeColors ? activeColors.color : preset.guideColor,
                  }}
                >
                  {fingerNum}
                </span>
              )}

              {/* Shortcut badge */}
              {shortcut && keyboardRange !== '88' && (
                <span className="pointer-events-none font-mono text-[8px] text-white/45">
                  {shortcut}
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
