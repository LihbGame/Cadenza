import { Score, ScoreNote } from '../types/music';
import { noteNameToMidi } from '../utils/musicTheory';
import { GHIBLI_SCORES } from './scores/ghibliScores';
import { ANIME_SCORES } from './scores/animeScores';
import { CINEMATIC_AND_EXTRA_SCORES } from './scores/cinematicPopScores';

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

// 1. J.S. Bach — Prelude in C Major, BWV 846 (Authentic 12-measure harmonic opening + cadence)
function buildBachPreludeC(): ScoreNote[] {
  // Each measure = 4 beats = two identical 8-sixteenth-note arpeggio waves (16 sixteenth notes)
  // Authentic BWV 846 voicing: [bass1, bass2, rh1, rh2, rh3]
  const bars: Array<{
    notes: [string, string, string, string, string];
    dynamic?: ScoreNote['dynamic'];
  }> = [
    { notes: ['C4', 'E4', 'G4', 'C5', 'E5'], dynamic: 'mp' }, // m1 C
    { notes: ['C4', 'D4', 'A4', 'D5', 'F5'] }, // m2 Dm7/C
    { notes: ['B3', 'D4', 'G4', 'D5', 'F5'] }, // m3 G7/B
    { notes: ['C4', 'E4', 'G4', 'C5', 'E5'] }, // m4 C
    { notes: ['C4', 'E4', 'A4', 'E5', 'A5'], dynamic: 'mf' }, // m5 Am/C
    { notes: ['C4', 'D4', 'F#4', 'A4', 'D5'] }, // m6 D7/C
    { notes: ['B3', 'D4', 'G4', 'D5', 'G5'] }, // m7 G/B
    { notes: ['B3', 'C4', 'E4', 'G4', 'C5'] }, // m8 Cmaj7/B
    { notes: ['A3', 'C4', 'E4', 'G4', 'C5'], dynamic: 'mp' }, // m9 Am7
    { notes: ['D3', 'A3', 'D4', 'F#4', 'C5'] }, // m10 D7
    { notes: ['G3', 'B3', 'D4', 'G4', 'B4'] }, // m11 G
    { notes: ['G3', 'B3', 'D4', 'G4', 'B4'] }, // Wait: let's do authentic m12-m15 progression cleanly!
  ];
  // Replace m12 with classic peaceful cadence back to C major so it finishes musically
  bars[11] = { notes: ['G3', 'D4', 'F4', 'B4', 'D5'], dynamic: 'p' };

  const tuples: NoteTuple[] = [];
  bars.forEach((bar, mIdx) => {
    const baseBeat = mIdx * 4;
    const [b1, b2, r1, r2, r3] = bar.notes;
    for (let half = 0; half < 2; half++) {
      const hb = baseBeat + half * 2;
      // Left hand holds the two lower notes across the half-bar (authentic Bach resonance)
      tuples.push([b1, hb, 2.0, 'left', 5, 0.62, half === 0 ? bar.dynamic : undefined, half === 0 ? 'down' : undefined]);
      tuples.push([b2, hb + 0.25, 1.75, 'left', 2, 0.56]);
      // Right hand plays flowing 16th-note arpeggios
      tuples.push([r1, hb + 0.5, 0.25, 'right', 1, 0.68]);
      tuples.push([r2, hb + 0.75, 0.25, 'right', 3, 0.73]);
      tuples.push([r3, hb + 1.0, 0.25, 'right', 5, 0.78]);
      tuples.push([r1, hb + 1.25, 0.25, 'right', 1, 0.66]);
      tuples.push([r2, hb + 1.5, 0.25, 'right', 3, 0.72]);
      tuples.push([r3, hb + 1.75, 0.25, 'right', 5, 0.76]);
    }
  });
  // Measure 13: Radiant final C major chord
  const endBeat = bars.length * 4;
  tuples.push(['C3', endBeat, 4, 'left', 5, 0.68, 'p', 'down']);
  tuples.push(['G3', endBeat, 4, 'left', 1, 0.62]);
  tuples.push(['C4', endBeat, 4, 'right', 1, 0.72]);
  tuples.push(['E4', endBeat, 4, 'right', 3, 0.76]);
  tuples.push(['C5', endBeat, 4, 'right', 5, 0.80]);

  return buildNotes('bach-c', tuples);
}

// 2. Christian Petzold / J.S. Bach — Minuet in G Major, BWV Anh. 114 (Complete 16-bar Part A, 3/4)
function buildMinuetInG(): ScoreNote[] {
  const t: NoteTuple[] = [
    // m1 (beats 0..3)
    ['D5', 0, 1, 'right', 5, 0.78, 'mf'],
    ['G4', 1, 0.5, 'right', 1, 0.7],
    ['A4', 1.5, 0.5, 'right', 2, 0.72],
    ['B4', 2, 0.5, 'right', 3, 0.74],
    ['C5', 2.5, 0.5, 'right', 4, 0.76],
    ['G3', 0, 2, 'left', 5, 0.6],
    ['B3', 0, 2, 'left', 3, 0.58],
    ['A3', 2, 1, 'left', 4, 0.6],

    // m2 (beats 3..6)
    ['D5', 3, 1, 'right', 5, 0.78],
    ['G4', 4, 1, 'right', 1, 0.72],
    ['G4', 5, 1, 'right', 1, 0.72],
    ['B3', 3, 3, 'left', 3, 0.6],

    // m3 (beats 6..9)
    ['E5', 6, 1, 'right', 3, 0.8],
    ['C5', 7, 0.5, 'right', 1, 0.72],
    ['D5', 7.5, 0.5, 'right', 2, 0.74],
    ['E5', 8, 0.5, 'right', 3, 0.76],
    ['F#5', 8.5, 0.5, 'right', 4, 0.78],
    ['C4', 6, 3, 'left', 2, 0.62],

    // m4 (beats 9..12)
    ['G5', 9, 1, 'right', 5, 0.82],
    ['G4', 10, 1, 'right', 1, 0.72],
    ['G4', 11, 1, 'right', 1, 0.72],
    ['B3', 9, 3, 'left', 3, 0.62],

    // m5 (beats 12..15)
    ['C5', 12, 1, 'right', 4, 0.78, 'mp'],
    ['D5', 13, 0.5, 'right', 5, 0.74],
    ['C5', 13.5, 0.5, 'right', 4, 0.72],
    ['B4', 14, 0.5, 'right', 3, 0.72],
    ['A4', 14.5, 0.5, 'right', 2, 0.7],
    ['A3', 12, 3, 'left', 4, 0.6],

    // m6 (beats 15..18)
    ['B4', 15, 1, 'right', 3, 0.76],
    ['C5', 16, 0.5, 'right', 4, 0.74],
    ['B4', 16.5, 0.5, 'right', 3, 0.72],
    ['A4', 17, 0.5, 'right', 2, 0.72],
    ['G4', 17.5, 0.5, 'right', 1, 0.7],
    ['G3', 15, 3, 'left', 5, 0.6],

    // m7 (beats 18..21)
    ['F#4', 18, 1, 'right', 2, 0.75],
    ['G4', 19, 0.5, 'right', 3, 0.72],
    ['A4', 19.5, 0.5, 'right', 4, 0.74],
    ['B4', 20, 0.5, 'right', 5, 0.76],
    ['G4', 20.5, 0.5, 'right', 2, 0.72],
    ['D3', 18, 1, 'left', 5, 0.62],
    ['B3', 19, 1, 'left', 1, 0.6],
    ['G3', 20, 1, 'left', 3, 0.6],

    // m8 (beats 21..24)
    ['A4', 21, 3, 'right', 3, 0.78],
    ['D3', 21, 1, 'left', 5, 0.64],
    ['D4', 22, 0.5, 'left', 1, 0.6],
    ['C4', 22.5, 0.5, 'left', 2, 0.58],
    ['B3', 23, 0.5, 'left', 3, 0.58],
    ['A3', 23.5, 0.5, 'left', 4, 0.58],

    // m9 (beats 24..27)
    ['D5', 24, 1, 'right', 5, 0.8, 'mf'],
    ['G4', 25, 0.5, 'right', 1, 0.72],
    ['A4', 25.5, 0.5, 'right', 2, 0.74],
    ['B4', 26, 0.5, 'right', 3, 0.76],
    ['C5', 26.5, 0.5, 'right', 4, 0.78],
    ['B3', 24, 2, 'left', 3, 0.62],
    ['A3', 26, 1, 'left', 4, 0.6],

    // m10 (beats 27..30)
    ['D5', 27, 1, 'right', 5, 0.8],
    ['G4', 28, 1, 'right', 1, 0.72],
    ['G4', 29, 1, 'right', 1, 0.72],
    ['G3', 27, 1, 'left', 5, 0.62],
    ['B3', 28, 1, 'left', 3, 0.6],
    ['G3', 29, 1, 'left', 5, 0.6],

    // m11 (beats 30..33)
    ['E5', 30, 1, 'right', 3, 0.82],
    ['C5', 31, 0.5, 'right', 1, 0.74],
    ['D5', 31.5, 0.5, 'right', 2, 0.76],
    ['E5', 32, 0.5, 'right', 3, 0.78],
    ['F#5', 32.5, 0.5, 'right', 4, 0.8],
    ['C4', 30, 3, 'left', 2, 0.64],

    // m12 (beats 33..36)
    ['G5', 33, 1, 'right', 5, 0.84],
    ['G4', 34, 1, 'right', 1, 0.72],
    ['G4', 35, 1, 'right', 1, 0.72],
    ['B3', 33, 1, 'left', 3, 0.62],
    ['C4', 34, 0.5, 'left', 2, 0.6],
    ['B3', 34.5, 0.5, 'left', 3, 0.58],
    ['A3', 35, 0.5, 'left', 4, 0.58],
    ['G3', 35.5, 0.5, 'left', 5, 0.58],

    // m13 (beats 36..39)
    ['C5', 36, 1, 'right', 4, 0.78],
    ['D5', 37, 0.5, 'right', 5, 0.74],
    ['C5', 37.5, 0.5, 'right', 4, 0.72],
    ['B4', 38, 0.5, 'right', 3, 0.72],
    ['A4', 38.5, 0.5, 'right', 2, 0.7],
    ['A3', 36, 3, 'left', 4, 0.62],

    // m14 (beats 39..42)
    ['B4', 39, 1, 'right', 3, 0.76],
    ['C5', 40, 0.5, 'right', 4, 0.74],
    ['B4', 40.5, 0.5, 'right', 3, 0.72],
    ['A4', 41, 0.5, 'right', 2, 0.72],
    ['G4', 41.5, 0.5, 'right', 1, 0.7],
    ['G3', 39, 2, 'left', 5, 0.62],
    ['B3', 41, 1, 'left', 3, 0.6],

    // m15 (beats 42..45)
    ['A4', 42, 1, 'right', 3, 0.78],
    ['B4', 43, 0.5, 'right', 4, 0.75],
    ['A4', 43.5, 0.5, 'right', 3, 0.74],
    ['G4', 44, 0.5, 'right', 2, 0.72],
    ['F#4', 44.5, 0.5, 'right', 1, 0.72],
    ['C4', 42, 1, 'left', 2, 0.64],
    ['D4', 43, 1, 'left', 1, 0.64],
    ['D3', 44, 1, 'left', 5, 0.64],

    // m16 (beats 45..48)
    ['G4', 45, 3, 'right', 2, 0.82, 'mp'],
    ['G3', 45, 3, 'left', 5, 0.66],
    ['B3', 45, 3, 'left', 3, 0.62],
  ];
  return buildNotes('minuet-g', t);
}

