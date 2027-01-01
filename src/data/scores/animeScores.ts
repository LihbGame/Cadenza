import { Score } from '../../types/music';
import {
  addArpeggio2,
  addArpeggio4,
  buildNotes,
  NoteTuple,
} from './helpers';

// 1. 《你的名字。》Sparkle (火花 / スパークル — 星空钢琴主题) — C Major, 4/4
function buildSparkle(): Score['notes'] {
  const t: NoteTuple[] = [];
  // Iconic shimmering ostinato intro (m1-m2): E5 D5 C5 D5 E5 G5 | E5 D5 C5 D5 C5 A4
  addArpeggio4(t, 0, ['F2', 'C3', 'A3', 'C4'], 0.56);
  (['E5', 'D5', 'C5', 'D5', 'E5', 'G5', 'E5', 'D5'] as const).forEach((p, i) => {
    t.push([p, i * 0.5, 0.5, 'right', ([3, 2, 1, 2, 3, 5, 3, 2][i] as 1 | 2 | 3 | 5), 0.74, i === 0 ? 'mp' : undefined]);
  });

  addArpeggio4(t, 4, ['G2', 'D3', 'B3', 'D4'], 0.56);
  (['C5', 'D5', 'E5', 'G5', 'E5', 'D5', 'C5', 'D5'] as const).forEach((p, i) => {
    t.push([p, 4 + i * 0.5, 0.5, 'right', ([1, 2, 3, 5, 3, 2, 1, 2][i] as 1 | 2 | 3 | 5), 0.74]);
  });

  // m3: Am7 (beats 8..12) — E5 D5 C5 D5 E5 A5 G5 E5
  addArpeggio4(t, 8, ['A2', 'E3', 'C4', 'E4'], 0.58);
  (['E5', 'D5', 'C5', 'D5', 'E5', 'A5', 'G5', 'E5'] as const).forEach((p, i) => {
    t.push([p, 8 + i * 0.5, 0.5, 'right', ([3, 2, 1, 2, 3, 5, 4, 3][i] as 1 | 2 | 3 | 4 | 5), 0.76]);
  });

  // m4: C/G -> G (beats 12..16) — D5 C5 B4 C5 D5 -
  addArpeggio2(t, 12, ['C3', 'G3', 'E4'], 0.56);
  addArpeggio2(t, 14, ['G2', 'D3', 'B3'], 0.58);
  t.push(['D5', 12, 0.5, 'right', 3, 0.76]);
  t.push(['C5', 12.5, 0.5, 'right', 2, 0.74]);
  t.push(['B4', 13, 0.5, 'right', 1, 0.72]);
  t.push(['C5', 13.5, 0.5, 'right', 2, 0.74]);
  t.push(['D5', 14, 2.0, 'right', 3, 0.78]);

  // m5-m8: Soaring comet chorus! (F -> G -> Em7 -> Am7 -> Dm7 -> G -> C)
  addArpeggio4(t, 16, ['F2', 'C3', 'A3', 'C4'], 0.62);
  t.push(['E5', 16, 1.0, 'right', 3, 0.84, 'mf']);
  t.push(['G5', 17, 1.0, 'right', 4, 0.86]);
  t.push(['A5', 18, 1.0, 'right', 5, 0.88]);
  t.push(['G5', 19, 0.5, 'right', 4, 0.82]);
  t.push(['E5', 19.5, 0.5, 'right', 3, 0.8]);

  addArpeggio4(t, 20, ['G2', 'D3', 'B3', 'D4'], 0.62);
  t.push(['D5', 20, 1.5, 'right', 2, 0.82]);
  t.push(['E5', 21.5, 0.5, 'right', 3, 0.8]);
  t.push(['G5', 22, 1.0, 'right', 5, 0.86]);
  t.push(['D5', 23, 1.0, 'right', 2, 0.8]);

  addArpeggio2(t, 24, ['E2', 'B2', 'G3'], 0.6);
  addArpeggio2(t, 26, ['A2', 'E3', 'C4'], 0.6);
  t.push(['G5', 24, 1.0, 'right', 4, 0.84]);
  t.push(['A5', 25, 0.5, 'right', 5, 0.86]);
  t.push(['G5', 25.5, 0.5, 'right', 4, 0.82]);
  t.push(['E5', 26, 1.0, 'right', 3, 0.82]);
  t.push(['C5', 27, 1.0, 'right', 1, 0.78]);

  addArpeggio2(t, 28, ['F2', 'C3', 'A3'], 0.58);
  addArpeggio2(t, 30, ['G2', 'D3', 'B3'], 0.58);
  t.push(['D5', 28, 1.0, 'right', 2, 0.8]);
  t.push(['E5', 29, 0.5, 'right', 3, 0.8]);
  t.push(['G5', 29.5, 0.5, 'right', 5, 0.84]);
  t.push(['D5', 30, 2.0, 'right', 2, 0.78]);

  // m9: Luminous starry resolution Cmaj7
  t.push(['C2', 32, 4, 'left', 5, 0.62, 'p', 'down']);
  t.push(['G2', 32, 4, 'left', 2, 0.56]);
  t.push(['E3', 32, 4, 'left', 1, 0.54]);
  t.push(['C5', 32, 4, 'right', 1, 0.76]);
  t.push(['G5', 32, 4, 'right', 5, 0.8]);

  return buildNotes('anime-sparkle', t);
}

