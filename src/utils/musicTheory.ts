// Core music theory helpers: pitch math, solfege, Jianpu, staff positions, chord recognition, QWERTY mapping

const SHARP_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const FLAT_NAMES = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];
const SOLFEGE_SHARP = ['Do', 'Di', 'Re', 'Ri', 'Mi', 'Fa', 'Fi', 'Sol', 'Si', 'La', 'Li', 'Ti'];
const SOLFEGE_FLAT = ['Do', 'Ra', 'Re', 'Me', 'Mi', 'Fa', 'Se', 'Sol', 'Le', 'La', 'Te', 'Ti'];
const JIANPU_SHARP = ['1', '#1', '2', '#2', '3', '4', '#4', '5', '#5', '6', '#6', '7'];
const JIANPU_FLAT = ['1', 'b2', '2', 'b3', '3', '4', 'b5', '5', 'b6', '6', 'b7', '7'];

export const PITCH_RAINBOW_COLORS = [
  '#D94B43', // C
  '#D96A3B', // C#
  '#DC8B2E', // D
  '#C9A427', // D#
  '#6DA332', // E
  '#2E9668', // F
  '#258E8C', // F#
  '#2E7BB5', // G
  '#4564BA', // G#
  '#6C57B8', // A
  '#9C4FA8', // A#
  '#C94C7E', // B
];

export const KEY_SIGNATURES: Record<
  string,
  {
    fifths: number; // + for sharps, - for flats
    preferFlats: boolean;
    alteredLetters: Record<string, 1 | -1>; // letter -> sharp(+1) or flat(-1)
    label: string;
    tonicPc: number;
  }
> = {
  C: { fifths: 0, preferFlats: false, alteredLetters: {}, label: 'C Major', tonicPc: 0 },
  Am: { fifths: 0, preferFlats: false, alteredLetters: {}, label: 'A Minor', tonicPc: 9 },
  G: { fifths: 1, preferFlats: false, alteredLetters: { F: 1 }, label: 'G Major', tonicPc: 7 },
  Em: { fifths: 1, preferFlats: false, alteredLetters: { F: 1 }, label: 'E Minor', tonicPc: 4 },
  D: { fifths: 2, preferFlats: false, alteredLetters: { F: 1, C: 1 }, label: 'D Major', tonicPc: 2 },
  Bm: { fifths: 2, preferFlats: false, alteredLetters: { F: 1, C: 1 }, label: 'B Minor', tonicPc: 11 },
  A: { fifths: 3, preferFlats: false, alteredLetters: { F: 1, C: 1, G: 1 }, label: 'A Major', tonicPc: 9 },
  'F#m': { fifths: 3, preferFlats: false, alteredLetters: { F: 1, C: 1, G: 1 }, label: 'F# Minor', tonicPc: 6 },
  E: { fifths: 4, preferFlats: false, alteredLetters: { F: 1, C: 1, G: 1, D: 1 }, label: 'E Major', tonicPc: 4 },
  'C#m': { fifths: 4, preferFlats: false, alteredLetters: { F: 1, C: 1, G: 1, D: 1 }, label: 'C# Minor', tonicPc: 1 },
  F: { fifths: -1, preferFlats: true, alteredLetters: { B: -1 }, label: 'F Major', tonicPc: 5 },
  Dm: { fifths: -1, preferFlats: true, alteredLetters: { B: -1 }, label: 'D Minor', tonicPc: 2 },
  Bb: { fifths: -2, preferFlats: true, alteredLetters: { B: -1, E: -1 }, label: 'Bb Major', tonicPc: 10 },
  Gm: { fifths: -2, preferFlats: true, alteredLetters: { B: -1, E: -1 }, label: 'G Minor', tonicPc: 7 },
  Eb: { fifths: -3, preferFlats: true, alteredLetters: { B: -1, E: -1, A: -1 }, label: 'Eb Major', tonicPc: 3 },
  Cm: { fifths: -3, preferFlats: true, alteredLetters: { B: -1, E: -1, A: -1 }, label: 'C Minor', tonicPc: 0 },
  Ab: { fifths: -4, preferFlats: true, alteredLetters: { B: -1, E: -1, A: -1, D: -1 }, label: 'Ab Major', tonicPc: 8 },
  Fm: { fifths: -4, preferFlats: true, alteredLetters: { B: -1, E: -1, A: -1, D: -1 }, label: 'F Minor', tonicPc: 5 },
  Db: { fifths: -5, preferFlats: true, alteredLetters: { B: -1, E: -1, A: -1, D: -1, G: -1 }, label: 'Db Major', tonicPc: 1 },
  Bbm: { fifths: -5, preferFlats: true, alteredLetters: { B: -1, E: -1, A: -1, D: -1, G: -1 }, label: 'Bb Minor', tonicPc: 10 },
  Gb: { fifths: -6, preferFlats: true, alteredLetters: { B: -1, E: -1, A: -1, D: -1, G: -1, C: -1 }, label: 'Gb Major', tonicPc: 6 },
  Ebm: { fifths: -6, preferFlats: true, alteredLetters: { B: -1, E: -1, A: -1, D: -1, G: -1, C: -1 }, label: 'Eb Minor', tonicPc: 3 },
  B: { fifths: 5, preferFlats: false, alteredLetters: { F: 1, C: 1, G: 1, D: 1, A: 1 }, label: 'B Major', tonicPc: 11 },
  'G#m': { fifths: 5, preferFlats: false, alteredLetters: { F: 1, C: 1, G: 1, D: 1, A: 1 }, label: 'G# Minor', tonicPc: 8 },
};