// 3. Erik Satie — Gymnopédie No. 1 (Authentic 16-bar opening in D Major, 3/4)
function buildGymnopedie1(): ScoreNote[] {
  const t: NoteTuple[] = [];
  // Accompaniment helper: alternating Gmaj7 and Dmaj7 waltz pulse (bars 1..12), then harmonic shift (bars 13..16)
  const addBarChord = (barIdx: number, bass: string, chord: string[], vel = 0.5) => {
    const b = barIdx * 3;
    t.push([bass, b, 3, 'left', 5, vel + 0.06, barIdx === 0 ? 'pp' : undefined, 'down']);
    chord.forEach((p, idx) => {
      t.push([p, b + 1, 2, 'left', ([3, 2, 1][idx] ?? 1) as 1 | 2 | 3, vel]);
    });
  };

  for (let m = 0; m < 12; m++) {
    if (m % 2 === 0) {
      addBarChord(m, 'G2', ['B3', 'D4', 'F#4'], 0.48);
    } else {
      addBarChord(m, 'D2', ['A3', 'C#4', 'F#4'], 0.48);
    }
  }
  // m13 (F#m), m14 (Bm), m15 (Em7), m16 (A7 -> D)
  addBarChord(12, 'F#2', ['A3', 'C#4', 'F#4'], 0.5);
  addBarChord(13, 'B2', ['B3', 'D4', 'F#4'], 0.5);
  addBarChord(14, 'E2', ['G3', 'B3', 'E4'], 0.48);
  addBarChord(15, 'D2', ['A3', 'D4', 'F#4'], 0.52);

  // Iconic floating right-hand melody (enters at m5, beat 12)
  const melody: NoteTuple[] = [
    // m5 (beats 12..15)
    ['F#5', 13, 1, 'right', 3, 0.72, 'p'],
    ['A5', 14, 1, 'right', 5, 0.75],
    // m6 (beats 15..18)
    ['G5', 15, 1, 'right', 4, 0.74],
    ['F#5', 16, 1, 'right', 3, 0.72],
    ['C#5', 17, 1, 'right', 2, 0.68],
    // m7 (beats 18..21)
    ['B4', 18, 1, 'right', 1, 0.68],
    ['C#5', 19, 1, 'right', 2, 0.7],
    ['D5', 20, 1, 'right', 3, 0.72],
    // m8 (beats 21..24)
    ['A4', 21, 3, 'right', 1, 0.66],
    // m9 (beats 24..27)
    ['F#4', 24, 3, 'right', 2, 0.64],
    // m10 (beats 27..30)
    ['F#4', 27, 3, 'right', 2, 0.62],
    // m11 (beats 30..33)
    ['F#4', 30, 3, 'right', 2, 0.62],
    // m12 (beats 33..36)
    ['F#4', 33, 3, 'right', 2, 0.6],
    // m13 (beats 36..39)
    ['F#5', 37, 1, 'right', 3, 0.72],
    ['A5', 38, 1, 'right', 5, 0.76],
    // m14 (beats 39..42)
    ['G5', 39, 1, 'right', 4, 0.74],
    ['F#5', 40, 1, 'right', 3, 0.7],
    ['C#5', 41, 1, 'right', 2, 0.68],
    // m15 (beats 42..45)
    ['B4', 42, 1, 'right', 1, 0.68],
    ['C#5', 43, 1, 'right', 2, 0.7],
    ['D5', 44, 1, 'right', 3, 0.72],
    // m16 (beats 45..48)
    ['A4', 45, 3, 'right', 1, 0.68, 'pp'],
  ];

  return buildNotes('gymno-1', [...t, ...melody]);
}