// 2. 《你的名字。》Katawaredoki (黄昏之时 / かたわれ時) — A Major, 4/4
function buildKatawaredoki(): Score['notes'] {
  const t: NoteTuple[] = [];
  // m1: Dmaj7 (beats 0..4) — C#5 D5 E5 A5 G#5 E5
  addArpeggio4(t, 0, ['D2', 'A2', 'F#3', 'C#4'], 0.54);
  t.push(['C#5', 0, 0.5, 'right', 2, 0.72, 'p']);
  t.push(['D5', 0.5, 0.5, 'right', 3, 0.74]);
  t.push(['E5', 1.0, 1.0, 'right', 4, 0.78]);
  t.push(['A5', 2.0, 1.0, 'right', 5, 0.82]);
  t.push(['G#5', 3.0, 0.5, 'right', 4, 0.76]);
  t.push(['E5', 3.5, 0.5, 'right', 3, 0.74]);

  // m2: E -> F#m7 (beats 4..8) — B4 C#5 D5 F#5 E5 C#5
  addArpeggio2(t, 4, ['E2', 'B2', 'G#3'], 0.54);
  addArpeggio2(t, 6, ['F#2', 'C#3', 'A3'], 0.56);
  t.push(['B4', 4, 0.5, 'right', 1, 0.72]);
  t.push(['C#5', 4.5, 0.5, 'right', 2, 0.74]);
  t.push(['D5', 5.0, 1.0, 'right', 3, 0.78]);
  t.push(['F#5', 6.0, 1.0, 'right', 5, 0.82]);
  t.push(['E5', 7.0, 0.5, 'right', 4, 0.76]);
  t.push(['C#5', 7.5, 0.5, 'right', 2, 0.74]);

  // m3: Bm7 -> E7 (beats 8..12) — D5 C#5 B4 A4 B4
  addArpeggio2(t, 8, ['B2', 'F#3', 'D4'], 0.54);
  addArpeggio2(t, 10, ['E2', 'B2', 'G#3'], 0.54);
  t.push(['D5', 8, 1.0, 'right', 3, 0.76]);
  t.push(['C#5', 9, 0.5, 'right', 2, 0.74]);
  t.push(['B4', 9.5, 0.5, 'right', 1, 0.72]);
  t.push(['A4', 10, 1.0, 'right', 1, 0.74]);
  t.push(['B4', 11, 1.0, 'right', 2, 0.76]);

  // m4: A -> E/G# (beats 12..16) — C#5 - - E5
  addArpeggio2(t, 12, ['A2', 'E3', 'C#4'], 0.56);
  addArpeggio2(t, 14, ['G#2', 'E3', 'B3'], 0.54);
  t.push(['C#5', 12, 3.0, 'right', 2, 0.76]);
  t.push(['E5', 15, 1.0, 'right', 4, 0.78]);

  // m5: Dmaj7 emotional swell (beats 16..20) — A5 B5 C#6 B5 A5 F#5
  addArpeggio4(t, 16, ['D2', 'A2', 'F#3', 'D4'], 0.6);
  t.push(['A5', 16, 1.0, 'right', 3, 0.84, 'mf']);
  t.push(['B5', 17, 0.5, 'right', 4, 0.84]);
  t.push(['C#6', 17.5, 0.5, 'right', 5, 0.88]);
  t.push(['B5', 18, 1.0, 'right', 4, 0.84]);
  t.push(['A5', 19, 0.5, 'right', 3, 0.8]);
  t.push(['F#5', 19.5, 0.5, 'right', 2, 0.78]);

  // m6: C#m7 -> F#m7 (beats 20..24) — G#5 A5 B5 G#5 E5
  addArpeggio2(t, 20, ['C#2', 'G#2', 'E3'], 0.6);
  addArpeggio2(t, 22, ['F#2', 'C#3', 'A3'], 0.58);
  t.push(['G#5', 20, 1.0, 'right', 3, 0.82]);
  t.push(['A5', 21, 0.5, 'right', 4, 0.84]);
  t.push(['B5', 21.5, 0.5, 'right', 5, 0.86]);
  t.push(['G#5', 22, 1.0, 'right', 3, 0.8]);
  t.push(['E5', 23, 1.0, 'right', 1, 0.76]);

  // m7: Bm7 -> E7sus4 (beats 24..28) — F#5 E5 D5 C#5 B4
  addArpeggio2(t, 24, ['B2', 'F#3', 'D4'], 0.56);
  addArpeggio2(t, 26, ['E2', 'B2', 'A3'], 0.54);
  t.push(['F#5', 24, 1.0, 'right', 4, 0.78, 'mp']);
  t.push(['E5', 25, 1.0, 'right', 3, 0.76]);
  t.push(['D5', 26, 1.0, 'right', 2, 0.74]);
  t.push(['B4', 27, 1.0, 'right', 1, 0.72]);

  // m8: Amaj7 twilight hush (beats 28..32)
  t.push(['A2', 28, 4, 'left', 5, 0.58, 'pp', 'down']);
  t.push(['E3', 28, 4, 'left', 2, 0.54]);
  t.push(['C#4', 28, 4, 'left', 1, 0.52]);
  t.push(['G#4', 28, 4, 'right', 1, 0.68]);
  t.push(['A4', 28, 4, 'right', 2, 0.74]);

  return buildNotes('anime-kataware', t);
}

