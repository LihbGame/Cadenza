import { Score, ScoreNote } from '../types/music';
import { noteNameToMidi } from '../utils/musicTheory';
import {
  COMPILED_SCORES_META,
  isCompiledScore,
  loadCompiledScoreNotes,
} from './compiledManifest';

type NoteTuple = [
  pitch: string | number,
  startBeat: number,
  durationBeats: number,
  hand: 'right' | 'left',
  finger?: 1 | 2 | 3 | 4 | 5,
  velocity?: number,
  dynamic?: ScoreNote['dynamic'],
  pedal?: ScoreNote['pedal']
];

function buildNotes(prefix: string, tuples: NoteTuple[]): ScoreNote[] {
  return tuples.map((t, idx) => ({
    id: `${prefix}-${idx}`,
    midi: typeof t[0] === 'number' ? t[0] : noteNameToMidi(t[0]),
    startBeat: Number(t[1].toFixed(4)),
    durationBeats: Number(t[2].toFixed(4)),
    hand: t[3],
    finger: t[4],
    velocity: t[5] ?? (t[3] === 'right' ? 0.76 : 0.62),
    dynamic: t[6],
    pedal: t[7],
  }));
}

// Verified complete Beginner & Pedagogy Etudes (with explicit 1-5 fingerings)
// 1. Christian Petzold / J.S. Bach — Minuet in G Major, BWV Anh. 114 (Complete 32-bar A + B!)
function buildMinuetInGFull(): ScoreNote[] {
  const t: NoteTuple[] = [
    // === Part A (m1–m16, beats 0..48) ===
    ['D5', 0, 1, 'right', 5, 0.78, 'mf'], ['G4', 1, 0.5, 'right', 1, 0.7], ['A4', 1.5, 0.5, 'right', 2, 0.72], ['B4', 2, 0.5, 'right', 3, 0.74], ['C5', 2.5, 0.5, 'right', 4, 0.76],
    ['G3', 0, 2, 'left', 5, 0.6], ['B3', 0, 2, 'left', 3, 0.58], ['A3', 2, 1, 'left', 4, 0.6],
    ['D5', 3, 1, 'right', 5, 0.78], ['G4', 4, 1, 'right', 1, 0.72], ['G4', 5, 1, 'right', 1, 0.72], ['B3', 3, 3, 'left', 3, 0.6],
    ['E5', 6, 1, 'right', 3, 0.8], ['C5', 7, 0.5, 'right', 1, 0.72], ['D5', 7.5, 0.5, 'right', 2, 0.74], ['E5', 8, 0.5, 'right', 3, 0.76], ['F#5', 8.5, 0.5, 'right', 4, 0.78], ['C4', 6, 3, 'left', 2, 0.62],
    ['G5', 9, 1, 'right', 5, 0.82], ['G4', 10, 1, 'right', 1, 0.72], ['G4', 11, 1, 'right', 1, 0.72], ['B3', 9, 3, 'left', 3, 0.62],
    ['C5', 12, 1, 'right', 4, 0.78, 'mp'], ['D5', 13, 0.5, 'right', 5, 0.74], ['C5', 13.5, 0.5, 'right', 4, 0.72], ['B4', 14, 0.5, 'right', 3, 0.72], ['A4', 14.5, 0.5, 'right', 2, 0.7], ['A3', 12, 3, 'left', 4, 0.6],
    ['B4', 15, 1, 'right', 3, 0.76], ['C5', 16, 0.5, 'right', 4, 0.74], ['B4', 16.5, 0.5, 'right', 3, 0.72], ['A4', 17, 0.5, 'right', 2, 0.72], ['G4', 17.5, 0.5, 'right', 1, 0.7], ['G3', 15, 3, 'left', 5, 0.6],
    ['F#4', 18, 1, 'right', 2, 0.75], ['G4', 19, 0.5, 'right', 3, 0.72], ['A4', 19.5, 0.5, 'right', 4, 0.74], ['B4', 20, 0.5, 'right', 5, 0.76], ['G4', 20.5, 0.5, 'right', 2, 0.72],
    ['D4', 18, 1, 'left', 1, 0.62], ['B3', 19, 1, 'left', 2, 0.6], ['G3', 20, 1, 'left', 4, 0.6],
    ['A4', 21, 3, 'right', 3, 0.78], ['D4', 21, 1, 'left', 1, 0.64], ['D3', 22, 0.5, 'left', 5, 0.6], ['C4', 22.5, 0.5, 'left', 1, 0.58], ['B3', 23, 0.5, 'left', 2, 0.58], ['A3', 23.5, 0.5, 'left', 3, 0.58],
    ['D5', 24, 1, 'right', 5, 0.8, 'mf'], ['G4', 25, 0.5, 'right', 1, 0.72], ['A4', 25.5, 0.5, 'right', 2, 0.74], ['B4', 26, 0.5, 'right', 3, 0.76], ['C5', 26.5, 0.5, 'right', 4, 0.78],
    ['B3', 24, 2, 'left', 3, 0.62], ['A3', 26, 1, 'left', 4, 0.6],
    ['D5', 27, 1, 'right', 5, 0.8], ['G4', 28, 1, 'right', 1, 0.72], ['G4', 29, 1, 'right', 1, 0.72], ['G3', 27, 1, 'left', 5, 0.62], ['B3', 28, 1, 'left', 3, 0.6], ['G3', 29, 1, 'left', 5, 0.6],
    ['E5', 30, 1, 'right', 3, 0.82], ['C5', 31, 0.5, 'right', 1, 0.74], ['D5', 31.5, 0.5, 'right', 2, 0.76], ['E5', 32, 0.5, 'right', 3, 0.78], ['F#5', 32.5, 0.5, 'right', 4, 0.8], ['C4', 30, 3, 'left', 2, 0.64],
    ['G5', 33, 1, 'right', 5, 0.84], ['G4', 34, 1, 'right', 1, 0.72], ['G4', 35, 1, 'right', 1, 0.72], ['B3', 33, 1, 'left', 3, 0.62], ['C4', 34, 0.5, 'left', 2, 0.6], ['B3', 34.5, 0.5, 'left', 3, 0.58], ['A3', 35, 0.5, 'left', 4, 0.58], ['G3', 35.5, 0.5, 'left', 5, 0.58],
    ['C5', 36, 1, 'right', 4, 0.78], ['D5', 37, 0.5, 'right', 5, 0.74], ['C5', 37.5, 0.5, 'right', 4, 0.72], ['B4', 38, 0.5, 'right', 3, 0.72], ['A4', 38.5, 0.5, 'right', 2, 0.7], ['A3', 36, 2, 'left', 3, 0.62], ['F#3', 38, 1, 'left', 5, 0.6],
    ['B4', 39, 1, 'right', 3, 0.76], ['C5', 40, 0.5, 'right', 4, 0.74], ['B4', 40.5, 0.5, 'right', 3, 0.72], ['A4', 41, 0.5, 'right', 2, 0.72], ['G4', 41.5, 0.5, 'right', 1, 0.7], ['G3', 39, 2, 'left', 5, 0.62], ['B3', 41, 1, 'left', 3, 0.6],
    ['A4', 42, 1, 'right', 3, 0.78], ['B4', 43, 0.5, 'right', 4, 0.75], ['A4', 43.5, 0.5, 'right', 3, 0.74], ['G4', 44, 0.5, 'right', 2, 0.72], ['F#4', 44.5, 0.5, 'right', 1, 0.72], ['C4', 42, 1, 'left', 2, 0.64], ['D4', 43, 1, 'left', 1, 0.64], ['D3', 44, 1, 'left', 5, 0.64],
    ['G4', 45, 3, 'right', 2, 0.82, 'mp'], ['G3', 45, 2, 'left', 5, 0.66], ['B3', 45, 2, 'left', 3, 0.62], ['G2', 47, 1, 'left', 5, 0.64],

    // === Part B (m17–m32, beats 48..96) ===
    // m17: B5 G5 A5 B5 G5
    ['B5', 48, 1, 'right', 5, 0.82, 'mf'], ['G5', 49, 0.5, 'right', 3, 0.76], ['A5', 49.5, 0.5, 'right', 4, 0.78], ['B5', 50, 0.5, 'right', 5, 0.8], ['G5', 50.5, 0.5, 'right', 3, 0.76],
    ['G3', 48, 3, 'left', 5, 0.62],
    // m18: A5 D5 E5 F#5 D5
    ['A5', 51, 1, 'right', 5, 0.8], ['D5', 52, 0.5, 'right', 1, 0.74], ['E5', 52.5, 0.5, 'right', 2, 0.76], ['F#5', 53, 0.5, 'right', 3, 0.78], ['D5', 53.5, 0.5, 'right', 1, 0.74],
    ['F#3', 51, 3, 'left', 4, 0.62],
    // m19: G5 E5 F#5 G5 D5
    ['G5', 54, 1, 'right', 4, 0.8], ['E5', 55, 0.5, 'right', 2, 0.74], ['F#5', 55.5, 0.5, 'right', 3, 0.76], ['G5', 56, 0.5, 'right', 4, 0.78], ['D5', 56.5, 0.5, 'right', 1, 0.74],
    ['E3', 54, 1, 'left', 5, 0.62], ['G3', 55, 1, 'left', 3, 0.6], ['E3', 56, 1, 'left', 5, 0.6],
    // m20: C#5 B4 C#5 A4
    ['C#5', 57, 1, 'right', 3, 0.78], ['B4', 58, 0.5, 'right', 2, 0.74], ['C#5', 58.5, 0.5, 'right', 3, 0.76], ['A4', 59, 1, 'right', 1, 0.74],
    ['A3', 57, 2, 'left', 2, 0.64],
    // m21: A4 B4 C#5 D5 E5 F#5
    ['A4', 60, 0.5, 'right', 1, 0.72], ['B4', 60.5, 0.5, 'right', 2, 0.74], ['C#5', 61, 0.5, 'right', 3, 0.76], ['D5', 61.5, 0.5, 'right', 1, 0.76], ['E5', 62, 0.5, 'right', 2, 0.78], ['F#5', 62.5, 0.5, 'right', 3, 0.8],
    ['A3', 60, 3, 'left', 2, 0.62],
    // m22: G5 F#5 E5
    ['G5', 63, 1, 'right', 4, 0.82], ['F#5', 64, 1, 'right', 3, 0.78], ['E5', 65, 1, 'right', 2, 0.76],
    ['B3', 63, 1, 'left', 3, 0.62], ['D4', 64, 1, 'left', 1, 0.62], ['C#4', 65, 1, 'left', 2, 0.62],
    // m23: F#5 A4 C#5
    ['F#5', 66, 1, 'right', 5, 0.82], ['A4', 67, 1, 'right', 1, 0.74], ['C#5', 68, 1, 'right', 3, 0.76],
    ['D4', 66, 1, 'left', 1, 0.64], ['F#3', 67, 1, 'left', 4, 0.62], ['A3', 68, 1, 'left', 2, 0.62],
    // m24: D5 - -
    ['D5', 69, 3, 'right', 4, 0.82],
    ['D4', 69, 1, 'left', 1, 0.64], ['D3', 70, 1, 'left', 5, 0.6], ['C4', 71, 1, 'left', 2, 0.6],
    // m25: D5 G4 F#4 G4
    ['D5', 72, 1, 'right', 5, 0.78, 'mp'], ['G4', 73, 0.5, 'right', 2, 0.72], ['F#4', 73.5, 0.5, 'right', 1, 0.7], ['G4', 74, 1, 'right', 2, 0.74],
    ['B3', 72, 1, 'left', 3, 0.62], ['D4', 73, 2, 'left', 1, 0.6], ['B3', 74, 1, 'left', 3, 0.6],
    // m26: E5 G4 F#4 G4
    ['E5', 75, 1, 'right', 5, 0.8], ['G4', 76, 0.5, 'right', 2, 0.72], ['F#4', 76.5, 0.5, 'right', 1, 0.7], ['G4', 77, 1, 'right', 2, 0.74],
    ['C4', 75, 1, 'left', 2, 0.62], ['E4', 76, 2, 'left', 1, 0.6], ['C4', 77, 1, 'left', 2, 0.6],
    // m27: D5 C5 B4
    ['D5', 78, 1, 'right', 5, 0.8], ['C5', 79, 1, 'right', 4, 0.78], ['B4', 80, 1, 'right', 3, 0.76],
    ['B3', 78, 1, 'left', 3, 0.62], ['A3', 79, 1, 'left', 4, 0.62], ['G3', 80, 1, 'left', 5, 0.62],
    // m28: A4 G4 F#4 G4 A4
    ['A4', 81, 0.5, 'right', 2, 0.74], ['G4', 81.5, 0.5, 'right', 1, 0.72], ['F#4', 82, 0.5, 'right', 2, 0.74], ['G4', 82.5, 0.5, 'right', 3, 0.76], ['A4', 83, 1, 'right', 4, 0.78],
    ['D4', 81, 2, 'left', 1, 0.62],
    // m29: D4 E4 F#4 G4 A4 B4
    ['D4', 84, 0.5, 'right', 1, 0.72], ['E4', 84.5, 0.5, 'right', 2, 0.74], ['F#4', 85, 0.5, 'right', 3, 0.76], ['G4', 85.5, 0.5, 'right', 1, 0.76], ['A4', 86, 0.5, 'right', 2, 0.78], ['B4', 86.5, 0.5, 'right', 3, 0.8],
    ['D3', 84, 3, 'left', 5, 0.62], ['F#3', 86, 1, 'left', 3, 0.62],
    // m30: C5 B4 A4
    ['C5', 87, 1, 'right', 4, 0.82, 'mf'], ['B4', 88, 1, 'right', 3, 0.8], ['A4', 89, 1, 'right', 2, 0.78],
    ['E3', 87, 1, 'left', 4, 0.62], ['G3', 88, 1, 'left', 2, 0.62], ['F#3', 89, 1, 'left', 3, 0.62],
    // m31: B4 D5 G4 F#4
    ['B4', 90, 0.5, 'right', 2, 0.8], ['D5', 90.5, 0.5, 'right', 4, 0.82], ['G4', 91, 1, 'right', 1, 0.76], ['F#4', 92, 1, 'right', 2, 0.76],
    ['G3', 90, 1, 'left', 2, 0.64], ['B2', 91, 1, 'left', 4, 0.62], ['D3', 92, 1, 'left', 3, 0.64],
    // m32: G4 final cadence (BG XLIII(2) Urtext: RH B3+D4+G4, LH G3-D3-G2)
    ['B3', 93, 3, 'right', 1, 0.78, 'mp'], ['D4', 93, 3, 'right', 2, 0.8], ['G4', 93, 3, 'right', 5, 0.84],
    ['G3', 93, 1, 'left', 1, 0.66], ['D3', 94, 1, 'left', 2, 0.64], ['G2', 95, 1, 'left', 5, 0.68],
  ];
  return buildNotes('minuet-g', t);
}