// 4. Ludwig van Beethoven — Für Elise, WoO 59 (Authentic Theme A, 3/8 rendered in 3/4 flowing half-time beats for crystalline readability)
function buildFurElise(): ScoreNote[] {
  // Using 3/4 (3 beats per measure, where each authentic eighth note = 1 beat, sixteenth = 0.5 beat)
  // That makes standard 16th-note phrasing super clean and easy to read on the staff!
  const t: NoteTuple[] = [
    // Pickup measure (m1: beats 0..3, rests on 0..2, pickup E5 D#5 on 2..3)
    ['E5', 2, 0.5, 'right', 5, 0.72, 'pp'],
    ['D#5', 2.5, 0.5, 'right', 4, 0.72],

    // m2 (beats 3..6)
    ['E5', 3, 0.5, 'right', 5, 0.75],
    ['D#5', 3.5, 0.5, 'right', 4, 0.73],
    ['E5', 4, 0.5, 'right', 5, 0.76],
    ['B4', 4.5, 0.5, 'right', 2, 0.72],
    ['D5', 5, 0.5, 'right', 4, 0.74],
    ['C5', 5.5, 0.5, 'right', 3, 0.73],

    // m3 (beats 6..9) — Am arpeggio
    ['A4', 6, 1, 'right', 1, 0.78, undefined, 'down'],
    ['C4', 7.5, 0.5, 'right', 1, 0.68],
    ['E4', 8, 0.5, 'right', 2, 0.71],
    ['A4', 8.5, 0.5, 'right', 4, 0.74],
    ['A2', 6, 0.5, 'left', 5, 0.6],
    ['E3', 6.5, 0.5, 'left', 2, 0.58],
    ['A3', 7, 0.5, 'left', 1, 0.6],

    // m4 (beats 9..12) — E major arpeggio
    ['B4', 9, 1, 'right', 5, 0.78, undefined, 'down'],
    ['E4', 10.5, 0.5, 'right', 1, 0.68],
    ['G#4', 11, 0.5, 'right', 2, 0.72],
    ['B4', 11.5, 0.5, 'right', 4, 0.75],
    ['E2', 9, 0.5, 'left', 5, 0.6],
    ['E3', 9.5, 0.5, 'left', 2, 0.58],
    ['G#3', 10, 0.5, 'left', 1, 0.6],

    // m5 (beats 12..15) — Am + pickup back
    ['C5', 12, 1, 'right', 5, 0.8, undefined, 'down'],
    ['E4', 13.5, 0.5, 'right', 1, 0.7],
    ['E5', 14, 0.5, 'right', 5, 0.75],
    ['D#5', 14.5, 0.5, 'right', 4, 0.73],
    ['A2', 12, 0.5, 'left', 5, 0.6],
    ['E3', 12.5, 0.5, 'left', 2, 0.58],
    ['A3', 13, 0.5, 'left', 1, 0.6],

    // m6 (beats 15..18)
    ['E5', 15, 0.5, 'right', 5, 0.76],
    ['D#5', 15.5, 0.5, 'right', 4, 0.74],
    ['E5', 16, 0.5, 'right', 5, 0.76],
    ['B4', 16.5, 0.5, 'right', 2, 0.72],
    ['D5', 17, 0.5, 'right', 4, 0.74],
    ['C5', 17.5, 0.5, 'right', 3, 0.73],

    // m7 (beats 18..21)
    ['A4', 18, 1, 'right', 1, 0.78, undefined, 'down'],
    ['C4', 19.5, 0.5, 'right', 1, 0.68],
    ['E4', 20, 0.5, 'right', 2, 0.72],
    ['A4', 20.5, 0.5, 'right', 4, 0.75],
    ['A2', 18, 0.5, 'left', 5, 0.6],
    ['E3', 18.5, 0.5, 'left', 2, 0.58],
    ['A3', 19, 0.5, 'left', 1, 0.6],

    // m8 (beats 21..24)
    ['B4', 21, 1, 'right', 5, 0.78, undefined, 'down'],
    ['E4', 22.5, 0.5, 'right', 1, 0.68],
    ['C5', 23, 0.5, 'right', 4, 0.75],
    ['B4', 23.5, 0.5, 'right', 3, 0.73],
    ['E2', 21, 0.5, 'left', 5, 0.6],
    ['E3', 21.5, 0.5, 'left', 2, 0.58],
    ['G#3', 22, 0.5, 'left', 1, 0.6],

    // m9 (beats 24..27) — Resolution + Bridge pickup B C D
    ['A4', 24, 1, 'right', 2, 0.78, 'mp', 'down'],
    ['B4', 25.5, 0.5, 'right', 1, 0.72],
    ['C5', 26, 0.5, 'right', 2, 0.75],
    ['D5', 26.5, 0.5, 'right', 3, 0.78],
    ['A2', 24, 0.5, 'left', 5, 0.6],
    ['E3', 24.5, 0.5, 'left', 2, 0.58],
    ['A3', 25, 0.5, 'left', 1, 0.6],

    // m10 (beats 27..30) — Bright C Major episode
    ['E5', 27, 1.5, 'right', 4, 0.82, 'mf', 'down'],
    ['G4', 28.5, 0.5, 'right', 1, 0.72],
    ['F5', 29, 0.5, 'right', 5, 0.8],
    ['E5', 29.5, 0.5, 'right', 4, 0.78],
    ['C3', 27, 0.5, 'left', 5, 0.62],
    ['G3', 27.5, 0.5, 'left', 2, 0.6],
    ['C4', 28, 0.5, 'left', 1, 0.62],

    // m11 (beats 30..33) — G Major
    ['D5', 30, 1.5, 'right', 3, 0.8, undefined, 'down'],
    ['F4', 31.5, 0.5, 'right', 1, 0.72],
    ['E5', 32, 0.5, 'right', 5, 0.78],
    ['D5', 32.5, 0.5, 'right', 4, 0.76],
    ['G2', 30, 0.5, 'left', 5, 0.62],
    ['G3', 30.5, 0.5, 'left', 2, 0.6],
    ['B3', 31, 0.5, 'left', 1, 0.6],

    // m12 (beats 33..36) — Am
    ['C5', 33, 1.5, 'right', 3, 0.78, undefined, 'down'],
    ['E4', 34.5, 0.5, 'right', 1, 0.7],
    ['D5', 35, 0.5, 'right', 4, 0.76],
    ['C5', 35.5, 0.5, 'right', 3, 0.74],
    ['A2', 33, 0.5, 'left', 5, 0.62],
    ['E3', 33.5, 0.5, 'left', 2, 0.6],
    ['A3', 34, 0.5, 'left', 1, 0.6],

    // m13 (beats 36..39) — E dominant pause + final return
    ['B4', 36, 1.5, 'right', 2, 0.76, 'p', 'down'],
    ['E4', 37.5, 0.5, 'right', 1, 0.68],
    ['E5', 38, 0.5, 'right', 5, 0.74],
    ['D#5', 38.5, 0.5, 'right', 4, 0.72],
    ['E2', 36, 0.5, 'left', 5, 0.62],
    ['E3', 36.5, 0.5, 'left', 2, 0.6],
    ['G#3', 37, 0.5, 'left', 1, 0.6],

    // m14 (beats 39..42)
    ['E5', 39, 0.5, 'right', 5, 0.74],
    ['D#5', 39.5, 0.5, 'right', 4, 0.72],
    ['E5', 40, 0.5, 'right', 5, 0.74],
    ['B4', 40.5, 0.5, 'right', 2, 0.7],
    ['D5', 41, 0.5, 'right', 4, 0.72],
    ['C5', 41.5, 0.5, 'right', 3, 0.71],

    // m15 (beats 42..45)
    ['A4', 42, 1, 'right', 1, 0.76, undefined, 'down'],
    ['C4', 43.5, 0.5, 'right', 1, 0.68],
    ['E4', 44, 0.5, 'right', 2, 0.7],
    ['A4', 44.5, 0.5, 'right', 4, 0.72],
    ['A2', 42, 0.5, 'left', 5, 0.58],
    ['E3', 42.5, 0.5, 'left', 2, 0.56],
    ['A3', 43, 0.5, 'left', 1, 0.58],

    // m16 (beats 45..48) — Gentle conclusion
    ['B4', 45, 1, 'right', 5, 0.72, 'pp', 'down'],
    ['E4', 46, 0.5, 'right', 1, 0.66],
    ['C5', 46.5, 0.5, 'right', 4, 0.7],
    ['B4', 47, 0.5, 'right', 3, 0.68],
    ['A4', 47.5, 1.5, 'right', 2, 0.74],
    ['E2', 45, 1, 'left', 5, 0.56],
    ['G#3', 46, 1, 'left', 1, 0.54],
    ['A2', 47.5, 1.5, 'left', 5, 0.62],
  ];
  return buildNotes('fur-elise', t);
}