// 3. 《铃芽之旅》Suzume (すずめ — 神秘空灵钢琴主题) — D Minor, 4/4
function buildSuzume(): Score['notes'] {
  const t: NoteTuple[] = [];
  // Iconic haunting resonant pulse + lyrical Dorian/minor vocal melody
  // m1: Dm (beats 0..4) — D5 F5 E5 D5 A4
  t.push(['D2', 0, 4, 'left', 5, 0.6, 'p', 'down']);
  t.push(['A2', 0.5, 3.5, 'left', 2, 0.52]);
  t.push(['D3', 1.0, 3.0, 'left', 1, 0.52]);
  t.push(['D5', 0, 1.0, 'right', 2, 0.76]);
  t.push(['F5', 1.0, 1.0, 'right', 4, 0.8]);
  t.push(['E5', 2.0, 0.5, 'right', 3, 0.76]);
  t.push(['D5', 2.5, 0.5, 'right', 2, 0.74]);
  t.push(['A4', 3.0, 1.0, 'right', 1, 0.72]);

  // m2: Bbmaj7 (beats 4..8) — D5 F5 G5 A5 F5 E5
  t.push(['Bb1', 4, 4, 'left', 5, 0.6, undefined, 'down']);
  t.push(['F2', 4.5, 3.5, 'left', 2, 0.52]);
  t.push(['D3', 5.0, 3.0, 'left', 1, 0.52]);
  t.push(['D5', 4, 0.5, 'right', 2, 0.76]);
  t.push(['F5', 4.5, 0.5, 'right', 3, 0.78]);
  t.push(['G5', 5.0, 1.0, 'right', 4, 0.82]);
  t.push(['A5', 6.0, 1.0, 'right', 5, 0.84]);
  t.push(['F5', 7.0, 0.5, 'right', 3, 0.78]);
  t.push(['E5', 7.5, 0.5, 'right', 2, 0.76]);

  // m3: C -> Am (beats 8..12) — G5 F5 E5 D5 C5
  addArpeggio2(t, 8, ['C2', 'G2', 'E3'], 0.56);
  addArpeggio2(t, 10, ['A2', 'E3', 'C4'], 0.56);
  t.push(['G5', 8, 1.0, 'right', 5, 0.82]);
  t.push(['F5', 9, 0.5, 'right', 4, 0.78]);
  t.push(['E5', 9.5, 0.5, 'right', 3, 0.76]);
  t.push(['D5', 10, 1.0, 'right', 2, 0.76]);
  t.push(['C5', 11, 1.0, 'right', 1, 0.74]);

  // m4: Dm (beats 12..16) — D5 - A4 C5
  addArpeggio4(t, 12, ['D2', 'A2', 'D3', 'F3'], 0.56);
  t.push(['D5', 12, 2.5, 'right', 2, 0.78]);
  t.push(['A4', 14.5, 0.75, 'right', 1, 0.72]);
  t.push(['C5', 15.25, 0.75, 'right', 2, 0.76]);

  // m5: Bb -> C (beats 16..20) — D5 F5 A5 G5 F5 E5
  addArpeggio2(t, 16, ['Bb2', 'F3', 'D4'], 0.6);
  addArpeggio2(t, 18, ['C3', 'G3', 'E4'], 0.6);
  t.push(['D5', 16, 0.5, 'right', 1, 0.8, 'mf']);
  t.push(['F5', 16.5, 0.5, 'right', 2, 0.82]);
  t.push(['A5', 17, 1.0, 'right', 5, 0.86]);
  t.push(['G5', 18, 1.0, 'right', 4, 0.84]);
  t.push(['F5', 19, 0.5, 'right', 3, 0.8]);
  t.push(['E5', 19.5, 0.5, 'right', 2, 0.78]);

  // m6: Dm -> Am/C (beats 20..24) — F5 E5 D5 C5 A4
  addArpeggio2(t, 20, ['D2', 'A2', 'F3'], 0.6);
  addArpeggio2(t, 22, ['C2', 'A2', 'E3'], 0.58);
  t.push(['F5', 20, 1.0, 'right', 4, 0.82]);
  t.push(['E5', 21, 0.5, 'right', 3, 0.78]);
  t.push(['D5', 21.5, 0.5, 'right', 2, 0.76]);
  t.push(['C5', 22, 1.0, 'right', 2, 0.76]);
  t.push(['A4', 23, 1.0, 'right', 1, 0.74]);

  // m7: Gm7 -> A7 (beats 24..28) — Bb4 C5 D5 E5 C#5
  addArpeggio2(t, 24, ['G2', 'D3', 'Bb3'], 0.56);
  addArpeggio2(t, 26, ['A2', 'E3', 'C#4'], 0.56);
  t.push(['Bb4', 24, 1.0, 'right', 2, 0.76, 'mp']);
  t.push(['C5', 25, 0.5, 'right', 3, 0.76]);
  t.push(['D5', 25.5, 0.5, 'right', 4, 0.78]);
  t.push(['E5', 26, 1.0, 'right', 5, 0.8]);
  t.push(['C#5', 27, 1.0, 'right', 3, 0.76]);

  // m8: Dm resonant portal chord (beats 28..32)
  t.push(['D2', 28, 4, 'left', 5, 0.62, 'p', 'down']);
  t.push(['A2', 28, 4, 'left', 2, 0.56]);
  t.push(['F3', 28, 4, 'left', 1, 0.54]);
  t.push(['D5', 28, 4, 'right', 2, 0.78]);
  t.push(['A5', 28, 4, 'right', 5, 0.8]);

  return buildNotes('anime-suzume', t);
}

