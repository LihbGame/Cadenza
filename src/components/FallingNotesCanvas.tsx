import React, { useCallback, useEffect, useMemo, useRef } from 'react';
import { KeyboardRange, Score, ScoreNote } from '../types/music';
import { VisualPreset } from '../themes/presets';
import { getKeyboardBounds, isBlackKey, midiToNoteName } from '../utils/musicTheory';
import {
  BeamInstanceInput,
  hexToRgbNorm,
  NoteInstanceInput,
  WebGLStageEngine,
} from '../graphics/webglStageEngine';

export interface KeyLayoutMetric {
  midi: number;
  isBlack: boolean;
  xFrac: number; // 0..1 relative to full piano width
  wFrac: number; // 0..1 relative to full piano width
}

// Shared exact acoustic keyboard geometry calculator (used by BOTH FallingNotesCanvas and VirtualPiano for pixel-perfect 1:1 alignment!)
export function computePianoKeyLayout(range: KeyboardRange): {
  keys: KeyLayoutMetric[];
  whiteCount: number;
  byMidi: Map<number, KeyLayoutMetric>;
} {
  const { startMidi, endMidi } = getKeyboardBounds(range);
  const whites: number[] = [];
  for (let m = startMidi; m <= endMidi; m++) {
    if (!isBlackKey(m)) whites.push(m);
  }
  const whiteCount = whites.length;
  const whiteW = 1 / whiteCount;
  const blackW = whiteW * 0.62;

  // Authentic black-key optical offset inside each pair of white keys
  const blackOffsetByPc: Record<number, number> = {
    1: -0.06, // C# slightly left
    3: 0.06,  // D# slightly right
    6: -0.08, // F# slightly left
    8: 0.0,   // G# centered
    10: 0.08, // A# slightly right
  };

  const keys: KeyLayoutMetric[] = [];
  const byMidi = new Map<number, KeyLayoutMetric>();
  let whiteIdx = 0;

  for (let m = startMidi; m <= endMidi; m++) {
    if (!isBlackKey(m)) {
      const metric: KeyLayoutMetric = {
        midi: m,
        isBlack: false,
        xFrac: whiteIdx * whiteW,
        wFrac: whiteW,
      };
      keys.push(metric);
      byMidi.set(m, metric);
      whiteIdx++;
    } else {
      const pc = ((m % 12) + 12) % 12;
      const center = whiteIdx * whiteW + (blackOffsetByPc[pc] ?? 0) * whiteW;
      const metric: KeyLayoutMetric = {
        midi: m,
        isBlack: true,
        xFrac: Math.max(0, Math.min(1 - blackW, center - blackW / 2)),
        wFrac: blackW,
      };
      keys.push(metric);
      byMidi.set(m, metric);
    }
  }

  return { keys, whiteCount, byMidi };
}

interface FallbackParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
  decay: number;
  color: string;
}

const MAX_FALLBACK_PARTICLES = 64;

interface FallingNotesCanvasProps {
  score: Score;
  sortedNotes?: ScoreNote[];
  preset: VisualPreset;
  keyboardRange: KeyboardRange;
  currentBeat: number;
  beatRef?: React.MutableRefObject<number>;
  isPlaying?: boolean;
  beatsPerMeasure: number;
  activeMidis: Map<number, { color: string; velocity: number }>;
  showFingerings: boolean;
  height?: number;
  onSeekBeat?: (beat: number) => void;
}