export function getKeySignatureInfo(keySig: string) {
  return KEY_SIGNATURES[keySig] ?? KEY_SIGNATURES.C;
}

export function midiToFrequency(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

export function isBlackKey(midi: number): boolean {
  const pc = ((midi % 12) + 12) % 12;
  return pc === 1 || pc === 3 || pc === 6 || pc === 8 || pc === 10;
}

export function midiToNoteName(midi: number, preferFlats = false): string {
  const octave = Math.floor(midi / 12) - 1;
  const pc = ((midi % 12) + 12) % 12;
  return `${preferFlats ? FLAT_NAMES[pc] : SHARP_NAMES[pc]}${octave}`;
}

export function midiToSolfege(midi: number, preferFlats = false): string {
  const pc = ((midi % 12) + 12) % 12;
  return preferFlats ? SOLFEGE_FLAT[pc] : SOLFEGE_SHARP[pc];
}

export function midiToJianpu(midi: number, preferFlats = false): string {
  const pc = ((midi % 12) + 12) % 12;
  const octave = Math.floor(midi / 12) - 1;
  const base = preferFlats ? JIANPU_FLAT[pc] : JIANPU_SHARP[pc];
  if (octave >= 5) return `${base}·`;
  if (octave <= 3) return `${base},`;
  return base;
}

export function noteNameToMidi(name: string): number {
  const match = name.trim().match(/^([A-Ga-g])([#b]?)(-?\d)$/);
  if (!match) return 60;
  const letter = match[1].toUpperCase();
  const accidental = match[2];
  const octave = parseInt(match[3], 10);
  const baseMap: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  let semitone = baseMap[letter] ?? 0;
  if (accidental === '#') semitone += 1;
  if (accidental === 'b') semitone -= 1;
  return (octave + 1) * 12 + semitone;
}

// Compute diatonic step index (C0 = 0, D0 = 1, ..., C4 = 28) and accidental relative to key signature
const SHARP_DIATONIC_MAP: Array<{ step: number; letter: string; acc: 0 | 1 }> = [
  { step: 0, letter: 'C', acc: 0 },
  { step: 0, letter: 'C', acc: 1 },
  { step: 1, letter: 'D', acc: 0 },
  { step: 1, letter: 'D', acc: 1 },
  { step: 2, letter: 'E', acc: 0 },
  { step: 3, letter: 'F', acc: 0 },
  { step: 3, letter: 'F', acc: 1 },
  { step: 4, letter: 'G', acc: 0 },
  { step: 4, letter: 'G', acc: 1 },
  { step: 5, letter: 'A', acc: 0 },
  { step: 5, letter: 'A', acc: 1 },
  { step: 6, letter: 'B', acc: 0 },
];

const FLAT_DIATONIC_MAP: Array<{ step: number; letter: string; acc: 0 | -1 }> = [
  { step: 0, letter: 'C', acc: 0 },
  { step: 1, letter: 'D', acc: -1 },
  { step: 1, letter: 'D', acc: 0 },
  { step: 2, letter: 'E', acc: -1 },
  { step: 2, letter: 'E', acc: 0 },
  { step: 3, letter: 'F', acc: 0 },
  { step: 4, letter: 'G', acc: -1 },
  { step: 4, letter: 'G', acc: 0 },
  { step: 5, letter: 'A', acc: -1 },
  { step: 5, letter: 'A', acc: 0 },
  { step: 6, letter: 'B', acc: -1 },
  { step: 6, letter: 'B', acc: 0 },
];

export interface StaffPitchInfo {
  diatonicIndex: number; // C4 = 28, E4 = 30 (bottom treble line), G2 = 18 (bottom bass line)
  accidental: '' | '♯' | '♭' | '♮';
  letter: string;
}

export function midiToStaffPitch(midi: number, keySig = 'C'): StaffPitchInfo {
  const keyInfo = getKeySignatureInfo(keySig);
  const octave = Math.floor(midi / 12) - 1;
  const pc = ((midi % 12) + 12) % 12;
  const mapped = keyInfo.preferFlats ? FLAT_DIATONIC_MAP[pc] : SHARP_DIATONIC_MAP[pc];
  const diatonicIndex = octave * 7 + mapped.step;
  const keyAcc = keyInfo.alteredLetters[mapped.letter] ?? 0;

  let accidental: '' | '♯' | '♭' | '♮' = '';
  if (mapped.acc !== keyAcc) {
    if (mapped.acc === 1) accidental = '♯';
    else if (mapped.acc === -1) accidental = '♭';
    else accidental = '♮';
  }
  return { diatonicIndex, accidental, letter: mapped.letter };
}

// Recognize live chord or interval from currently active MIDI notes
const CHORD_PATTERNS: Array<{ intervals: number[]; suffix: string; labelZh: string }> = [
  { intervals: [0, 4, 7], suffix: 'maj', labelZh: '大三和弦' },
  { intervals: [0, 3, 7], suffix: 'm', labelZh: '小三和弦' },
  { intervals: [0, 3, 6], suffix: 'dim', labelZh: '减三和弦' },
  { intervals: [0, 4, 8], suffix: 'aug', labelZh: '增三和弦' },
  { intervals: [0, 5, 7], suffix: 'sus4', labelZh: '挂四和弦' },
  { intervals: [0, 2, 7], suffix: 'sus2', labelZh: '挂二和弦' },
  { intervals: [0, 4, 7, 11], suffix: 'maj7', labelZh: '大七和弦' },
  { intervals: [0, 4, 7, 10], suffix: '7', labelZh: '属七和弦' },
  { intervals: [0, 3, 7, 10], suffix: 'm7', labelZh: '小七和弦' },
  { intervals: [0, 3, 6, 9], suffix: 'dim7', labelZh: '减七和弦' },
  { intervals: [0, 3, 6, 10], suffix: 'm7♭5', labelZh: '半减七和弦' },
  { intervals: [0, 4, 7, 9], suffix: '6', labelZh: '大六和弦' },
  { intervals: [0, 3, 7, 9], suffix: 'm6', labelZh: '小六和弦' },
  { intervals: [0, 2, 4, 7], suffix: 'add9', labelZh: '加九和弦' },
];

const INTERVAL_NAMES: Record<number, { en: string; zh: string }> = {
  1: { en: 'Minor 2nd', zh: '小二度' },
  2: { en: 'Major 2nd', zh: '大二度' },
  3: { en: 'Minor 3rd', zh: '小三度' },
  4: { en: 'Major 3rd', zh: '大三度' },
  5: { en: 'Perfect 4th', zh: '纯四度' },
  6: { en: 'Tritone', zh: '三全音' },
  7: { en: 'Perfect 5th', zh: '纯五度' },
  8: { en: 'Minor 6th', zh: '小六度' },
  9: { en: 'Major 6th', zh: '大六度' },
  10: { en: 'Minor 7th', zh: '小七度' },
  11: { en: 'Major 7th', zh: '大七度' },
  12: { en: 'Octave', zh: '纯八度' },
};

export interface ChordRecognition {
  symbol: string;
  detail: string;
}

export function detectChordOrInterval(midis: number[]): ChordRecognition | null {
  const uniqueMidis = Array.from(new Set(midis)).sort((a, b) => a - b);
  if (uniqueMidis.length === 0) return null;

  if (uniqueMidis.length === 1) {
    const m = uniqueMidis[0];
    return {
      symbol: midiToNoteName(m),
      detail: `${midiToSolfege(m)} · 简谱 ${midiToJianpu(m)}`,
    };
  }

  if (uniqueMidis.length === 2) {
    const diff = uniqueMidis[1] - uniqueMidis[0];
    const modDiff = diff <= 12 ? diff : diff % 12 || 12;
    const info = INTERVAL_NAMES[modDiff];
    return {
      symbol: `${midiToNoteName(uniqueMidis[0])} + ${midiToNoteName(uniqueMidis[1])}`,
      detail: info ? `${info.zh} · ${info.en}` : `${diff} 半音`,
    };
  }

  const pcs = Array.from(new Set(uniqueMidis.map((m) => ((m % 12) + 12) % 12))).sort((a, b) => a - b);
  const bassPc = ((uniqueMidis[0] % 12) + 12) % 12;

  for (const root of pcs) {
    const normalized = pcs
      .map((pc) => (pc - root + 12) % 12)
      .sort((a, b) => a - b);

    for (const pattern of CHORD_PATTERNS) {
      if (
        normalized.length === pattern.intervals.length &&
        pattern.intervals.every((iv, idx) => normalized[idx] === iv)
      ) {
        const rootName = SHARP_NAMES[root];
        const slash = bassPc !== root ? `/${SHARP_NAMES[bassPc]}` : '';
        return {
          symbol: `${rootName}${pattern.suffix === 'maj' ? '' : pattern.suffix}${slash}`,
          detail: slash ? `${pattern.labelZh} (转位)` : pattern.labelZh,
        };
      }
    }
  }

  return {
    symbol: uniqueMidis.slice(0, 4).map((m) => SHARP_NAMES[m % 12]).join(' · '),
    detail: `${uniqueMidis.length} 音复音和声`,
  };
}

// Ergonomic 2-octave computer keyboard layout (relative to baseOctave, default C4 = 60 and C3 = 48)
// Lower row Z-M = lower octave white keys (C3..B3), upper row Q-U = C4..B4, I-P = C5..E5
export const COMPUTER_KEY_TO_SEMITONE_OFFSET: Record<string, number> = {
  // Lower octave: C3 (offset -12) to B3 (offset -1)
  z: -12,
  s: -11,
  x: -10,
  d: -9,
  c: -8,
  v: -7,
  g: -6,
  b: -5,
  h: -4,
  n: -3,
  j: -2,
  m: -1,
  // Middle octave: C4 (offset 0) to E5 (offset 16)
  q: 0,
  '2': 1,
  w: 2,
  '3': 3,
  e: 4,
  r: 5,
  '5': 6,
  t: 7,
  '6': 8,
  y: 9,
  '7': 10,
  u: 11,
  i: 12,
  '9': 13,
  o: 14,
  '0': 15,
  p: 16,
};

export function getComputerKeyLabelForMidi(midi: number, baseMidi = 60): string | null {
  const offset = midi - baseMidi;
  for (const [key, semitone] of Object.entries(COMPUTER_KEY_TO_SEMITONE_OFFSET)) {
    if (semitone === offset) {
      return key.toUpperCase();
    }
  }
  return null;
}

export function getKeyboardBounds(range: '37' | '61' | '88'): { startMidi: number; endMidi: number } {
  if (range === '37') return { startMidi: 48, endMidi: 84 }; // C3 - C6
  if (range === '88') return { startMidi: 21, endMidi: 108 }; // A0 - C8
  return { startMidi: 36, endMidi: 96 }; // C2 - C7 (61 keys)
}

export function getBeatsPerMeasure(timeSignature: [number, number]): number {
  const [num, den] = timeSignature;
  return num * (4 / den);
}