// 4. 《四月是你的谎言》若能绽放光芒 (Hikaru Nara · 抒情钢琴版) — C Major, 4/4
function buildHikaruNara(): Score['notes'] {
  const t: NoteTuple[] = [];
  // m1: C -> G/B (beats 0..4) — G4 C5 D5 E5 G5 E5 D5 C5
  addArpeggio2(t, 0, ['C3', 'G3', 'E4'], 0.58);
  addArpeggio2(t, 2, ['B2', 'G3', 'D4'], 0.58);
  t.push(['G4', 0, 0.5, 'right', 1, 0.76, 'mf']);
  t.push(['C5', 0.5, 0.5, 'right', 2, 0.78]);
  t.push(['D5', 1.0, 0.5, 'right', 3, 0.8]);
  t.push(['E5', 1.5, 0.5, 'right', 4, 0.82]);
  t.push(['G5', 2.0, 0.5, 'right', 5, 0.84]);
  t.push(['E5', 2.5, 0.5, 'right', 4, 0.8]);
  t.push(['D5', 3.0, 0.5, 'right', 3, 0.78]);
  t.push(['C5', 3.5, 0.5, 'right', 2, 0.76]);

  // m2: Am7 -> Em7 (beats 4..8) — A4 C5 D5 E5 D5 C5 B4
  addArpeggio2(t, 4, ['A2', 'E3', 'C4'], 0.58);
  addArpeggio2(t, 6, ['E2', 'B2', 'G3'], 0.58);
  t.push(['A4', 4, 0.5, 'right', 1, 0.76]);
  t.push(['C5', 4.5, 0.5, 'right', 2, 0.78]);
  t.push(['D5', 5.0, 0.5, 'right', 3, 0.8]);
  t.push(['E5', 5.5, 1.0, 'right', 4, 0.82]);
  t.push(['D5', 6.5, 0.5, 'right', 3, 0.78]);
  t.push(['C5', 7.0, 0.5, 'right', 2, 0.76]);
  t.push(['B4', 7.5, 0.5, 'right', 1, 0.74]);

  // m3: Fmaj7 -> C/E (beats 8..12) — A4 C5 F5 E5 D5 C5
  addArpeggio2(t, 8, ['F2', 'C3', 'A3'], 0.6);
  addArpeggio2(t, 10, ['E2', 'C3', 'G3'], 0.58);
  t.push(['A4', 8, 0.5, 'right', 1, 0.76]);
  t.push(['C5', 8.5, 0.5, 'right', 2, 0.78]);
  t.push(['F5', 9.0, 1.0, 'right', 5, 0.84]);
  t.push(['E5', 10.0, 1.0, 'right', 4, 0.82]);
  t.push(['D5', 11.0, 0.5, 'right', 3, 0.78]);
  t.push(['C5', 11.5, 0.5, 'right', 2, 0.76]);

  // m4: Dm7 -> G7 (beats 12..16) — D5 E5 G5 -
  addArpeggio2(t, 12, ['D2', 'A2', 'F3'], 0.58);
  addArpeggio2(t, 14, ['G2', 'D3', 'B3'], 0.6);
  t.push(['D5', 12, 1.0, 'right', 2, 0.78]);
  t.push(['E5', 13, 1.0, 'right', 3, 0.8]);
  t.push(['G5', 14, 2.0, 'right', 5, 0.84]);

  // m5: C -> G (beats 16..20) — C6 B5 A5 G5 E5 G5
  addArpeggio2(t, 16, ['C3', 'G3', 'E4'], 0.64);
  addArpeggio2(t, 18, ['G2', 'D3', 'B3'], 0.64);
  t.push(['C6', 16, 1.0, 'right', 5, 0.88, 'f']);
  t.push(['B5', 17, 0.5, 'right', 4, 0.84]);
  t.push(['A5', 17.5, 0.5, 'right', 3, 0.82]);
  t.push(['G5', 18, 1.0, 'right', 2, 0.84]);
  t.push(['E5', 19, 0.5, 'right', 1, 0.8]);
  t.push(['G5', 19.5, 0.5, 'right', 3, 0.82]);

  // m6: Am7 -> F (beats 20..24) — A5 G5 E5 D5 C5 A4
  addArpeggio2(t, 20, ['A2', 'E3', 'C4'], 0.62);
  addArpeggio2(t, 22, ['F2', 'C3', 'A3'], 0.62);
  t.push(['A5', 20, 1.0, 'right', 5, 0.86]);
  t.push(['G5', 21, 0.5, 'right', 4, 0.82]);
  t.push(['E5', 21.5, 0.5, 'right', 3, 0.8]);
  t.push(['D5', 22, 1.0, 'right', 2, 0.8]);
  t.push(['C5', 23, 1.0, 'right', 1, 0.78]);

  // m7: Dm7 -> G7 (beats 24..28) — D5 F5 E5 D5 G5
  addArpeggio2(t, 24, ['D2', 'A2', 'F3'], 0.58);
  addArpeggio2(t, 26, ['G2', 'D3', 'B3'], 0.6);
  t.push(['D5', 24, 0.5, 'right', 1, 0.78]);
  t.push(['F5', 24.5, 0.5, 'right', 3, 0.82]);
  t.push(['E5', 25, 1.0, 'right', 2, 0.8]);
  t.push(['D5', 26, 1.0, 'right', 1, 0.78]);
  t.push(['G5', 27, 1.0, 'right', 5, 0.84]);

  // m8: C bright spring chord (beats 28..32)
  t.push(['C2', 28, 4, 'left', 5, 0.66, 'mf', 'down']);
  t.push(['G2', 28, 4, 'left', 2, 0.6]);
  t.push(['E3', 28, 4, 'left', 1, 0.58]);
  t.push(['C5', 28, 4, 'right', 1, 0.82]);
  t.push(['E5', 28, 4, 'right', 3, 0.84]);
  t.push(['C6', 28, 4, 'right', 5, 0.86]);

  return buildNotes('anime-shigatsu', t);
}