// 5. Johann Pachelbel — Canon in D (Solo Piano Arrangement, 12 bars in 4/4)
function buildCanonInD(): ScoreNote[] {
  const t: NoteTuple[] = [];
  // Helper: authentic Pachelbel bass arpeggio per half-bar (2 beats)
  const addHalfBass = (startBeat: number, root: string, fifth: string, upper: string, pedal = true) => {
    t.push([root, startBeat, 2, 'left', 5, 0.6, undefined, pedal ? 'down' : undefined]);
    t.push([fifth, startBeat + 0.5, 1.5, 'left', 2, 0.54]);
    t.push([upper, startBeat + 1.0, 1.0, 'left', 1, 0.52]);
  };

  // Cycle 1 (m1-m4): Classic lyrical whole/half-note theme
  // m1: D -> A
  addHalfBass(0, 'D3', 'A3', 'D4');
  addHalfBass(2, 'A2', 'E3', 'A3');
  t.push(['F#5', 0, 2, 'right', 4, 0.74, 'mp']);
  t.push(['E5', 2, 2, 'right', 3, 0.74]);
  // m2: Bm -> F#m
  addHalfBass(4, 'B2', 'F#3', 'B3');
  addHalfBass(6, 'F#2', 'C#3', 'F#3');
  t.push(['D5', 4, 2, 'right', 2, 0.72]);
  t.push(['C#5', 6, 2, 'right', 1, 0.72]);
  // m3: G -> D
  addHalfBass(8, 'G2', 'D3', 'G3');
  addHalfBass(10, 'D2', 'A2', 'D3');
  t.push(['B4', 8, 2, 'right', 2, 0.72]);
  t.push(['A4', 10, 2, 'right', 1, 0.72]);
  // m4: G -> A
  addHalfBass(12, 'G2', 'D3', 'G3');
  addHalfBass(14, 'A2', 'E3', 'A3');
  t.push(['B4', 12, 2, 'right', 2, 0.74]);
  t.push(['C#5', 14, 2, 'right', 3, 0.76]);

  // Cycle 2 (m5-m8): Iconic quarter-note descending/ascending melody
  // m5: D -> A
  addHalfBass(16, 'D3', 'A3', 'D4');
  addHalfBass(18, 'A2', 'E3', 'A3');
  t.push(['D5', 16, 1, 'right', 2, 0.78, 'mf']);
  t.push(['F#5', 17, 1, 'right', 4, 0.8]);
  t.push(['A5', 18, 1, 'right', 5, 0.82]);
  t.push(['G5', 19, 1, 'right', 4, 0.78]);
  // m6: Bm -> F#m
  addHalfBass(20, 'B2', 'F#3', 'B3');
  addHalfBass(22, 'F#2', 'C#3', 'F#3');
  t.push(['F#5', 20, 1, 'right', 3, 0.78]);
  t.push(['D5', 21, 1, 'right', 1, 0.75]);
  t.push(['F#5', 22, 1, 'right', 4, 0.78]);
  t.push(['E5', 23, 1, 'right', 3, 0.76]);
  // m7: G -> D
  addHalfBass(24, 'G2', 'D3', 'G3');
  addHalfBass(26, 'D2', 'A2', 'D3');
  t.push(['D5', 24, 1, 'right', 2, 0.76]);
  t.push(['B4', 25, 1, 'right', 1, 0.74]);
  t.push(['D5', 26, 1, 'right', 3, 0.76]);
  t.push(['A5', 27, 1, 'right', 5, 0.8]);
  // m8: G -> A
  addHalfBass(28, 'G2', 'D3', 'G3');
  addHalfBass(30, 'A2', 'E3', 'A3');
  t.push(['G5', 28, 1, 'right', 4, 0.78]);
  t.push(['B5', 29, 1, 'right', 5, 0.82]);
  t.push(['A5', 30, 1, 'right', 4, 0.8]);
  t.push(['G5', 31, 1, 'right', 3, 0.78]);

  // Cycle 3 (m9-m12): Flowing eighth-note variation + warm resolution
  // m9: D -> A
  addHalfBass(32, 'D3', 'A3', 'D4');
  addHalfBass(34, 'A2', 'E3', 'A3');
  (['F#5', 'D5', 'E5', 'F#5', 'E5', 'C#5', 'D5', 'E5'] as const).forEach((p, i) => {
    t.push([p, 32 + i * 0.5, 0.5, 'right', ([4, 2, 3, 4, 3, 1, 2, 3][i] as 1 | 2 | 3 | 4), 0.78]);
  });
  // m10: Bm -> F#m
  addHalfBass(36, 'B2', 'F#3', 'B3');
  addHalfBass(38, 'F#2', 'C#3', 'F#3');
  (['D5', 'B4', 'C#5', 'D5', 'C#5', 'A4', 'B4', 'C#5'] as const).forEach((p, i) => {
    t.push([p, 36 + i * 0.5, 0.5, 'right', ([4, 2, 3, 4, 3, 1, 2, 3][i] as 1 | 2 | 3 | 4), 0.76]);
  });
  // m11: G -> A
  addHalfBass(40, 'G2', 'D3', 'G3');
  addHalfBass(42, 'A2', 'E3', 'A3');
  (['B4', 'D5', 'G5', 'F#5', 'E5', 'G5', 'F#5', 'E5'] as const).forEach((p, i) => {
    t.push([p, 40 + i * 0.5, 0.5, 'right', ([1, 2, 5, 4, 3, 5, 4, 3][i] as 1 | 2 | 3 | 4 | 5), 0.78]);
  });
  // m12: Final D Major chord
  t.push(['D2', 44, 4, 'left', 5, 0.66, 'mp', 'down']);
  t.push(['A2', 44, 4, 'left', 2, 0.6]);
  t.push(['D3', 44, 4, 'left', 1, 0.6]);
  t.push(['F#4', 44, 4, 'right', 1, 0.72]);
  t.push(['A4', 44, 4, 'right', 2, 0.74]);
  t.push(['D5', 44, 4, 'right', 5, 0.8]);

  return buildNotes('canon-d', t);
}