// 2. Ludwig van Beethoven — Ode to Joy (Complete 16-bar Beginner Two-Hand Arrangement)
function buildOdeToJoy(): ScoreNote[] {
  const t: NoteTuple[] = [
    ['E4', 0, 1, 'right', 3, 0.78, 'mf'], ['E4', 1, 1, 'right', 3, 0.78], ['F4', 2, 1, 'right', 4, 0.8], ['G4', 3, 1, 'right', 5, 0.82],
    ['C3', 0, 4, 'left', 5, 0.62], ['G3', 0, 4, 'left', 1, 0.58],
    ['G4', 4, 1, 'right', 5, 0.8], ['F4', 5, 1, 'right', 4, 0.78], ['E4', 6, 1, 'right', 3, 0.76], ['D4', 7, 1, 'right', 2, 0.75],
    ['G3', 4, 4, 'left', 1, 0.6], ['B2', 4, 4, 'left', 5, 0.58],
    ['C4', 8, 1, 'right', 1, 0.75], ['C4', 9, 1, 'right', 1, 0.75], ['D4', 10, 1, 'right', 2, 0.77], ['E4', 11, 1, 'right', 3, 0.8],
    ['C3', 8, 4, 'left', 5, 0.62], ['G3', 8, 4, 'left', 1, 0.58],
    ['E4', 12, 1.5, 'right', 3, 0.8], ['D4', 13.5, 0.5, 'right', 2, 0.74], ['D4', 14, 2, 'right', 2, 0.76],
    ['G2', 12, 4, 'left', 5, 0.62], ['G3', 12, 4, 'left', 1, 0.58],

    ['E4', 16, 1, 'right', 3, 0.78], ['E4', 17, 1, 'right', 3, 0.78], ['F4', 18, 1, 'right', 4, 0.8], ['G4', 19, 1, 'right', 5, 0.82],
    ['C3', 16, 2, 'left', 5, 0.62], ['G3', 18, 2, 'left', 1, 0.58],
    ['G4', 20, 1, 'right', 5, 0.8], ['F4', 21, 1, 'right', 4, 0.78], ['E4', 22, 1, 'right', 3, 0.76], ['D4', 23, 1, 'right', 2, 0.75],
    ['F3', 20, 2, 'left', 2, 0.6], ['G3', 22, 2, 'left', 1, 0.6],
    ['C4', 24, 1, 'right', 1, 0.75], ['C4', 25, 1, 'right', 1, 0.75], ['D4', 26, 1, 'right', 2, 0.77], ['E4', 27, 1, 'right', 3, 0.8],
    ['C3', 24, 2, 'left', 5, 0.62], ['E3', 26, 2, 'left', 3, 0.58],
    ['D4', 28, 1.5, 'right', 2, 0.78], ['C4', 29.5, 0.5, 'right', 1, 0.74], ['C4', 30, 2, 'right', 1, 0.8],
    ['G2', 28, 2, 'left', 5, 0.62], ['C3', 30, 2, 'left', 3, 0.64],

    ['D4', 32, 1, 'right', 2, 0.74, 'mp'], ['D4', 33, 1, 'right', 2, 0.74], ['E4', 34, 1, 'right', 3, 0.76], ['C4', 35, 1, 'right', 1, 0.74],
    ['G3', 32, 2, 'left', 1, 0.58], ['C3', 34, 2, 'left', 5, 0.58],
    ['D4', 36, 1, 'right', 2, 0.76], ['E4', 37, 0.5, 'right', 3, 0.76], ['F4', 37.5, 0.5, 'right', 4, 0.78], ['E4', 38, 1, 'right', 3, 0.76], ['C4', 39, 1, 'right', 1, 0.74],
    ['G3', 36, 2, 'left', 1, 0.58], ['C3', 38, 2, 'left', 5, 0.58],
    ['D4', 40, 1, 'right', 2, 0.76], ['E4', 41, 0.5, 'right', 3, 0.76], ['F4', 41.5, 0.5, 'right', 4, 0.78], ['E4', 42, 1, 'right', 3, 0.76], ['D4', 43, 1, 'right', 2, 0.74],
    ['G3', 40, 2, 'left', 1, 0.58], ['F3', 42, 2, 'left', 2, 0.58],
    ['C4', 44, 1, 'right', 2, 0.74], ['D4', 45, 1, 'right', 3, 0.76], ['G3', 46, 2, 'right', 1, 0.74],
    ['E3', 44, 2, 'left', 3, 0.58], ['G2', 46, 2, 'left', 5, 0.6],

    ['E4', 48, 1, 'right', 3, 0.82, 'f'], ['E4', 49, 1, 'right', 3, 0.82], ['F4', 50, 1, 'right', 4, 0.84], ['G4', 51, 1, 'right', 5, 0.86],
    ['C3', 48, 4, 'left', 5, 0.66], ['G3', 48, 4, 'left', 1, 0.62],
    ['G4', 52, 1, 'right', 5, 0.84], ['F4', 53, 1, 'right', 4, 0.82], ['E4', 54, 1, 'right', 3, 0.8], ['D4', 55, 1, 'right', 2, 0.78],
    ['G2', 52, 4, 'left', 5, 0.66], ['G3', 52, 4, 'left', 1, 0.62],
    ['C4', 56, 1, 'right', 1, 0.78], ['C4', 57, 1, 'right', 1, 0.78], ['D4', 58, 1, 'right', 2, 0.8], ['E4', 59, 1, 'right', 3, 0.82],
    ['C3', 56, 2, 'left', 5, 0.66], ['E3', 58, 2, 'left', 3, 0.62],
    ['D4', 60, 1.5, 'right', 2, 0.82], ['C4', 61.5, 0.5, 'right', 1, 0.78], ['C4', 62, 2, 'right', 1, 0.84],
    ['G2', 60, 2, 'left', 5, 0.66], ['C3', 62, 2, 'left', 5, 0.7], ['G3', 62, 2, 'left', 1, 0.66],
  ];
  return buildNotes('ode-joy', t);
}