// 5. 《未闻花名》Secret Base ~你给我的所有~ — G Major, 4/4
function buildSecretBase(): Score['notes'] {
  const t: NoteTuple[] = [];
  // m1: Cmaj7 (beats 0..4) — D5 B4 A4 G4 A4 B4 D5
  addArpeggio4(t, 0, ['C3', 'G3', 'B3', 'E4'], 0.56);
  t.push(['D5', 0, 0.5, 'right', 4, 0.78, 'mp']);
  t.push(['B4', 0.5, 0.5, 'right', 2, 0.76]);
  t.push(['A4', 1.0, 0.5, 'right', 1, 0.74]);
  t.push(['G4', 1.5, 0.5, 'right', 1, 0.74]);
  t.push(['A4', 2.0, 0.5, 'right', 2, 0.76]);
  t.push(['B4', 2.5, 0.5, 'right', 3, 0.78]);
  t.push(['D5', 3.0, 1.0, 'right', 5, 0.82]);

  // m2: D -> Em7 (beats 4..8) — E5 D5 B4 A4 G4
  addArpeggio2(t, 4, ['D3', 'A3', 'F#4'], 0.58);
  addArpeggio2(t, 6, ['E2', 'B2', 'G3'], 0.56);
  t.push(['E5', 4, 1.0, 'right', 5, 0.82]);
  t.push(['D5', 5, 0.5, 'right', 4, 0.78]);
  t.push(['B4', 5.5, 0.5, 'right', 2, 0.76]);
  t.push(['A4', 6, 1.0, 'right', 2, 0.76]);
  t.push(['G4', 7, 1.0, 'right', 1, 0.74]);

  // m3: Cmaj7 -> D (beats 8..12) — G4 A4 B4 D5 E5 D5
  addArpeggio2(t, 8, ['C3', 'G3', 'E4'], 0.56);
  addArpeggio2(t, 10, ['D3', 'A3', 'F#4'], 0.58);
  t.push(['G4', 8, 0.5, 'right', 1, 0.74]);
  t.push(['A4', 8.5, 0.5, 'right', 2, 0.76]);
  t.push(['B4', 9.0, 1.0, 'right', 3, 0.8]);
  t.push(['D5', 10.0, 0.5, 'right', 4, 0.8]);
  t.push(['E5', 10.5, 0.5, 'right', 5, 0.82]);
  t.push(['D5', 11.0, 1.0, 'right', 4, 0.78]);

  // m4: G -> Bm7 (beats 12..16) — B4 - A4 G4
  addArpeggio2(t, 12, ['G2', 'D3', 'B3'], 0.56);
  addArpeggio2(t, 14, ['B2', 'F#3', 'D4'], 0.56);
  t.push(['B4', 12, 2.5, 'right', 3, 0.78]);
  t.push(['A4', 14.5, 0.75, 'right', 2, 0.74]);
  t.push(['G4', 15.25, 0.75, 'right', 1, 0.74]);

  // m5: Cmaj7 -> D (beats 16..20) — E5 G5 F#5 E5 D5 B4
  addArpeggio2(t, 16, ['C3', 'G3', 'E4'], 0.6);
  addArpeggio2(t, 18, ['D3', 'A3', 'F#4'], 0.6);
  t.push(['E5', 16, 1.0, 'right', 3, 0.82, 'mf']);
  t.push(['G5', 17, 1.0, 'right', 5, 0.86]);
  t.push(['F#5', 18, 0.5, 'right', 4, 0.82]);
  t.push(['E5', 18.5, 0.5, 'right', 3, 0.8]);
  t.push(['D5', 19, 0.5, 'right', 2, 0.78]);
  t.push(['B4', 19.5, 0.5, 'right', 1, 0.76]);

  // m6: Bm7 -> Em7 (beats 20..24) — D5 E5 G5 E5 D5
  addArpeggio2(t, 20, ['B2', 'F#3', 'D4'], 0.6);
  addArpeggio2(t, 22, ['E2', 'B2', 'G3'], 0.58);
  t.push(['D5', 20, 1.0, 'right', 2, 0.8]);
  t.push(['E5', 21, 0.5, 'right', 3, 0.8]);
  t.push(['G5', 21.5, 0.5, 'right', 5, 0.84]);
  t.push(['E5', 22, 1.0, 'right', 3, 0.8]);
  t.push(['D5', 23, 1.0, 'right', 2, 0.76]);

  // m7: Am7 -> D7 (beats 24..28) — C5 B4 A4 G4 A4
  addArpeggio2(t, 24, ['A2', 'E3', 'C4'], 0.56);
  addArpeggio2(t, 26, ['D2', 'A2', 'F#3'], 0.56);
  t.push(['C5', 24, 1.0, 'right', 3, 0.78, 'mp']);
  t.push(['B4', 25, 0.5, 'right', 2, 0.76]);
  t.push(['A4', 25.5, 0.5, 'right', 1, 0.74]);
  t.push(['G4', 26, 1.0, 'right', 1, 0.74]);
  t.push(['A4', 27, 1.0, 'right', 2, 0.76]);

  // m8: G warm farewell (beats 28..32)
  t.push(['G2', 28, 4, 'left', 5, 0.6, 'p', 'down']);
  t.push(['D3', 28, 4, 'left', 2, 0.56]);
  t.push(['B3', 28, 4, 'left', 1, 0.54]);
  t.push(['G4', 28, 4, 'right', 1, 0.74]);
  t.push(['D5', 28, 4, 'right', 4, 0.78]);

  return buildNotes('anime-anohana', t);
}

