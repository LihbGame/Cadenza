import React, { useEffect, useRef, useMemo } from 'react';
import { KeyboardRange, Score } from '../types/music';
import { VisualPreset } from '../themes/presets';
import { getKeyboardBounds, isBlackKey, midiToNoteName } from '../utils/musicTheory';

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

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
  decay: number;
  color: string;
}

interface FallingNotesCanvasProps {
  score: Score;
  preset: VisualPreset;
  keyboardRange: KeyboardRange;
  currentBeat: number;
  beatRef?: React.MutableRefObject<number>;
  beatsPerMeasure: number;
  activeMidis: Map<number, { color: string; velocity: number }>;
  showFingerings: boolean;
  height?: number;
  onSeekBeat?: (beat: number) => void;
}

export const FallingNotesCanvas: React.FC<FallingNotesCanvasProps> = ({
  score,
  preset,
  keyboardRange,
  currentBeat,
  beatRef,
  beatsPerMeasure,
  activeMidis,
  showFingerings,
  height = 138,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const prevActiveRef = useRef<Set<number>>(new Set());

  const layout = useMemo(() => computePianoKeyLayout(keyboardRange), [keyboardRange]);

  // Spawn luminous sparks whenever a new key lights up!
  useEffect(() => {
    const canvas = canvasRef.current;
    const width = canvas ? canvas.clientWidth : 1000;
    const nextSet = new Set<number>();

    activeMidis.forEach((info, midi) => {
      nextSet.add(midi);
      if (!prevActiveRef.current.has(midi)) {
        const metric = layout.byMidi.get(midi);
        if (metric) {
          const cx = (metric.xFrac + metric.wFrac / 2) * width;
          const count = Math.round(7 + info.velocity * 10);
          for (let i = 0; i < count; i++) {
            const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.45;
            const speed = 0.8 + Math.random() * 2.6 * (0.6 + info.velocity * 0.6);
            particlesRef.current.push({
              x: cx + (Math.random() - 0.5) * metric.wFrac * width * 0.7,
              y: height - 3,
              vx: Math.cos(angle) * speed,
              vy: Math.sin(angle) * speed - 0.4,
              radius: 1.4 + Math.random() * 2.4,
              alpha: 0.95,
              decay: 0.016 + Math.random() * 0.018,
              color: info.color,
            });
          }
        }
      }
    });
    prevActiveRef.current = nextSet;
  }, [activeMidis, layout, height]);

  // Keep fresh state in refs for butter-smooth 60fps animation loop (zero React re-renders needed!)
  const stateRef = useRef({
    score,
    preset,
    currentBeat,
    beatRef,
    beatsPerMeasure,
    activeMidis,
    showFingerings,
    layout,
    height,
  });
  stateRef.current = {
    score,
    preset,
    currentBeat,
    beatRef,
    beatsPerMeasure,
    activeMidis,
    showFingerings,
    layout,
    height,
  };

  useEffect(() => {
    let rafId = 0;

    const render = () => {
      const canvas = canvasRef.current;
      if (canvas) {
        const {
          score: sc,
          preset: pr,
          currentBeat: fallbackBeat,
          beatRef: liveBeatRef,
          beatsPerMeasure: bpmBar,
          activeMidis: act,
          showFingerings: showF,
          layout: lay,
          height: h,
        } = stateRef.current;
        const beat = liveBeatRef ? liveBeatRef.current : fallbackBeat;

        const dpr = window.devicePixelRatio || 1;
        const w = canvas.clientWidth;
        if (w > 0) {
          if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
            canvas.width = Math.round(w * dpr);
            canvas.height = Math.round(h * dpr);
          }

          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.save();
            ctx.scale(dpr, dpr);
            ctx.clearRect(0, 0, w, h);

            // Subtle octave C vertical guide lines
            for (const key of lay.keys) {
              if (!key.isBlack && key.midi % 12 === 0) {
                const gx = key.xFrac * w;
                ctx.strokeStyle = 'rgba(255, 255, 255, 0.07)';
                ctx.lineWidth = 1;
                ctx.beginPath();
                ctx.moveTo(gx, 0);
                ctx.lineTo(gx, h);
                ctx.stroke();
              }
            }

            // Lookahead window in beats (shows upcoming ~5.5 beats gliding smoothly downward)
            const lookAheadBeats = 5.5;
            const pxPerBeat = h / lookAheadBeats;

            // Subtle horizontal measure beat lines scrolling down
            const firstBar = Math.floor(beat / bpmBar);
            const lastBar = Math.ceil((beat + lookAheadBeats) / bpmBar);
            for (let bar = firstBar; bar <= lastBar; bar++) {
              const barBeat = bar * bpmBar;
              const y = h - (barBeat - beat) * pxPerBeat;
              if (y >= 0 && y <= h) {
                ctx.strokeStyle = 'rgba(255, 255, 255, 0.10)';
                ctx.lineWidth = 1;
                ctx.beginPath();
                ctx.moveTo(0, y);
                ctx.lineTo(w, y);
                ctx.stroke();

                ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
                ctx.font = '500 9px "JetBrains Mono", monospace';
                ctx.fillText(`M${bar + 1}`, 8, y - 3);
              }
            }

            // Draw falling note ribbons
            for (const note of sc.notes) {
              const noteEnd = note.startBeat + note.durationBeats;
              if (noteEnd < beat - 0.15 || note.startBeat > beat + lookAheadBeats + 0.3) {
                continue;
              }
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

              // Rounded luminous pill
              const radius = Math.min(5, nw / 2, drawH / 2);
              ctx.save();
              if (isHitting) {
                ctx.shadowColor = baseColor;
                ctx.shadowBlur = 16;
              }

              const grad = ctx.createLinearGradient(nx, topY, nx, clampedBottom);
              grad.addColorStop(0, baseColor);
              grad.addColorStop(1, isHitting ? '#FFFFFF' : baseColor);

              ctx.globalAlpha = metric.isBlack ? 0.94 : 0.86;
              ctx.fillStyle = grad;
              ctx.beginPath();
              ctx.roundRect(nx, topY, nw, drawH, radius);
              ctx.fill();

              // Specular left gloss highlight
              ctx.fillStyle = 'rgba(255,255,255,0.28)';
              ctx.beginPath();
              ctx.roundRect(nx + 1.5, topY + 1.5, Math.max(1.5, nw * 0.24), Math.max(2, drawH - 3), 2);
              ctx.fill();

              // Optional fingering or pitch label inside wider bars
              if (drawH >= 15 && nw >= 13) {
                ctx.globalAlpha = 0.95;
                ctx.fillStyle = '#FFFFFF';
                ctx.font = '700 9px "JetBrains Mono", monospace';
                ctx.textAlign = 'center';
                const txt = showF && note.finger ? String(note.finger) : midiToNoteName(note.midi).replace(/\d/, '');
                ctx.fillText(txt, nx + nw / 2, clampedBottom - 4);
              }
              ctx.restore();
            }

            // Upward vertical light beams above currently depressed keys
            act.forEach((info, midi) => {
              const metric = lay.byMidi.get(midi);
              if (!metric) return;
              const gx = metric.xFrac * w;
              const gw = metric.wFrac * w;
              const beamH = Math.min(h * 0.82, 42 + info.velocity * 64);
              const beamGrad = ctx.createLinearGradient(0, h, 0, h - beamH);
              beamGrad.addColorStop(0, info.color);
              beamGrad.addColorStop(1, 'rgba(255,255,255,0)');
              ctx.save();
              ctx.globalAlpha = 0.34;
              ctx.fillStyle = beamGrad;
              ctx.fillRect(gx, h - beamH, gw, beamH);
              ctx.restore();
            });

            // Luminous spark particles
            const alive: Particle[] = [];
            for (const p of particlesRef.current) {
              p.x += p.vx;
              p.y += p.vy;
              p.vy += 0.025; // gentle float gravity
              p.alpha -= p.decay;
              if (p.alpha > 0.02 && p.y > -10) {
                ctx.save();
                ctx.globalAlpha = p.alpha;
                ctx.shadowColor = p.color;
                ctx.shadowBlur = 8;
                ctx.fillStyle = p.color;
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
                ctx.fill();
                ctx.restore();
                alive.push(p);
              }
            }
            particlesRef.current = alive;

            // Soft bottom luminous horizon glow right above the felt rail
            const horizonGrad = ctx.createLinearGradient(0, h - 10, 0, h);
            horizonGrad.addColorStop(0, 'rgba(255,255,255,0)');
            horizonGrad.addColorStop(1, 'rgba(255,255,255,0.09)');
            ctx.fillStyle = horizonGrad;
            ctx.fillRect(0, h - 10, w, 10);

            ctx.restore();
          }
        }
      }
      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, []);

  return (
    <div
      className="relative w-full overflow-hidden select-none"
      style={{
        height: `${height}px`,
        background: preset.waterfallBg,
      }}
    >
      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  );
};