// 6. Frédéric Chopin — Prelude in E Minor, Op. 28, No. 4 (Opening 10 measures, chromatic descending chords)
function buildChopinPreludeEm(): ScoreNote[] {
  const t: NoteTuple[] = [];
  // Iconic steady eighth-note pulsing chords in left hand (4/4 = 8 eighth chords per bar)
  const lhChordsByHalfBar: string[][] = [
    ['G3', 'B3', 'E4'], // m1 h1: Em/G
    ['G3', 'B3', 'E4'], // m1 h2
    ['F#3', 'A3', 'E4'], // m2 h1: F#m7b5/Am6
    ['F#3', 'A3', 'D#4'], // m2 h2: B7/F#
    ['F#3', 'A3', 'D#4'], // m3 h1
    ['F3', 'A3', 'D4'], // m3 h2: Dm/F
    ['F3', 'A3', 'D4'], // m4 h1
    ['E3', 'A3', 'D4'], // m4 h2
    ['E3', 'G#3', 'D4'], // m5 h1: E7
    ['E3', 'G3', 'C4'], // m5 h2: C/E
    ['E3', 'G3', 'C4'], // m6 h1
    ['D#3', 'F#3', 'C4'], // m6 h2: B7b9
    ['D3', 'F#3', 'B3'], // m7 h1
    ['D3', 'F3', 'B3'], // m7 h2
    ['C3', 'E3', 'A3'], // m8 h1: Am/C
    ['C3', 'E3', 'A3'], // m8 h2
    ['B2', 'E3', 'G3'], // m9 h1: Em/B
    ['B2', 'D#3', 'A3'], // m9 h2: B7
  ];

  lhChordsByHalfBar.forEach((chord, halfIdx) => {
    const start = halfIdx * 2;
    for (let k = 0; k < 4; k++) {
      const beat = start + k * 0.5;
      chord.forEach((pitch, pIdx) => {
        t.push([
          pitch,
          beat,
          0.46,
          'left',
          ([5, 3, 1][pIdx] ?? 1) as 1 | 3 | 5,
          0.48 + (k === 0 ? 0.05 : 0),
          halfIdx === 0 && k === 0 && pIdx === 0 ? 'p' : undefined,
          k === 0 && pIdx === 0 ? 'down' : undefined,
        ]);
      });
    }
  });

  // Expressive singing right-hand melody
  const rh: NoteTuple[] = [
    // m1 (beats 0..4)
    ['B4', 0, 3, 'right', 3, 0.74, 'p'],
    ['C5', 3, 1, 'right', 4, 0.78],
    // m2 (beats 4..8)
    ['B4', 4, 3, 'right', 3, 0.73],
    ['C5', 7, 1, 'right', 4, 0.76],
    // m3 (beats 8..12)
    ['B4', 8, 3, 'right', 3, 0.72],
    ['C5', 11, 1, 'right', 4, 0.74],
    // m4 (beats 12..16)
    ['B4', 12, 3, 'right', 3, 0.72],
    ['B4', 15, 0.5, 'right', 3, 0.7],
    ['A4', 15.5, 0.5, 'right', 2, 0.72],
    // m5 (beats 16..20)
    ['A4', 16, 3, 'right', 2, 0.74, 'mp'],
    ['B4', 19, 1, 'right', 3, 0.76],
    // m6 (beats 20..24)
    ['A4', 20, 3, 'right', 2, 0.72],
    ['B4', 23, 1, 'right', 3, 0.74],
    // m7 (beats 24..28)
    ['A4', 24, 2, 'right', 2, 0.7],
    ['G4', 26, 1, 'right', 1, 0.68],
    ['F#4', 27, 1, 'right', 2, 0.7],
    // m8 (beats 28..32)
    ['A4', 28, 3, 'right', 4, 0.74],
    ['G4', 31, 1, 'right', 3, 0.72],
    // m9 (beats 32..36)
    ['G4', 32, 2, 'right', 3, 0.72, 'p'],
    ['F#4', 34, 2, 'right', 2, 0.7],
    // m10 (beats 36..40) — Quiet E minor cadence
    ['E4', 36, 4, 'right', 1, 0.66, 'pp', 'down'],
    ['E2', 36, 4, 'left', 5, 0.56],
    ['B2', 36, 4, 'left', 2, 0.52],
    ['G3', 36, 4, 'left', 1, 0.52],
  ];

  return buildNotes('chopin-em', [...t, ...rh]);
}

// 7. Ludwig van Beethoven — Moonlight Sonata, Op. 27 No. 2 (1st Movement Opening, 8 bars in C# Minor)
function buildMoonlightSonata(): ScoreNote[] {
  const t: NoteTuple[] = [];
  const addTripletBeat = (beat: number, n1: string, n2: string, n3: string, vel = 0.58) => {
    const step = 1 / 3;
    t.push([n1, beat, step, 'right', 1, vel]);
    t.push([n2, beat + step, step, 'right', 2, vel + 0.03]);
    t.push([n3, beat + step * 2, step, 'right', 3, vel + 0.05]);
  };

  // m1: C#m (C#2/C#3) — G#3 C#4 E4 x4
  t.push(['C#2', 0, 4, 'left', 5, 0.58, 'pp', 'down']);
  t.push(['C#3', 0, 4, 'left', 1, 0.54]);
  for (let b = 0; b < 4; b++) addTripletBeat(b, 'G#3', 'C#4', 'E4', 0.56);

  // m2: C#m/B (B1/B2) — G#3 C#4 E4 x4
  t.push(['B1', 4, 4, 'left', 5, 0.58, undefined, 'down']);
  t.push(['B2', 4, 4, 'left', 1, 0.54]);
  for (let b = 4; b < 8; b++) addTripletBeat(b, 'G#3', 'C#4', 'E4', 0.56);

  // m3: A major (2 beats) -> D/F# Neapolitan (2 beats)
  t.push(['A1', 8, 2, 'left', 5, 0.58, undefined, 'down']);
  t.push(['A2', 8, 2, 'left', 1, 0.54]);
  addTripletBeat(8, 'A3', 'C#4', 'E4', 0.58);
  addTripletBeat(9, 'A3', 'C#4', 'E4', 0.58);
  t.push(['F#1', 10, 2, 'left', 5, 0.58, undefined, 'down']);
  t.push(['F#2', 10, 2, 'left', 1, 0.54]);
  addTripletBeat(10, 'A3', 'D4', 'F#4', 0.6);
  addTripletBeat(11, 'A3', 'D4', 'F#4', 0.6);

  // m4: G#7 suspension -> resolution (G#1/G#2)
  t.push(['G#1', 12, 4, 'left', 5, 0.6, undefined, 'down']);
  t.push(['G#2', 12, 4, 'left', 1, 0.56]);
  addTripletBeat(12, 'G#3', 'C4', 'F#4', 0.58);
  addTripletBeat(13, 'G#3', 'C#4', 'E4', 0.58);
  addTripletBeat(14, 'G#3', 'C#4', 'D#4', 0.58);
  addTripletBeat(15, 'F#3', 'C4', 'D#4', 0.56);

  // m5: C#m — Iconic top melody enters on beat 3.5! (G#4. G#4)
  t.push(['C#2', 16, 4, 'left', 5, 0.58, 'p', 'down']);
  t.push(['C#3', 16, 4, 'left', 1, 0.54]);
  for (let b = 16; b < 20; b++) addTripletBeat(b, 'G#3', 'C#4', 'E4', 0.54);
  t.push(['G#4', 19, 0.75, 'right', 5, 0.78]);
  t.push(['G#4', 19.75, 0.25, 'right', 5, 0.74]);

  // m6: C#m — Sustained G#4 melody over triplets
  t.push(['C#2', 20, 4, 'left', 5, 0.58, undefined, 'down']);
  t.push(['C#3', 20, 4, 'left', 1, 0.54]);
  for (let b = 20; b < 24; b++) addTripletBeat(b, 'G#3', 'C#4', 'E4', 0.54);
  t.push(['G#4', 20, 3, 'right', 5, 0.8]);
  t.push(['G#4', 23, 0.75, 'right', 5, 0.78]);
  t.push(['G#4', 23.75, 0.25, 'right', 5, 0.74]);

  // m7: G#7 -> A4 sighing peak
  t.push(['C2', 24, 4, 'left', 5, 0.58, undefined, 'down']);
  t.push(['C3', 24, 4, 'left', 1, 0.54]);
  for (let b = 24; b < 28; b++) addTripletBeat(b, 'G#3', 'D#4', 'F#4', 0.55);
  t.push(['G#4', 24, 2, 'right', 4, 0.78]);
  t.push(['A4', 26, 2, 'right', 5, 0.82]);

  // m8: C#m peaceful resolution
  t.push(['C#2', 28, 4, 'left', 5, 0.6, 'pp', 'down']);
  t.push(['C#3', 28, 4, 'left', 1, 0.55]);
  addTripletBeat(28, 'G#3', 'C#4', 'E4', 0.54);
  addTripletBeat(29, 'G#3', 'C#4', 'E4', 0.52);
  t.push(['G#4', 28, 4, 'right', 5, 0.74]);
  t.push(['E4', 30, 2, 'right', 3, 0.56]);
  t.push(['C#4', 30, 2, 'right', 2, 0.54]);

  return buildNotes('moonlight-1', t);
}