// 6. 《秒速五厘米》One More Time, One More Chance (樱花抄抒情版) — C Major, 4/4
function buildFiveCentimeters(): Score['notes'] {
  const t: NoteTuple[] = [];
  // m1: C (beats 0..4) — E5 D5 C5 G4 A4 C5 D5
  addArpeggio4(t, 0, ['C3', 'G3', 'C4', 'E4'], 0.54);
  t.push(['E5', 0, 1.0, 'right', 4, 0.76, 'p']);
  t.push(['D5', 1, 0.5, 'right', 3, 0.74]);
  t.push(['C5', 1.5, 0.5, 'right', 2, 0.72]);
  t.push(['G4', 2, 0.5, 'right', 1, 0.7]);
  t.push(['A4', 2.5, 0.5, 'right', 2, 0.72]);
  t.push(['C5', 3, 0.5, 'right', 3, 0.74]);
  t.push(['D5', 3.5, 0.5, 'right', 4, 0.76]);

  // m2: G/B -> Am7 (beats 4..8) — E5 G5 E5 D5 C5
  addArpeggio2(t, 4, ['B2', 'G3', 'D4'], 0.54);
  addArpeggio2(t, 6, ['A2', 'E3', 'C4'], 0.54);
  t.push(['E5', 4, 1.0, 'right', 3, 0.78]);
  t.push(['G5', 5, 1.0, 'right', 5, 0.8]);
  t.push(['E5', 6, 1.0, 'right', 3, 0.76]);
  t.push(['D5', 7, 0.5, 'right', 2, 0.74]);
  t.push(['C5', 7.5, 0.5, 'right', 1, 0.72]);

  // m3: Fmaj7 -> Em7 (beats 8..12) — A4 C5 D5 E5 D5 C5
  addArpeggio2(t, 8, ['F2', 'C3', 'A3'], 0.54);
  addArpeggio2(t, 10, ['E2', 'B2', 'G3'], 0.54);
  t.push(['A4', 8, 1.0, 'right', 1, 0.74]);
  t.push(['C5', 9, 0.5, 'right', 2, 0.74]);
  t.push(['D5', 9.5, 0.5, 'right', 3, 0.76]);
  t.push(['E5', 10, 1.0, 'right', 4, 0.78]);
  t.push(['D5', 11, 0.5, 'right', 3, 0.74]);
  t.push(['C5', 11.5, 0.5, 'right', 2, 0.72]);

  // m4: Dm7 -> G7 (beats 12..16) — D5 - C5 D5
  addArpeggio2(t, 12, ['D2', 'A2', 'F3'], 0.54);
  addArpeggio2(t, 14, ['G2', 'D3', 'F3'], 0.54);
  t.push(['D5', 12, 2.5, 'right', 3, 0.76]);
  t.push(['C5', 14.5, 0.75, 'right', 2, 0.74]);
  t.push(['D5', 15.25, 0.75, 'right', 3, 0.76]);

  // m5: Fmaj7 -> G (beats 16..20) — G5 A5 G5 E5 D5 E5
  addArpeggio2(t, 16, ['F2', 'C3', 'A3'], 0.58);
  addArpeggio2(t, 18, ['G2', 'D3', 'B3'], 0.58);
  t.push(['G5', 16, 1.0, 'right', 4, 0.82, 'mp']);
  t.push(['A5', 17, 0.5, 'right', 5, 0.84]);
  t.push(['G5', 17.5, 0.5, 'right', 4, 0.8]);
  t.push(['E5', 18, 1.0, 'right', 3, 0.78]);
  t.push(['D5', 19, 0.5, 'right', 2, 0.76]);
  t.push(['E5', 19.5, 0.5, 'right', 3, 0.78]);

  // m6: Em7 -> Am7 (beats 20..24) — G5 E5 D5 C5 A4
  addArpeggio2(t, 20, ['E2', 'B2', 'G3'], 0.56);
  addArpeggio2(t, 22, ['A2', 'E3', 'C4'], 0.56);
  t.push(['G5', 20, 1.0, 'right', 5, 0.8]);
  t.push(['E5', 21, 1.0, 'right', 3, 0.78]);
  t.push(['D5', 22, 1.0, 'right', 2, 0.76]);
  t.push(['C5', 23, 1.0, 'right', 1, 0.74]);

  // m7: Dm7 -> G7 (beats 24..28) — D5 E5 D5 C5 B4
  addArpeggio2(t, 24, ['D2', 'A2', 'F3'], 0.54);
  addArpeggio2(t, 26, ['G2', 'D3', 'F3'], 0.52);
  t.push(['D5', 24, 1.0, 'right', 3, 0.74, 'p']);
  t.push(['E5', 25, 0.5, 'right', 4, 0.74]);
  t.push(['D5', 25.5, 0.5, 'right', 3, 0.72]);
  t.push(['C5', 26, 1.0, 'right', 2, 0.72]);
  t.push(['B4', 27, 1.0, 'right', 1, 0.7]);

  // m8: C falling sakura petal cadence (beats 28..32)
  t.push(['C2', 28, 4, 'left', 5, 0.56, 'pp', 'down']);
  t.push(['G2', 28, 4, 'left', 2, 0.52]);
  t.push(['E3', 28, 4, 'left', 1, 0.5]);
  t.push(['C5', 28, 4, 'right', 2, 0.72]);

  return buildNotes('anime-5cm', t);
}