// Fast binary search: first index where notes[i].startBeat >= targetBeat
function lowerBoundBeat(notes: ScoreNote[], targetBeat: number): number {
  let lo = 0;
  let hi = notes.length;
  while (lo < hi) {
    const mid = (lo + hi) >>> 1;
    if (notes[mid].startBeat < targetBeat) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}

export const FallingNotesCanvas: React.FC<FallingNotesCanvasProps> = React.memo(({
  score,
  sortedNotes,
  preset,
  keyboardRange,
  currentBeat,
  beatRef,
  isPlaying = false,
  beatsPerMeasure,
  activeMidis,
  showFingerings,
  height = 138,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const webglCanvasRef = useRef<HTMLCanvasElement>(null);
  const overlayCanvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<WebGLStageEngine | null>(null);
  const fallbackParticlesRef = useRef<FallbackParticle[]>([]);
  const prevActiveRef = useRef<Set<number>>(new Set());
  const cachedWidthRef = useRef<number>(1000);
  const rafIdRef = useRef<number>(0);

  // Pre-allocated scratch arrays for ZERO per-frame heap allocations!
  const scratchNotesRef = useRef<NoteInstanceInput[]>([]);
  const scratchBeamsRef = useRef<BeamInstanceInput[]>([]);
  const scratchBarYsRef = useRef<number[]>([]);
  const scratchOctXsRef = useRef<number[]>([]);

  const layout = useMemo(() => computePianoKeyLayout(keyboardRange), [keyboardRange]);

  const notes = useMemo(
    () => sortedNotes ?? [...score.notes].sort((a, b) => a.startBeat - b.startBeat || a.midi - b.midi),
    [sortedNotes, score.notes]
  );

  // Track max note duration once per score so binary search never misses long sustained bass bars!
  const maxDurationBeats = useMemo(() => {
    let maxD = 4;
    for (let i = 0; i < notes.length; i++) {
      if (notes[i].durationBeats > maxD) maxD = notes[i].durationBeats;
    }
    return Math.min(12, maxD);
  }, [notes]);

  // Precompute short pitch label strings once (zero regex work inside 60fps draw loop!)
  const pitchLabels = useMemo(() => {
    const labels: string[] = new Array(128);
    for (let m = 0; m < 128; m++) {
      labels[m] = midiToNoteName(m).replace(/\d/, '');
    }
    return labels;
  }, []);

  // Precompute normalized RGB palette for current visual preset
  const paletteRgb = useMemo(
    () => ({
      rh: hexToRgbNorm(preset.rhColor),
      lh: hexToRgbNorm(preset.lhColor),
    }),
    [preset.rhColor, preset.lhColor]
  );

  // Keep fresh state in refs for zero-reallocation 60fps rendering
  const stateRef = useRef({
    notes,
    maxDurationBeats,
    preset,
    paletteRgb,
    currentBeat,
    beatRef,
    isPlaying,
    beatsPerMeasure,
    activeMidis,
    showFingerings,
    layout,
    height,
    pitchLabels,
  });
  stateRef.current = {
    notes,
    maxDurationBeats,
    preset,
    paletteRgb,
    currentBeat,
    beatRef,
    isPlaying,
    beatsPerMeasure,
    activeMidis,
    showFingerings,
    layout,
    height,
    pitchLabels,
  };

  // Core Dual-Layer Frame Renderer:
  // - Layer 1 (WebGL2 GPU): Bloom Note Ribbons + Additive Key Pillars + Shockwave Ripples + 640 Theme Particles
  // - Layer 2 (Ultra-Light 2D Overlay): Crisp native HiDPI measure tags & optional fingerings/pitch labels
  // - Seamless Canvas 2D fallback if WebGL2 context is unavailable
  const drawFrame = useCallback((nowMs: number) => {
    const {
      notes: orderedNotes,
      maxDurationBeats: maxDur,
      preset: pr,
      paletteRgb: pal,
      currentBeat: fallbackBeat,
      beatRef: liveBeatRef,
      beatsPerMeasure: bpmBar,
      activeMidis: act,
      showFingerings: showF,
      layout: lay,
      height: h,
      pitchLabels: pLabels,
    } = stateRef.current;

    const w = cachedWidthRef.current;
    if (w <= 0) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const beat = liveBeatRef ? liveBeatRef.current : fallbackBeat;
    const lookAheadBeats = 5.5;
    const pxPerBeat = h / lookAheadBeats;

    const overlayCanvas = overlayCanvasRef.current;
    let overlayCtx: CanvasRenderingContext2D | null = null;
    if (overlayCanvas) {
      const targetW = Math.round(w * dpr);
      const targetH = Math.round(h * dpr);
      if (overlayCanvas.width !== targetW || overlayCanvas.height !== targetH) {
        overlayCanvas.width = targetW;
        overlayCanvas.height = targetH;
      }
      overlayCtx = overlayCanvas.getContext('2d', { alpha: true });
      if (overlayCtx) {
        overlayCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
        overlayCtx.clearRect(0, 0, w, h);
      }
    }

    const engine = engineRef.current;
    const firstBar = Math.max(0, Math.floor(beat / bpmBar));
    const lastBar = Math.ceil((beat + lookAheadBeats) / bpmBar);
    const startIdx = lowerBoundBeat(orderedNotes, beat - maxDur - 0.2);
    const maxStartBeat = beat + lookAheadBeats + 0.3;

    // ===================== WEBGL2 HARDWARE GPU PATH =====================
    if (engine) {
      engine.resize(w, h, dpr);

      // Collect octave C lines
      const octXs = scratchOctXsRef.current;
      octXs.length = 0;
      for (let i = 0; i < lay.keys.length; i++) {
        const key = lay.keys[i];
        if (!key.isBlack && key.midi % 12 === 0) {
          octXs.push(key.xFrac * w);
        }
      }

      // Collect horizontal measure barline Ys + crisp measure text labels on Layer 2
      const barYs = scratchBarYsRef.current;
      barYs.length = 0;
      if (overlayCtx) {
        overlayCtx.fillStyle = 'rgba(255, 255, 255, 0.30)';
        overlayCtx.font = '500 9px "JetBrains Mono", monospace';
        overlayCtx.textAlign = 'left';
      }
      for (let bar = firstBar; bar <= lastBar; bar++) {
        const y = h - (bar * bpmBar - beat) * pxPerBeat;
        if (y >= 0 && y <= h) {
          barYs.push(y);
          if (overlayCtx && y >= 10) {
            overlayCtx.fillText(`M${bar + 1}`, 8, y - 3);
          }
        }
      }

      // Collect visible falling note instances + crisp text labels inside wide ribbons
      const noteInsts = scratchNotesRef.current;
      noteInsts.length = 0;
      if (overlayCtx) {
        overlayCtx.fillStyle = 'rgba(255, 255, 255, 0.94)';
        overlayCtx.font = '700 9px "JetBrains Mono", monospace';
        overlayCtx.textAlign = 'center';
      }

      for (let i = startIdx; i < orderedNotes.length; i++) {
        const note = orderedNotes[i];
        if (note.startBeat > maxStartBeat) break;

        const noteEnd = note.startBeat + note.durationBeats;
        if (noteEnd < beat - 0.15) continue;

        const metric = lay.byMidi.get(note.midi);
        if (!metric) continue;

        const bottomY = h - (note.startBeat - beat) * pxPerBeat;
        const rawHeight = Math.max(8, note.durationBeats * pxPerBeat - 2);
        const topY = bottomY - rawHeight;
        const clampedBottom = Math.min(h, bottomY);
        const drawH = clampedBottom - topY;
        if (drawH <= 1) continue;

        const pad = metric.isBlack ? 1 : 2;
        const nx = metric.xFrac * w + pad;
        const nw = Math.max(4, metric.wFrac * w - pad * 2);
        const rgb = note.hand === 'right' ? pal.rh : pal.lh;
        const isHitting =
          act.has(note.midi) && beat >= note.startBeat - 0.04 && beat <= noteEnd + 0.02 ? 1 : 0;

        noteInsts.push({
          x: nx,
          y: topY,
          w: nw,
          h: drawH,
          r: rgb[0],
          g: rgb[1],
          b: rgb[2],
          hitting: isHitting,
          isBlack: metric.isBlack ? 1 : 0,
        });

        if (overlayCtx && drawH >= 15 && nw >= 13) {
          const txt = showF && note.finger ? String(note.finger) : pLabels[note.midi];
          overlayCtx.fillText(txt, nx + nw * 0.5, clampedBottom - 4);
        }
      }

      // Collect active key-width subtle vertical light beams (Version 1 proportions)
      const beams = scratchBeamsRef.current;
      beams.length = 0;
      if (act.size > 0) {
        act.forEach((info, midi) => {
          const metric = lay.byMidi.get(midi);
          if (!metric) return;
          const [r, g, b] = hexToRgbNorm(info.color);
          beams.push({
            x: metric.xFrac * w,
            w: metric.wFrac * w,
            h: Math.min(h * 0.72, 36 + info.velocity * 52),
            r,
            g,
            b,
            intensity: 0.55 + info.velocity * 0.45,
          });
        });
      }

      engine.render({
        nowMs,
        accentHex: pr.accent,
        barYs,
        octXs,
        notes: noteInsts,
        beams,
      });
      return;
    }

    // ===================== ULTRA-LIGHT 2D FALLBACK PATH (if WebGL2 unavailable) =====================
    if (!overlayCtx) return;
    const ctx = overlayCtx;

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.07)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let i = 0; i < lay.keys.length; i++) {
      const key = lay.keys[i];
      if (!key.isBlack && key.midi % 12 === 0) {
        const gx = key.xFrac * w;
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, h);
      }
    }
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.10)';
    ctx.beginPath();
    for (let bar = firstBar; bar <= lastBar; bar++) {
      const y = h - (bar * bpmBar - beat) * pxPerBeat;
      if (y >= 0 && y <= h) {
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
      }
    }
    ctx.stroke();

    ctx.font = '700 9px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    for (let i = startIdx; i < orderedNotes.length; i++) {
      const note = orderedNotes[i];
      if (note.startBeat > maxStartBeat) break;
      const noteEnd = note.startBeat + note.durationBeats;
      if (noteEnd < beat - 0.15) continue;
      const metric = lay.byMidi.get(note.midi);
      if (!metric) continue;
      const bottomY = h - (note.startBeat - beat) * pxPerBeat;
      const rawHeight = Math.max(8, note.durationBeats * pxPerBeat - 2);
      const topY = bottomY - rawHeight;
      const clampedBottom = Math.min(h, bottomY);
      const drawH = clampedBottom - topY;
      if (drawH <= 1) continue;
      const pad = metric.isBlack ? 1 : 2;
      const nx = metric.xFrac * w + pad;
      const nw = Math.max(4, metric.wFrac * w - pad * 2);
      const baseColor = note.hand === 'right' ? pr.rhColor : pr.lhColor;
      const isHitting = act.has(note.midi) && beat >= note.startBeat - 0.04 && beat <= noteEnd + 0.02;
      const radius = Math.min(5, nw / 2, drawH / 2);

      ctx.globalAlpha = isHitting ? 0.98 : metric.isBlack ? 0.92 : 0.85;
      ctx.fillStyle = baseColor;
      ctx.beginPath();
      ctx.roundRect(nx, topY, nw, drawH, radius);
      ctx.fill();

      if (drawH >= 15 && nw >= 13) {
        ctx.globalAlpha = 0.95;
        ctx.fillStyle = '#FFFFFF';
        const txt = showF && note.finger ? String(note.finger) : pLabels[note.midi];
        ctx.fillText(txt, nx + nw / 2, clampedBottom - 4);
      }
    }

    const particles = fallbackParticlesRef.current;
    if (particles.length > 0) {
      let writeIdx = 0;
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.025;
        p.alpha -= p.decay;
        if (p.alpha > 0.03 && p.y > -10) {
          ctx.fillStyle = p.color;
          ctx.globalAlpha = p.alpha;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
          ctx.fill();
          particles[writeIdx++] = p;
        }
      }
      particles.length = writeIdx;
    }
    ctx.globalAlpha = 1;
  }, []);

  // Run 60fps animation loop ONLY while playing, keys are held, or GPU particles/shockwaves are alive (0% idle CPU/GPU!)
  const ensureAnimLoop = useCallback(() => {
    if (rafIdRef.current) return;
    const step = (nowMs: number) => {
      drawFrame(nowMs);
      const s = stateRef.current;
      const hasFx = engineRef.current
        ? engineRef.current.hasActiveAnimations()
        : fallbackParticlesRef.current.length > 0;
      if (s.isPlaying || s.activeMidis.size > 0 || hasFx) {
        rafIdRef.current = requestAnimationFrame(step);
      } else {
        rafIdRef.current = 0;
      }
    };
    rafIdRef.current = requestAnimationFrame(step);
  }, [drawFrame]);

  // Initialize WebGL2 engine + ResizeObserver once on mount
  useEffect(() => {
    const container = containerRef.current;
    const glCanvas = webglCanvasRef.current;
    if (!container || !glCanvas) return;

    cachedWidthRef.current = container.clientWidth || 1000;
    engineRef.current = WebGLStageEngine.create(glCanvas);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      engineRef.current = null;
    };
    const onContextRestored = () => {
      engineRef.current = WebGLStageEngine.create(glCanvas);
      drawFrame(performance.now());
    };
    glCanvas.addEventListener('webglcontextlost', onContextLost);
    glCanvas.addEventListener('webglcontextrestored', onContextRestored);

    drawFrame(performance.now());

    const ro = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (entry && entry.contentRect.width > 0) {
        cachedWidthRef.current = entry.contentRect.width;
        drawFrame(performance.now());
      }
    });
    ro.observe(container);

    return () => {
      glCanvas.removeEventListener('webglcontextlost', onContextLost);
      glCanvas.removeEventListener('webglcontextrestored', onContextRestored);
      ro.disconnect();
      if (rafIdRef.current) {
        cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = 0;
      }
      engineRef.current?.dispose();
      engineRef.current = null;
    };
  }, [drawFrame]);

  // Spawn restrained Version-1 density GPU sparks whenever a new key lights up!
  useEffect(() => {
    const width = cachedWidthRef.current;
    const nextSet = new Set<number>();
    const engine = engineRef.current;

    const newlyPressed: Array<{ midi: number; color: string; velocity: number }> = [];
    activeMidis.forEach((info, midi) => {
      nextSet.add(midi);
      if (!prevActiveRef.current.has(midi)) {
        newlyPressed.push({ midi, color: info.color, velocity: info.velocity });
      }
    });
    prevActiveRef.current = nextSet;

    const burstCount = newlyPressed.length;
    for (let k = 0; k < burstCount; k++) {
      const item = newlyPressed[k];
      const metric = layout.byMidi.get(item.midi);
      if (!metric) continue;
      const cx = (metric.xFrac + metric.wFrac * 0.5) * width;
      const kw = metric.wFrac * width;
      if (engine) {
        engine.spawnKeyImpact(cx, kw, item.color, item.velocity, preset.id, burstCount);
      } else {
        const count = Math.max(2, Math.round(3 + item.velocity * 3.5));
        for (let i = 0; i < count; i++) {
          const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.25;
          const speed = 0.8 + Math.random() * 2.1 * (0.6 + item.velocity * 0.5);
          fallbackParticlesRef.current.push({
            x: cx + (Math.random() - 0.5) * kw * 0.65,
            y: height - 3,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 0.35,
            radius: 1.2 + Math.random() * 1.8,
            alpha: 0.8,
            decay: 0.022 + Math.random() * 0.02,
            color: item.color,
          });
        }
        if (fallbackParticlesRef.current.length > MAX_FALLBACK_PARTICLES) {
          fallbackParticlesRef.current.splice(
            0,
            fallbackParticlesRef.current.length - MAX_FALLBACK_PARTICLES
          );
        }
      }
    }

    if (activeMidis.size > 0 || (engine ? engine.hasActiveAnimations() : fallbackParticlesRef.current.length > 0)) {
      ensureAnimLoop();
    } else {
      drawFrame(performance.now());
    }
  }, [activeMidis, layout, height, preset.id, ensureAnimLoop, drawFrame]);

  // Wake rAF loop during playback, or render 1 crisp frame on seek / theme switch while idle
  useEffect(() => {
    if (isPlaying) {
      ensureAnimLoop();
    } else {
      drawFrame(performance.now());
    }
  }, [isPlaying, currentBeat, notes, preset, keyboardRange, showFingerings, height, ensureAnimLoop, drawFrame]);

  return (
    <div
      ref={containerRef}
      className="relative w-full overflow-hidden select-none"
      style={{
        height: `${height}px`,
        background: preset.waterfallBg,
      }}
    >
      {/* Layer 1: WebGL2 GPU Hardware-Accelerated Stage (Bloom Ribbons + Aurora Beams + Shockwaves + 640 Theme Particles) */}
      <canvas ref={webglCanvasRef} className="block h-full w-full" />
      {/* Layer 2: Ultra-Light Transparent HiDPI Typography Overlay (Measure Tags & Fingering/Pitch Labels) */}
      <canvas
        ref={overlayCanvasRef}
        className="pointer-events-none absolute inset-0 block h-full w-full"
      />
    </div>
  );
});