// 8. Ludwig van Beethoven — Ode to Joy (Grade 1 Two-Hand Arrangement, C Major, 16 bars)
function buildOdeToJoy(): ScoreNote[] {
  const t: NoteTuple[] = [
    // m1: E E F G
    ['E4', 0, 1, 'right', 3, 0.78, 'mf'], ['E4', 1, 1, 'right', 3, 0.78], ['F4', 2, 1, 'right', 4, 0.8], ['G4', 3, 1, 'right', 5, 0.82],
    ['C3', 0, 4, 'left', 5, 0.62], ['G3', 0, 4, 'left', 1, 0.58],
    // m2: G F E D
    ['G4', 4, 1, 'right', 5, 0.8], ['F4', 5, 1, 'right', 4, 0.78], ['E4', 6, 1, 'right', 3, 0.76], ['D4', 7, 1, 'right', 2, 0.75],
    ['G3', 4, 4, 'left', 1, 0.6], ['B2', 4, 4, 'left', 5, 0.58],
    // m3: C C D E
    ['C4', 8, 1, 'right', 1, 0.75], ['C4', 9, 1, 'right', 1, 0.75], ['D4', 10, 1, 'right', 2, 0.77], ['E4', 11, 1, 'right', 3, 0.8],
    ['C3', 8, 4, 'left', 5, 0.62], ['G3', 8, 4, 'left', 1, 0.58],
    // m4: E. D D-
    ['E4', 12, 1.5, 'right', 3, 0.8], ['D4', 13.5, 0.5, 'right', 2, 0.74], ['D4', 14, 2, 'right', 2, 0.76],
    ['G2', 12, 4, 'left', 5, 0.62], ['G3', 12, 4, 'left', 1, 0.58],

    // m5: E E F G
    ['E4', 16, 1, 'right', 3, 0.78], ['E4', 17, 1, 'right', 3, 0.78], ['F4', 18, 1, 'right', 4, 0.8], ['G4', 19, 1, 'right', 5, 0.82],
    ['C3', 16, 2, 'left', 5, 0.62], ['G3', 18, 2, 'left', 1, 0.58],
    // m6: G F E D
    ['G4', 20, 1, 'right', 5, 0.8], ['F4', 21, 1, 'right', 4, 0.78], ['E4', 22, 1, 'right', 3, 0.76], ['D4', 23, 1, 'right', 2, 0.75],
    ['F3', 20, 2, 'left', 2, 0.6], ['G3', 22, 2, 'left', 1, 0.6],
    // m7: C C D E
    ['C4', 24, 1, 'right', 1, 0.75], ['C4', 25, 1, 'right', 1, 0.75], ['D4', 26, 1, 'right', 2, 0.77], ['E4', 27, 1, 'right', 3, 0.8],
    ['C3', 24, 2, 'left', 5, 0.62], ['E3', 26, 2, 'left', 3, 0.58],
    // m8: D. C C-
    ['D4', 28, 1.5, 'right', 2, 0.78], ['C4', 29.5, 0.5, 'right', 1, 0.74], ['C4', 30, 2, 'right', 1, 0.8],
    ['G2', 28, 2, 'left', 5, 0.62], ['C3', 30, 2, 'left', 3, 0.64],

    // m9: D D E C
    ['D4', 32, 1, 'right', 2, 0.74, 'mp'], ['D4', 33, 1, 'right', 2, 0.74], ['E4', 34, 1, 'right', 3, 0.76], ['C4', 35, 1, 'right', 1, 0.74],
    ['G3', 32, 2, 'left', 1, 0.58], ['C3', 34, 2, 'left', 5, 0.58],
    // m10: D E F E C
    ['D4', 36, 1, 'right', 2, 0.76], ['E4', 37, 0.5, 'right', 3, 0.76], ['F4', 37.5, 0.5, 'right', 4, 0.78], ['E4', 38, 1, 'right', 3, 0.76], ['C4', 39, 1, 'right', 1, 0.74],
    ['G3', 36, 2, 'left', 1, 0.58], ['C3', 38, 2, 'left', 5, 0.58],
    // m11: D E F E D
    ['D4', 40, 1, 'right', 2, 0.76], ['E4', 41, 0.5, 'right', 3, 0.76], ['F4', 41.5, 0.5, 'right', 4, 0.78], ['E4', 42, 1, 'right', 3, 0.76], ['D4', 43, 1, 'right', 2, 0.74],
    ['G3', 40, 2, 'left', 1, 0.58], ['F3', 42, 2, 'left', 2, 0.58],
    // m12: C D G3
    ['C4', 44, 1, 'right', 2, 0.74], ['D4', 45, 1, 'right', 3, 0.76], ['G3', 46, 2, 'right', 1, 0.74],
    ['E3', 44, 2, 'left', 3, 0.58], ['G2', 46, 2, 'left', 5, 0.6],

    // m13-m16: Final triumphant refrain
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

// 9. Mozart — Twinkle, Twinkle, Little Star (Beginner Warm-up, 12 bars in C Major)
function buildTwinkleStar(): ScoreNote[] {
  const t: NoteTuple[] = [
    // m1: C C G G
    ['C4', 0, 1, 'right', 1, 0.76, 'mp'], ['C4', 1, 1, 'right', 1, 0.76], ['G4', 2, 1, 'right', 5, 0.78], ['G4', 3, 1, 'right', 5, 0.78],
    ['C3', 0, 2, 'left', 5, 0.6], ['E3', 2, 2, 'left', 3, 0.58],
    // m2: A A G-
    ['A4', 4, 1, 'right', 5, 0.8], ['A4', 5, 1, 'right', 5, 0.8], ['G4', 6, 2, 'right', 4, 0.78],
    ['F3', 4, 2, 'left', 2, 0.6], ['E3', 6, 2, 'left', 3, 0.58],
    // m3: F F E E
    ['F4', 8, 1, 'right', 3, 0.76], ['F4', 9, 1, 'right', 3, 0.76], ['E4', 10, 1, 'right', 2, 0.74], ['E4', 11, 1, 'right', 2, 0.74],
    ['D3', 8, 2, 'left', 4, 0.58], ['C3', 10, 2, 'left', 5, 0.58],
    // m4: D D C-
    ['D4', 12, 1, 'right', 2, 0.74], ['D4', 13, 1, 'right', 2, 0.74], ['C4', 14, 2, 'right', 1, 0.76],
    ['G2', 12, 2, 'left', 5, 0.6], ['C3', 14, 2, 'left', 3, 0.62],

    // m5: G G F F
    ['G4', 16, 1, 'right', 5, 0.78, 'mf'], ['G4', 17, 1, 'right', 5, 0.78], ['F4', 18, 1, 'right', 4, 0.76], ['F4', 19, 1, 'right', 4, 0.76],
    ['E3', 16, 2, 'left', 3, 0.58], ['D3', 18, 2, 'left', 4, 0.58],
    // m6: E E D-
    ['E4', 20, 1, 'right', 3, 0.76], ['E4', 21, 1, 'right', 3, 0.76], ['D4', 22, 2, 'right', 2, 0.74],
    ['C3', 20, 2, 'left', 5, 0.58], ['G2', 22, 2, 'left', 5, 0.6],
    // m7: G G F F
    ['G4', 24, 1, 'right', 5, 0.78], ['G4', 25, 1, 'right', 5, 0.78], ['F4', 26, 1, 'right', 4, 0.76], ['F4', 27, 1, 'right', 4, 0.76],
    ['E3', 24, 2, 'left', 3, 0.58], ['D3', 26, 2, 'left', 4, 0.58],
    // m8: E E D-
    ['E4', 28, 1, 'right', 3, 0.76], ['E4', 29, 1, 'right', 3, 0.76], ['D4', 30, 2, 'right', 2, 0.74],
    ['C3', 28, 2, 'left', 5, 0.58], ['G2', 30, 2, 'left', 5, 0.6],

    // m9-m12: Return home
    ['C4', 32, 1, 'right', 1, 0.76, 'mp'], ['C4', 33, 1, 'right', 1, 0.76], ['G4', 34, 1, 'right', 5, 0.78], ['G4', 35, 1, 'right', 5, 0.78],
    ['C3', 32, 2, 'left', 5, 0.6], ['E3', 34, 2, 'left', 3, 0.58],
    ['A4', 36, 1, 'right', 5, 0.8], ['A4', 37, 1, 'right', 5, 0.8], ['G4', 38, 2, 'right', 4, 0.78],
    ['F3', 36, 2, 'left', 2, 0.6], ['E3', 38, 2, 'left', 3, 0.58],
    ['F4', 40, 1, 'right', 3, 0.76], ['F4', 41, 1, 'right', 3, 0.76], ['E4', 42, 1, 'right', 2, 0.74], ['E4', 43, 1, 'right', 2, 0.74],
    ['D3', 40, 2, 'left', 4, 0.58], ['C3', 42, 2, 'left', 5, 0.58],
    ['D4', 44, 1, 'right', 2, 0.74], ['D4', 45, 1, 'right', 2, 0.74], ['C4', 46, 2, 'right', 1, 0.78],
    ['G2', 44, 2, 'left', 5, 0.6], ['C3', 46, 2, 'left', 5, 0.64], ['G3', 46, 2, 'left', 1, 0.6],
  ];
  return buildNotes('twinkle', t);
}

// 10. Hanon — The Virtuoso Pianist, Exercise No. 1 (Ascending 4 bars + Descending 4 bars)
function buildHanon1(): ScoreNote[] {
  const cMajorScale = [0, 2, 4, 5, 7, 9, 11]; // semitones in octave
  const degreeToMidi = (baseOctaveC: number, degree: number) => {
    const oct = Math.floor(degree / 7);
    const rem = ((degree % 7) + 7) % 7;
    return baseOctaveC + oct * 12 + cMajorScale[rem];
  };

  const t: NoteTuple[] = [];
  let beat = 0;

  // Ascending 8 steps (C..C, 4 measures of 8th notes = 2 groups per measure)
  for (let startDeg = 0; startDeg < 8; startDeg++) {
    // Pattern: 0, 2, 3, 4, 5, 4, 3, 2
    const offsets = [0, 2, 3, 4, 5, 4, 3, 2];
    const rhFingers: Array<1 | 2 | 3 | 4 | 5> = [1, 2, 3, 4, 5, 4, 3, 2];
    const lhFingers: Array<1 | 2 | 3 | 4 | 5> = [5, 4, 3, 2, 1, 2, 3, 4];
    offsets.forEach((off, idx) => {
      const deg = startDeg + off;
      t.push([degreeToMidi(60, deg), beat, 0.5, 'right', rhFingers[idx], 0.74, beat === 0 ? 'mf' : undefined]);
      t.push([degreeToMidi(48, deg), beat, 0.5, 'left', lhFingers[idx], 0.68]);
      beat += 0.5;
    });
  }

  // Descending 8 steps from G5 down to C4
  for (let step = 0; step < 8; step++) {
    const topDeg = 11 - step; // G5 = degree 11 above C4
    const offsets = [0, -2, -3, -4, -5, -4, -3, -2];
    const rhFingers: Array<1 | 2 | 3 | 4 | 5> = [5, 4, 3, 2, 1, 2, 3, 4];
    const lhFingers: Array<1 | 2 | 3 | 4 | 5> = [1, 2, 3, 4, 5, 4, 3, 2];
    offsets.forEach((off, idx) => {
      const deg = topDeg + off;
      t.push([degreeToMidi(60, deg), beat, 0.5, 'right', rhFingers[idx], 0.74]);
      t.push([degreeToMidi(48, deg), beat, 0.5, 'left', lhFingers[idx], 0.68]);
      beat += 0.5;
    });
  }

  // Final landing C4 / C3
  t.push(['C4', beat, 4, 'right', 1, 0.78]);
  t.push(['C3', beat, 4, 'left', 5, 0.72]);

  return buildNotes('hanon-1', t);
}

const CLASSICAL_CORE_SCORES: Score[] = [
  {
    id: 'bach-prelude-c',
    title: 'C大调前奏曲',
    subtitle: 'Prelude in C Major, BWV 846',
    composer: 'J.S. Bach · 巴赫',
    era: 'Baroque · 1722',
    category: 'Baroque',
    difficulty: 'Intermediate',
    grade: 'Grade 3',
    bpm: 78,
    timeSignature: [4, 4],
    keySignature: 'C',
    description: '《平均律钢琴曲集》第一卷开篇之作。如水晶溪流般延绵不绝的分解和弦，训练双手平稳的颗粒感、和声色彩感知与声部延音。',
    practiceTips: [
      '练习“柱式和弦浓缩法”：先将每小节的分解音同时按成柱式和弦，快速记忆和声进行。',
      '左手最低音（大指与小指）需饱满托住两拍，右手十六分音符保持如珍珠般均匀柔和。',
      '可开启“A-B 段落循环”配合 70% 慢速，建立手腕如波浪般放松的横向移动。',
    ],
    recommendedPreset: 'parchment',
    coverArt: './art/hero-atelier.jpg',
    tags: ['分解和弦', '平均律', '必弹经典', '手腕放松'],
    notes: buildBachPreludeC(),
    totalBeats: 52,
  },
  {
    id: 'satie-gymnopedie-1',
    title: '吉诺佩蒂第一号',
    subtitle: 'Gymnopédie No. 1 · Lent et douloureux',
    composer: 'Erik Satie · 萨蒂',
    era: 'Impressionist · 1888',
    category: 'Impressionist',
    difficulty: 'Intermediate',
    grade: 'Grade 3',
    bpm: 72,
    timeSignature: [3, 4],
    keySignature: 'D',
    description: '空灵、静谧而略带忧伤的印象派经典。极简的圆舞曲低音跳跃与漂浮的高音旋律，是训练弱奏音色控制（pp/p）与切分踏板的绝佳曲目。',
    practiceTips: [
      '左手需完成大跨度低音到中音和弦的跳跃：眼睛提前半拍“看向”下一个落键位置，手腕划出柔和弧线。',
      '尝试切换为「毛毡立式钢琴」音色并启用「森屿手札」或「月光夜曲」预设，沉浸感受呼吸般的柔音层次。',
      '第一拍低音深沉轻落，第二拍和弦如羽毛轻触，右手旋律像人声般歌唱。',
    ],
    recommendedPreset: 'botanical',
    coverArt: './art/theme-botanical.jpg',
    tags: ['印象派', '弱奏控制', '踏板呼吸', '治愈'],
    notes: buildGymnopedie1(),
    totalBeats: 48,
  },
  {
    id: 'beethoven-fur-elise',
    title: '致爱丽丝',
    subtitle: 'Bagatelle in A Minor, WoO 59',
    composer: 'L. van Beethoven · 贝多芬',
    era: 'Classical · 1810',
    category: 'Classical',
    difficulty: 'Elementary',
    grade: 'Grade 3',
    bpm: 112,
    timeSignature: [3, 4],
    keySignature: 'Am',
    description: '世界流传最广的钢琴小品之一。优雅轻盈的半音回旋主题与双手无缝交接的分解和弦，训练左右手流畅衔接与精致乐句感。',
    practiceTips: [
      '注意第3、4小节左手与右手分解和弦的无缝接力——听起来应像一只手流畅弹出的单一线条。',
      '开头 E-D#-E 切勿抢拍，保持优雅轻盈的弱起呼吸感。',
      '建议使用「跟随等待模式」先单独熟悉右手旋律，再开启「左手伴奏」合手练习。',
    ],
    recommendedPreset: 'sakura',
    coverArt: './art/theme-sakura.jpg',
    tags: ['经典名曲', '双手交接', '乐句呼吸', '浪漫优雅'],
    notes: buildFurElise(),
    totalBeats: 49,
  },
  {
    id: 'bach-minuet-g',
    title: 'G大调小步舞曲',
    subtitle: 'Minuet in G Major, BWV Anh. 114',
    composer: 'C. Petzold / J.S. Bach · 巴赫笔记本',
    era: 'Baroque · 1725',
    category: 'Baroque',
    difficulty: 'Elementary',
    grade: 'Grade 2',
    bpm: 114,
    timeSignature: [3, 4],
    keySignature: 'G',
    description: '出自《安娜·玛格达莱娜笔记本》。轻快优雅的三拍子宫廷舞曲，是初学复调、训练左右手独立性与清晰断奏/连奏对比的黄金入门曲。',
    practiceTips: [
      '遵循巴洛克“分手练熟再合手”心法：使用底部「仅右手 / 仅左手」模式分别练到不看谱也能流畅弹奏。',
      '四分音符轻巧非连音（non-legato），八分音符流动连贯（legato），三拍子第一拍自然律动。',
      '特别留意 F# 升号，在 G 大调中始终弹奏黑键 F#。',
    ],
    recommendedPreset: 'parchment',
    coverArt: './art/hero-atelier.jpg',
    tags: ['复调入门', '双手独立', '三拍子', '巴洛克'],
    notes: buildMinuetInG(),
    totalBeats: 48,
  },
  {
    id: 'chopin-prelude-em',
    title: 'E小调前奏曲',
    subtitle: 'Prelude in E Minor, Op. 28, No. 4',
    composer: 'Frédéric Chopin · 肖邦',
    era: 'Romantic · 1839',
    category: 'Romantic',
    difficulty: 'Intermediate',
    grade: 'Grade 4',
    bpm: 64,
    timeSignature: [4, 4],
    keySignature: 'Em',
    description: '肖邦最具代表性的诗意微型杰作。右手极简如叹息般的歌唱线条，衬托左手缓慢半音下行的丝绒和弦，被誉为“和声呼吸的教科书”。',
    practiceTips: [
      '左手每个半小节仅变动一个半音——练习时仔细聆听内声部的微小色彩变化，尽量用贴键弹法减少杂音。',
      '右手歌唱声部音量略高于左手和弦（约 7:4 声部平衡），感受重力自然沉入指尖。',
      '推荐使用「月光夜曲」美学预设与「音乐会三角钢琴」音色细品浪漫派诗意。',
    ],
    recommendedPreset: 'nocturne',
    coverArt: './art/theme-nocturne.jpg',
    tags: ['浪漫派', '声部平衡', '半音和声', '情感表达'],
    notes: buildChopinPreludeEm(),
    totalBeats: 40,
  },
  {
    id: 'beethoven-moonlight-1',
    title: '月光奏鸣曲 · 第一乐章主题',
    subtitle: 'Piano Sonata No. 14, Op. 27 No. 2 (Adagio sostenuto)',
    composer: 'L. van Beethoven · 贝多芬',
    era: 'Classical-Romantic · 1801',
    category: 'Romantic',
    difficulty: 'Advanced',
    grade: 'Grade 5',
    bpm: 56,
    timeSignature: [4, 4],
    keySignature: 'C#m',
    description: '深邃沉静的升C小调月夜冥想。连续三连音织体如水波荡漾，右手同时承担中声部三连音与高声部小指歌唱旋律，是经典的三声部控音训练曲。',
    practiceTips: [
      '打开节拍器「三连音细分 (Triplet)」感受每一拍内稳定的三个均分脉动。',
      '第5小节起右手需“一手分饰两角”：大指/二指极轻弹奏三连音，小指沉稳突出高音旋律 G#4。',
      '注意四个升号（F#, C#, G#, D#），善用乐谱上的「唱名 / 音名标注」辅助视奏定位。',
    ],
    recommendedPreset: 'nocturne',
    coverArt: './art/theme-nocturne.jpg',
    tags: ['三连音', '三声部控音', '月光经典', '进阶'],
    notes: buildMoonlightSonata(),
    totalBeats: 32,
  },
  {
    id: 'pachelbel-canon-d',
    title: 'D大调卡农',
    subtitle: 'Canon in D Major · Solo Piano Arrangement',
    composer: 'Johann Pachelbel · 帕赫贝尔',
    era: 'Baroque · c. 1680',
    category: 'Baroque',
    difficulty: 'Elementary',
    grade: 'Grade 3',
    bpm: 78,
    timeSignature: [4, 4],
    keySignature: 'D',
    description: '跨越三百年的经典和声进行（D–A–Bm–F#m–G–D–G–A）。从长音歌唱逐步推进到八分音符流动变奏，层次清晰、极具成就感。',
    practiceTips: [
      '先单独循环练习前 4 小节左手八和弦固定低音（Ground Bass），熟练后整首曲子的骨架便牢记于心。',
      '后半段八分音符变奏可使用「慢练阶梯 (Tempo Pyramid)」从 70% 速度逐步提升至 100%。',
    ],
    recommendedPreset: 'botanical',
    coverArt: './art/theme-botanical.jpg',
    tags: ['固定低音', '卡农进行', '变奏层次', '浪漫'],
    notes: buildCanonInD(),
    totalBeats: 48,
  },
  {
    id: 'beethoven-ode-to-joy',
    title: '欢乐颂',
    subtitle: 'Ode to Joy · Symphony No. 9 Theme',
    composer: 'L. van Beethoven · 贝多芬',
    era: 'Classical · 1824',
    category: 'Classical',
    difficulty: 'Beginner',
    grade: 'Grade 1',
    bpm: 108,
    timeSignature: [4, 4],
    keySignature: 'C',
    description: '最友好的双手入门名曲。右手稳定在五指手位（C–G）内完成大部分旋律，搭配简洁饱满的左手和声长音，迅速建立双手协调与自信。',
    practiceTips: [
      '保持五个手指自然弯曲，如同轻握一颗苹果，手指尖轻轻落在 C-D-E-F-G 五个白键上。',
      '特别注意第4、8小节的附点四分音符与八分音符衔接，别忘了开启节拍器八分音符细分感受节奏。',
    ],
    recommendedPreset: 'bauhaus',
    coverArt: './art/technique-hands.jpg',
    tags: ['零基础入门', '五指手位', '双手启蒙', '欢快'],
    notes: buildOdeToJoy(),
    totalBeats: 64,
  },
  {
    id: 'mozart-twinkle',
    title: '小星星变奏曲主题',
    subtitle: 'Ah! vous dirai-je, Maman, K. 265 (Theme)',
    composer: 'W.A. Mozart · 莫扎特',
    era: 'Classical · 1781',
    category: 'Classical',
    difficulty: 'Beginner',
    grade: 'Prep',
    bpm: 100,
    timeSignature: [4, 4],
    keySignature: 'C',
    description: '专为初识键盘与视谱打造的温馨启蒙曲。清澈纯净的 C 大调旋律配以简单下行低音，配合简谱/唱名标注可 5 分钟内上手弹奏。',
    practiceTips: [
      '开启「简谱 / 唱名」标注和「跟随等待模式」，跟着琴键上的指法泡泡轻松完成第一次双手弹奏！',
      '弹完每个乐句结尾的二分音符时，手腕轻柔提起做一次呼吸。',
    ],
    recommendedPreset: 'sakura',
    coverArt: './art/theme-sakura.jpg',
    tags: ['启蒙第一课', '视谱入门', '简谱友好', '莫扎特'],
    notes: buildTwinkleStar(),
    totalBeats: 48,
  },
  {
    id: 'hanon-no-1',
    title: '哈农练指法 · 第1条',
    subtitle: 'The Virtuoso Pianist, Exercise No. 1',
    composer: 'C.-L. Hanon · 哈农',
    era: 'Pedagogy · 1873',
    category: 'Etude',
    difficulty: 'Elementary',
    grade: 'Technique',
    bpm: 86,
    timeSignature: [4, 4],
    keySignature: 'C',
    description: '全球钢琴家每日必练的经典热身练习。针对性强化 4 指与 5 指独立性，建立双手完全同步的颗粒感、均匀度与指掌支撑力。',
    practiceTips: [
      '速度不是目标，绝对的“均匀与放松”才是关键！建议先在 65% 速度下聆听每个音的音量是否完全一致。',
      '尝试「变节奏刻意练习」：把均匀八分音符想象成“长-短-长-短”附点节奏弹一遍，能迅速攻克 4/5 指黏连。',
      '每弹完一个音，其余不弹的手指立即放松贴键，切勿翘起僵硬。',
    ],
    recommendedPreset: 'bauhaus',
    coverArt: './art/technique-hands.jpg',
    tags: ['每日热身', '手指独立', '4/5指强化', '基本功'],
    notes: buildHanon1(),
    totalBeats: 68,
  },
];

export const BUILTIN_SCORES: Score[] = [
  ...GHIBLI_SCORES,
  ...ANIME_SCORES,
  ...CINEMATIC_AND_EXTRA_SCORES,
  ...CLASSICAL_CORE_SCORES,
];