// 7. 《CLANNAD》团子大家族 (Dango Daikazoku · 温柔八音盒版) — F Major, 4/4 Beginner-Friendly!
function buildDango(): Score['notes'] {
  const t: NoteTuple[] = [];
  // m1: F (beats 0..4) — A4 C5 D5 C5
  addArpeggio4(t, 0, ['F3', 'C4', 'F4', 'A4'], 0.5);
  t.push(['A4', 0, 1.0, 'right', 2, 0.74, 'p']);
  t.push(['C5', 1, 1.0, 'right', 3, 0.76]);
  t.push(['D5', 2, 1.0, 'right', 4, 0.78]);
  t.push(['C5', 3, 1.0, 'right', 3, 0.76]);

  // m2: C -> Dm (beats 4..8) — A4 G4 F4 -
  addArpeggio2(t, 4, ['C3', 'G3', 'E4'], 0.5);
  addArpeggio2(t, 6, ['D3', 'A3', 'F4'], 0.5);
  t.push(['A4', 4, 1.0, 'right', 2, 0.74]);
  t.push(['G4', 5, 1.0, 'right', 1, 0.72]);
  t.push(['F4', 6, 2.0, 'right', 1, 0.74]);

  // m3: Bb -> F/A (beats 8..12) — G4 A4 C5 A4
  addArpeggio2(t, 8, ['Bb2', 'F3', 'D4'], 0.5);
  addArpeggio2(t, 10, ['A2', 'F3', 'C4'], 0.5);
  t.push(['G4', 8, 1.0, 'right', 1, 0.74]);
  t.push(['A4', 9, 1.0, 'right', 2, 0.76]);
  t.push(['C5', 10, 1.0, 'right', 4, 0.78]);
  t.push(['A4', 11, 1.0, 'right', 2, 0.76]);

  // m4: Gm7 -> C7 (beats 12..16) — G4 - - C5
  addArpeggio2(t, 12, ['G2', 'D3', 'Bb3'], 0.5);
  addArpeggio2(t, 14, ['C3', 'G3', 'Bb3'], 0.5);
  t.push(['G4', 12, 3.0, 'right', 1, 0.74]);
  t.push(['C5', 15, 1.0, 'right', 3, 0.76]);

  // m5: F -> Am (beats 16..20) — D5 F5 E5 C5
  addArpeggio2(t, 16, ['F2', 'C3', 'A3'], 0.52);
  addArpeggio2(t, 18, ['A2', 'E3', 'C4'], 0.52);
  t.push(['D5', 16, 1.0, 'right', 3, 0.78, 'mp']);
  t.push(['F5', 17, 1.0, 'right', 5, 0.8]);
  t.push(['E5', 18, 1.0, 'right', 4, 0.78]);
  t.push(['C5', 19, 1.0, 'right', 2, 0.76]);

  // m6: Bb -> F (beats 20..24) — D5 C5 A4 F4
  addArpeggio2(t, 20, ['Bb2', 'F3', 'D4'], 0.52);
  addArpeggio2(t, 22, ['F2', 'C3', 'A3'], 0.52);
  t.push(['D5', 20, 1.0, 'right', 4, 0.78]);
  t.push(['C5', 21, 1.0, 'right', 3, 0.76]);
  t.push(['A4', 22, 1.0, 'right', 2, 0.74]);
  t.push(['F4', 23, 1.0, 'right', 1, 0.72]);

  // m7: Gm7 -> C7 (beats 24..28) — G4 A4 G4 E4
  addArpeggio2(t, 24, ['G2', 'D3', 'Bb3'], 0.5);
  addArpeggio2(t, 26, ['C3', 'G3', 'E4'], 0.5);
  t.push(['G4', 24, 1.0, 'right', 2, 0.74, 'p']);
  t.push(['A4', 25, 1.0, 'right', 3, 0.76]);
  t.push(['G4', 26, 1.0, 'right', 2, 0.74]);
  t.push(['E4', 27, 1.0, 'right', 1, 0.72]);

  // m8: F warm lullaby home (beats 28..32)
  t.push(['F2', 28, 4, 'left', 5, 0.56, 'pp', 'down']);
  t.push(['C3', 28, 4, 'left', 2, 0.52]);
  t.push(['A3', 28, 4, 'left', 1, 0.5]);
  t.push(['F4', 28, 4, 'right', 1, 0.72]);
  t.push(['C5', 28, 4, 'right', 4, 0.74]);

  return buildNotes('anime-dango', t);
}