// 3. Hanon — The Virtuoso Pianist, Exercise No. 1 (Complete Ascending 14 + Descending 15 + Final = 30 bars, 2/4, C3/C2)
function buildHanon1Full(): ScoreNote[] {
  const cMajorScale = [0, 2, 4, 5, 7, 9, 11];
  const degreeToMidi = (baseOctaveC: number, degree: number) => {
    const oct = Math.floor(degree / 7);
    const rem = ((degree % 7) + 7) % 7;
    return baseOctaveC + oct * 12 + cMajorScale[rem];
  };

  const t: NoteTuple[] = [];
  let beat = 0;

  // Complete 14 ascending steps (RH C3 -> B4 peaking at G5; LH C2 -> B3 peaking at G4)
  for (let startDeg = 0; startDeg < 14; startDeg++) {
    const offsets = [0, 2, 3, 4, 5, 4, 3, 2];
    const rhFingers: Array<1 | 2 | 3 | 4 | 5> = [1, 2, 3, 4, 5, 4, 3, 2];
    const lhFingers: Array<1 | 2 | 3 | 4 | 5> = [5, 4, 3, 2, 1, 2, 3, 4];
    offsets.forEach((off, idx) => {
      const deg = startDeg + off;
      t.push([degreeToMidi(48, deg), beat, 0.25, 'right', rhFingers[idx], 0.74, beat === 0 ? 'mf' : undefined]);
      t.push([degreeToMidi(36, deg), beat, 0.25, 'left', lhFingers[idx], 0.68]);
      beat += 0.25;
    });
  }

  // Complete 15 descending steps (RH G5 -> G3; LH G4 -> G2)
  for (let step = 0; step < 15; step++) {
    const topDeg = 18 - step;
    const offsets = [0, -2, -3, -4, -5, -4, -3, -2];
    const rhFingers: Array<1 | 2 | 3 | 4 | 5> = [5, 4, 3, 2, 1, 2, 3, 4];
    const lhFingers: Array<1 | 2 | 3 | 4 | 5> = [1, 2, 3, 4, 5, 4, 3, 2];
    offsets.forEach((off, idx) => {
      const deg = topDeg + off;
      t.push([degreeToMidi(48, deg), beat, 0.25, 'right', rhFingers[idx], 0.74]);
      t.push([degreeToMidi(36, deg), beat, 0.25, 'left', lhFingers[idx], 0.68]);
      beat += 0.25;
    });
  }

  t.push(['C3', beat, 2, 'right', 1, 0.8]);
  t.push(['C2', beat, 2, 'left', 5, 0.74]);

  return buildNotes('hanon-1', t);
}

