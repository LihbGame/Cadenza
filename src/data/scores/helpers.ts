import { ScoreNote } from '../../types/music';
import { noteNameToMidi } from '../../utils/musicTheory';

export type NoteTuple = [
  pitch: string | number,
  startBeat: number,
  durationBeats: number,
  hand: 'right' | 'left',
  finger?: 1 | 2 | 3 | 4 | 5,
  velocity?: number,
  dynamic?: ScoreNote['dynamic'],
  pedal?: ScoreNote['pedal']
];

export function buildNotes(prefix: string, tuples: NoteTuple[]): ScoreNote[] {
  return tuples.map((t, idx) => ({
    id: `${prefix}-${idx}`,
    midi: typeof t[0] === 'number' ? t[0] : noteNameToMidi(t[0]),
    startBeat: Number(t[1].toFixed(4)),
    durationBeats: Number(t[2].toFixed(4)),
    hand: t[3],
    finger: t[4],
    velocity: t[5] ?? (t[3] === 'right' ? 0.76 : 0.6),
    dynamic: t[6],
    pedal: t[7],
  }));
}

// Helper: flowing 4/4 left-hand broken chord (root - 5th - octave - 3rd/10th) across 4 beats
export function addArpeggio4(
  out: NoteTuple[],
  startBeat: number,
  pitches: [string, string, string, string],
  vel = 0.56,
  pedal = true
) {
  out.push([pitches[0], startBeat, 2.0, 'left', 5, vel + 0.04, undefined, pedal ? 'down' : undefined]);
  out.push([pitches[1], startBeat + 0.5, 1.5, 'left', 2, vel]);
  out.push([pitches[2], startBeat + 1.0, 1.5, 'left', 1, vel - 0.02]);
  out.push([pitches[3], startBeat + 1.5, 2.5, 'left', 2, vel - 0.02]);
  out.push([pitches[2], startBeat + 2.5, 1.5, 'left', 1, vel - 0.04]);
  out.push([pitches[1], startBeat + 3.0, 1.0, 'left', 2, vel - 0.04]);
}

// Helper: compact 2-beat broken chord for faster harmonic changes in 4/4
export function addArpeggio2(
  out: NoteTuple[],
  startBeat: number,
  pitches: [string, string, string],
  vel = 0.56,
  pedal = true
) {
  out.push([pitches[0], startBeat, 2.0, 'left', 5, vel + 0.04, undefined, pedal ? 'down' : undefined]);
  out.push([pitches[1], startBeat + 0.5, 1.5, 'left', 2, vel]);
  out.push([pitches[2], startBeat + 1.0, 1.0, 'left', 1, vel - 0.02]);
  out.push([pitches[1], startBeat + 1.5, 0.5, 'left', 2, vel - 0.04]);
}

// Helper: graceful 3/4 waltz accompaniment (bass on beat 1, chord on beats 2 & 3)
export function addWaltzBar(
  out: NoteTuple[],
  startBeat: number,
  bass: string,
  chord: string[],
  vel = 0.54,
  pedal = true
) {
  out.push([bass, startBeat, 1.5, 'left', 5, vel + 0.06, undefined, pedal ? 'down' : undefined]);
  chord.forEach((p, idx) => {
    out.push([p, startBeat + 1, 0.9, 'left', ([3, 2, 1][idx] ?? 1) as 1 | 2 | 3, vel - 0.02]);
    out.push([p, startBeat + 2, 0.9, 'left', ([3, 2, 1][idx] ?? 1) as 1 | 2 | 3, vel - 0.05]);
  });
}