export const ANIME_SCORES: Score[] = [
  {
    id: 'anime-sparkle',
    title: '火花 · Sparkle',
    subtitle: '《你的名字。》彗星降临钢琴主题 · スパークル',
    composer: 'RADWIMPS · 新海诚',
    era: 'Anime · 2016',
    category: 'Anime',
    difficulty: 'Intermediate',
    grade: 'Grade 3',
    bpm: 112,
    timeSignature: [4, 4],
    keySignature: 'C',
    description: '如星尘坠落夜空般晶莹闪烁的八分音符循环织体，随后推向情感汹涌的副歌高潮。C 大调全白键编配，极适合展现瀑布流光效与颗粒感！',
    practiceTips: [
      '前四小节连续八分音符追求如星光般均匀清脆的触键，切勿忽快忽慢。',
      '推荐切换「月光夜曲」预设与「星夜电钢」或「音乐会三角」音色，视觉与听觉双倍惊艳！',
    ],
    recommendedPreset: 'nocturne',
    coverArt: './art/theme-anime.jpg',
    tags: ['二次元', '你的名字', '新海诚', '星空瀑布流'],
    notes: buildSparkle(),
    totalBeats: 36,
  },
  {
    id: 'anime-katawaredoki',
    title: '黄昏之时 · かたわれ時',
    subtitle: '《你的名字。》山顶重逢抒情钢琴曲',
    composer: 'RADWIMPS · 新海诚',
    era: 'Anime · 2016',
    category: 'Anime',
    difficulty: 'Intermediate',
    grade: 'Grade 3',
    bpm: 74,
    timeSignature: [4, 4],
    keySignature: 'A',
    description: '夕阳余晖洒满山巅的瞬间。A 大调温暖深情的大七和弦包裹着缓缓升腾的歌唱旋律，是最适合黄昏静静独奏的二次元治愈神曲。',
    practiceTips: [
      '注意 A 大调的三个升号（F#、C#、G#），第 5 小节攀升到 C#6 高音时保持手腕松弛下沉。',
      '适合打开「樱岚印象」或「月光夜曲」预设慢速沉浸体会乐句呼吸。',
    ],
    recommendedPreset: 'sakura',
    coverArt: './art/theme-anime.jpg',
    tags: ['二次元', '你的名字', '抒情催泪', '黄昏'],
    notes: buildKatawaredoki(),
    totalBeats: 32,
  },
  {
    id: 'anime-suzume',
    title: '铃芽之旅 · Suzume',
    subtitle: '《铃芽之旅》主题曲空灵钢琴版 · すずめ',
    composer: 'RADWIMPS / 十明 · 新海诚',
    era: 'Anime · 2022',
    category: 'Anime',
    difficulty: 'Elementary',
    grade: 'Grade 2',
    bpm: 84,
    timeSignature: [4, 4],
    keySignature: 'Dm',
    description: '充满神秘东方气息的 D 小调门扉回响。深沉延绵的低音五度共振衬托空灵婉转的旋律线条，新手也能快速弹出史诗电影感。',
    practiceTips: [
      '左手低音 D2–A2–D3 依次落键后踩住延音踏板，感受空间回响。',
      '留意第 7 小节尾音 C#5 导音倾向解决回 D5 主音的张力感。',
    ],
    recommendedPreset: 'nocturne',
    coverArt: './art/theme-nocturne.jpg',
    tags: ['二次元', '铃芽之旅', '空灵神秘', '电影感'],
    notes: buildSuzume(),
    totalBeats: 32,
  },
  {
    id: 'anime-hikaru-nara',
    title: '若能绽放光芒 · 光るなら',
    subtitle: '《四月是你的谎言》OP 抒情钢琴编配',
    composer: 'Goose house · 四月是你的谎言',
    era: 'Anime · 2014',
    category: 'Anime',
    difficulty: 'Elementary',
    grade: 'Grade 3',
    bpm: 108,
    timeSignature: [4, 4],
    keySignature: 'C',
    description: '献给所有热爱钢琴的青春回忆！明朗灿烂的樱花季节旋律，C 大调白键编配让双手流畅奔跑在明亮的分解和弦之上。',
    practiceTips: [
      '配合「樱岚印象」美学预设弹奏，满屏樱花氛围与曲目气质完美契合！',
      '副歌 C6 高音处用臂重自然推入，弹出灿烂饱满的歌唱音色。',
    ],
    recommendedPreset: 'sakura',
    coverArt: './art/theme-sakura.jpg',
    tags: ['二次元', '四月是你的谎言', '钢琴番必弹', '青春'],
    notes: buildHikaruNara(),
    totalBeats: 32,
  },
  {
    id: 'anime-secret-base',
    title: 'Secret Base ~你给我的所有~',
    subtitle: '《未闻花名》十年后的八月钢琴版',
    composer: '町田纪彦 · あの日見た花の名前を僕達はまだ知らない',
    era: 'Anime · 2011',
    category: 'Anime',
    difficulty: 'Elementary',
    grade: 'Grade 2',
    bpm: 94,
    timeSignature: [4, 4],
    keySignature: 'G',
    description: '一响起便瞬间回到蝉鸣阵阵的盛夏秘密基地。温暖怀旧的 G 大调流行钢琴进行，旋律朗朗上口、极易上手。',
    practiceTips: [
      '全曲只需留意一个升号 F#，非常友好；用「跟弹模式」很快就能完整拿下。',
      '右手注意保持连奏（Legato），让旋律像夏日微风一样温柔延绵。',
    ],
    recommendedPreset: 'botanical',
    coverArt: './art/theme-ghibli.jpg',
    tags: ['二次元', '未闻花名', '催泪经典', '新手友好'],
    notes: buildSecretBase(),
    totalBeats: 32,
  },
  {
    id: 'anime-5cm',
    title: 'One More Time, One More Chance',
    subtitle: '《秒速五厘米》樱花抄抒情钢琴版',
    composer: '山崎将义 · 新海诚',
    era: 'Anime · 2007',
    category: 'Anime',
    difficulty: 'Elementary',
    grade: 'Grade 2',
    bpm: 76,
    timeSignature: [4, 4],
    keySignature: 'C',
    description: '“樱花飘落的速度，是每秒五厘米。”温柔克制的 C 大调抒情慢板，全白键构筑出极度细腻动人的思念氛围。',
    practiceTips: [
      '使用「毛毡立式钢琴」音色与柔和触键（p / pp），体会留白与余韵之美。',
      '每一乐句句尾稍微减慢一点呼吸感（Rubato），情绪会更自然感人。',
    ],
    recommendedPreset: 'sakura',
    coverArt: './art/theme-sakura.jpg',
    tags: ['二次元', '秒速五厘米', '樱花', '慢板治愈'],
    notes: buildFiveCentimeters(),
    totalBeats: 32,
  },
  {
    id: 'anime-dango',
    title: '团子大家族 · だんご大家族',
    subtitle: '《CLANNAD》温柔八音盒摇篮曲',
    composer: '麻枝准 · Key / CLANNAD',
    era: 'Anime · 2007',
    category: 'Anime',
    difficulty: 'Beginner',
    grade: 'Grade 1',
    bpm: 86,
    timeSignature: [4, 4],
    keySignature: 'F',
    description: 'Key 社最温暖人心的经典摇篮曲。简洁清澈的四分音符旋律搭配柔和分解和弦，零基础也能在十分钟内弹出满怀温情的二次元神曲。',
    practiceTips: [
      '非常适合刚学琴的新手开启「简谱 123」与「跟随练琴」模式进行双手启蒙！',
      '切换「星夜电钢 (Celesta)」音色瞬间还原动画原版八音盒的晶莹音色。',
    ],
    recommendedPreset: 'sakura',
    coverArt: './art/theme-botanical.jpg',
    tags: ['二次元', 'CLANNAD', '零基础友好', '八音盒'],
    notes: buildDango(),
    totalBeats: 32,
  },
];