const INLINE_PEDAGOGY_SCORES: Score[] = [
  {
    id: 'bach-minuet-g',
    title: 'G大调小步舞曲 · BWV Anh. 114（完整 A+B 段）',
    subtitle: 'Minuet in G Major · 巴赫笔记本完整 32 小节',
    composer: 'C. Petzold / J.S. Bach · 巴赫笔记本',
    era: 'Baroque · 1725',
    category: 'Baroque',
    difficulty: 'Elementary',
    grade: '完整版 · Grade 2',
    bpm: 114,
    timeSignature: [3, 4],
    keySignature: 'G',
    description: '出自《安娜·玛格达莱娜笔记本》完整 32 小节（含 A 段与 B 段展开）。训练左右手独立性与古典断连奏对比的黄金入门曲。',
    practiceTips: [
      '遵循巴洛克“分手练熟再合手”心法，附带完整 1–5 规范指法徽章！',
      '四分音符轻巧非连音，八分音符流动连贯，留意调号升 F 与 B 段临时升 C。',
    ],
    recommendedPreset: 'parchment',
    coverArt: './art/hero-atelier.jpg',
    tags: ['巴洛克', '复调入门', '完整32小节', '含标准指法'],
    notes: buildMinuetInGFull(),
    totalBeats: 96,
  },
  {
    id: 'beethoven-ode-to-joy',
    title: '欢乐颂 · 第九交响曲主题（完整双手启蒙）',
    subtitle: 'Ode to Joy · Symphony No. 9 Theme',
    composer: 'L. van Beethoven · 贝多芬',
    era: 'Classical · 1824',
    category: 'Classical',
    difficulty: 'Beginner',
    grade: '完整版 · Grade 1',
    bpm: 108,
    timeSignature: [4, 4],
    keySignature: 'C',
    description: '最友好的零基础双手入门完整编配，右手稳定在五指手位（C–G）内完成完整 A-A\'-B-A\' 乐段，附带标准指法与清晰简谱唱名。',
    practiceTips: [
      '开启「简谱 123」与「跟随练琴」，保持五指自然拱形轻松上手！',
    ],
    recommendedPreset: 'bauhaus',
    coverArt: './art/technique-hands.jpg',
    tags: ['零基础入门', '五指手位', '含标准指法', '完整乐谱'],
    notes: buildOdeToJoy(),
    totalBeats: 64,
  },
  {
    id: 'hanon-no-1',
    title: '哈农练指法 · 第1条（完整上下行 30 小节）',
    subtitle: 'The Virtuoso Pianist, Exercise No. 1 (Complete)',
    composer: 'C.-L. Hanon · 哈农',
    era: 'Pedagogy · 1873',
    category: 'Etude',
    difficulty: 'Elementary',
    grade: '完整版 · 基本功',
    bpm: 88,
    timeSignature: [2, 4],
    keySignature: 'C',
    description: '完整收录哈农第 1 条全部 14 阶上行与 15 阶下行及终止音（原谱 2/4 拍十六分音符，C3/C2 起音），精准标注双手全部 1–5 指法，每日热身强化 4/5 指独立性。',
    practiceTips: [
      '速度不是目标，绝对的均匀颗粒感与手腕放松才是核心！建议先以 70% 慢速开始。',
    ],
    recommendedPreset: 'bauhaus',
    coverArt: './art/technique-hands.jpg',
    tags: ['每日热身', '完整上下行', '含标准指法', '基本功'],
    notes: buildHanon1Full(),
    totalBeats: 60,
  },
];

// All 205 complete verified scores (202 human-engraved full-length MIDI/MusicXML + 3 fingered pedagogy pieces)
export const BUILTIN_SCORES: Score[] = [
  ...COMPILED_SCORES_META.map((meta) => ({
    ...meta,
    notes: [],
  })),
  ...INLINE_PEDAGOGY_SCORES,
];

export { isCompiledScore, loadCompiledScoreNotes };
