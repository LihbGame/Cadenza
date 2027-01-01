import { Score } from '../../types/music';
import {
  addArpeggio2,
  addArpeggio4,
  addWaltzBar,
  buildNotes,
  NoteTuple,
} from './helpers';

// 1. Yiruma — River Flows in You (你的心河) — A Major / F#m, 4/4
function buildRiverFlows(): Score['notes'] {
  const t: NoteTuple[] = [];
  // m1: F#m -> D (beats 0..4) — A5 G#5 A5 G#5 A5 E5 A5 D5
  addArpeggio2(t, 0, ['F#2', 'C#3', 'F#3'], 0.56);
  addArpeggio2(t, 2, ['D2', 'A2', 'D3'], 0.56);
  (['A5', 'G#5', 'A5', 'G#5', 'A5', 'E5', 'A5', 'D5'] as const).forEach((p, i) => {
    t.push([p, i * 0.5, 0.5, 'right', ([4, 3, 4, 3, 4, 2, 4, 1][i] as 1 | 2 | 3 | 4), 0.74, i === 0 ? 'mp' : undefined]);
  });

  // m2: A -> E (beats 4..8) — C#5 - A4 B4 C#5 D5 E5
  addArpeggio2(t, 4, ['A2', 'E3', 'A3'], 0.56);
  addArpeggio2(t, 6, ['E2', 'B2', 'E3'], 0.56);
  t.push(['C#5', 4, 1.5, 'right', 2, 0.76]);
  t.push(['A4', 5.5, 0.5, 'right', 1, 0.72]);
  t.push(['B4', 6.0, 0.5, 'right', 2, 0.74]);
  t.push(['C#5', 6.5, 0.5, 'right', 3, 0.76]);
  t.push(['D5', 7.0, 0.5, 'right', 4, 0.78]);
  t.push(['E5', 7.5, 0.5, 'right', 5, 0.8]);

  // m3: F#m -> D (beats 8..12) — A5 G#5 A5 G#5 A5 E5 A5 D5
  addArpeggio2(t, 8, ['F#2', 'C#3', 'F#3'], 0.58);
  addArpeggio2(t, 10, ['D2', 'A2', 'D3'], 0.58);
  (['A5', 'G#5', 'A5', 'G#5', 'A5', 'E5', 'A5', 'D5'] as const).forEach((p, i) => {
    t.push([p, 8 + i * 0.5, 0.5, 'right', ([4, 3, 4, 3, 4, 2, 4, 1][i] as 1 | 2 | 3 | 4), 0.78]);
  });

  // m4: A -> E (beats 12..16) — C#5 E5 A5 B5 G#5 E5
  addArpeggio2(t, 12, ['A2', 'E3', 'C#4'], 0.58);
  addArpeggio2(t, 14, ['E2', 'B2', 'G#3'], 0.58);
  t.push(['C#5', 12, 0.5, 'right', 1, 0.76]);
  t.push(['E5', 12.5, 0.5, 'right', 2, 0.78]);
  t.push(['A5', 13, 1.0, 'right', 4, 0.82]);
  t.push(['B5', 14, 0.5, 'right', 5, 0.84]);
  t.push(['G#5', 14.5, 0.5, 'right', 3, 0.8]);
  t.push(['E5', 15, 1.0, 'right', 2, 0.78]);

  // m5: F#m -> D (beats 16..20) — Flowing 16th-note cascade!
  addArpeggio2(t, 16, ['F#2', 'C#3', 'A3'], 0.6);
  addArpeggio2(t, 18, ['D2', 'A2', 'F#3'], 0.6);
  (['A5', 'E5', 'A5', 'B5', 'C#6', 'B5', 'A5', 'F#5'] as const).forEach((p, i) => {
    t.push([p, 16 + i * 0.5, 0.5, 'right', ([3, 1, 3, 4, 5, 4, 3, 2][i] as 1 | 2 | 3 | 4 | 5), 0.82, i === 0 ? 'mf' : undefined]);
  });

  // m6: A -> E (beats 20..24) — E5 A5 B5 C#6 B5 G#5 E5
  addArpeggio2(t, 20, ['A2', 'E3', 'C#4'], 0.6);
  addArpeggio2(t, 22, ['E2', 'B2', 'G#3'], 0.6);
  (['E5', 'A5', 'B5', 'C#6', 'B5', 'A5', 'G#5', 'E5'] as const).forEach((p, i) => {
    t.push([p, 20 + i * 0.5, 0.5, 'right', ([1, 3, 4, 5, 4, 3, 2, 1][i] as 1 | 2 | 3 | 4 | 5), 0.8]);
  });

  // m7: F#m -> D -> E (beats 24..28)
  addArpeggio2(t, 24, ['F#2', 'C#3', 'A3'], 0.56);
  addArpeggio2(t, 26, ['E2', 'B2', 'G#3'], 0.56);
  t.push(['C#5', 24, 1.0, 'right', 2, 0.76, 'mp']);
  t.push(['D5', 25, 1.0, 'right', 3, 0.78]);
  t.push(['E5', 26, 1.0, 'right', 4, 0.78]);
  t.push(['B4', 27, 1.0, 'right', 1, 0.74]);

  // m8: A flowing river resolution
  t.push(['A2', 28, 4, 'left', 5, 0.6, 'p', 'down']);
  t.push(['E3', 28, 4, 'left', 2, 0.54]);
  t.push(['C#4', 28, 4, 'left', 1, 0.52]);
  t.push(['A4', 28, 4, 'right', 1, 0.74]);
  t.push(['A5', 28, 4, 'right', 5, 0.78]);

  return buildNotes('cine-river', t);
}

// 2. Yann Tiersen — Comptine d'un autre été (《天使爱美丽》另一个夏天的童谣) — E Minor, 4/4
function buildAmelie(): Score['notes'] {
  const t: NoteTuple[] = [];
  // Authentic Amelie Parisian pulsing bass ostinato (Em -> G -> Bm -> D)
  const addAmelieBar = (startBeat: number, b1: string, b2: string, b3: string) => {
    for (let rep = 0; rep < 2; rep++) {
      const s = startBeat + rep * 2;
      t.push([b1, s, 0.5, 'left', 5, 0.62, undefined, rep === 0 ? 'down' : undefined]);
      t.push([b2, s + 0.5, 0.5, 'left', 2, 0.55]);
      t.push([b3, s + 1.0, 0.5, 'left', 1, 0.58]);
      t.push([b2, s + 1.5, 0.5, 'left', 2, 0.54]);
    }
  };

  // Cycle 1: m1-m4 gentle minimal entry
  addAmelieBar(0, 'E3', 'G3', 'B3');
  t.push(['F#4', 1.5, 0.5, 'right', 2, 0.74, 'mp']);
  t.push(['G4', 2.0, 0.5, 'right', 3, 0.76]);
  t.push(['F#4', 2.5, 1.5, 'right', 2, 0.74]);

  addAmelieBar(4, 'D3', 'G3', 'B3');
  t.push(['F#4', 5.5, 0.5, 'right', 2, 0.74]);
  t.push(['G4', 6.0, 0.5, 'right', 3, 0.76]);
  t.push(['F#4', 6.5, 1.5, 'right', 2, 0.74]);

  addAmelieBar(8, 'D3', 'F#3', 'B3');
  t.push(['F#4', 9.5, 0.5, 'right', 2, 0.76]);
  t.push(['G4', 10.0, 0.5, 'right', 3, 0.78]);
  t.push(['F#4', 10.5, 1.5, 'right', 2, 0.76]);

  addAmelieBar(12, 'D3', 'F#3', 'A3');
  t.push(['E4', 13.5, 0.5, 'right', 1, 0.72]);
  t.push(['F#4', 14.0, 2.0, 'right', 2, 0.76]);

  // Cycle 2: m5-m8 soaring upper octave sparkle!
  addAmelieBar(16, 'E3', 'G3', 'B3');
  t.push(['B4', 16, 1.0, 'right', 1, 0.78, 'mf']);
  t.push(['E5', 17, 0.5, 'right', 3, 0.8]);
  t.push(['F#5', 17.5, 0.5, 'right', 4, 0.82]);
  t.push(['G5', 18, 1.0, 'right', 5, 0.84]);
  t.push(['F#5', 19, 1.0, 'right', 4, 0.8]);

  addAmelieBar(20, 'D3', 'G3', 'B3');
  t.push(['B4', 20, 1.0, 'right', 1, 0.78]);
  t.push(['D5', 21, 0.5, 'right', 2, 0.8]);
  t.push(['G5', 21.5, 0.5, 'right', 5, 0.84]);
  t.push(['F#5', 22, 1.0, 'right', 4, 0.82]);
  t.push(['D5', 23, 1.0, 'right', 2, 0.78]);

  addAmelieBar(24, 'D3', 'F#3', 'B3');
  t.push(['B4', 24, 1.0, 'right', 1, 0.78]);
  t.push(['D5', 25, 0.5, 'right', 2, 0.8]);
  t.push(['F#5', 25.5, 0.5, 'right', 4, 0.82]);
  t.push(['E5', 26, 1.0, 'right', 3, 0.8]);
  t.push(['D5', 27, 1.0, 'right', 2, 0.76]);

  addAmelieBar(28, 'D3', 'F#3', 'A3');
  t.push(['A4', 28, 1.0, 'right', 1, 0.74, 'mp']);
  t.push(['D5', 29, 1.0, 'right', 3, 0.76]);
  t.push(['E5', 30, 2.0, 'right', 4, 0.78]);

  return buildNotes('cine-amelie', t);
}

// 3. 中国古典名曲 — 《茉莉花》(Jasmine Flower · 钢琴诗意改编) — C Major Pentatonic, 4/4
function buildJasmineFlower(): Score['notes'] {
  const t: NoteTuple[] = [];
  // m1: C (beats 0..4) — E5 - E5 G5 A5 C6 C6 A5
  addArpeggio4(t, 0, ['C3', 'G3', 'C4', 'E4'], 0.54);
  t.push(['E5', 0, 1.0, 'right', 2, 0.76, 'mp']);
  t.push(['E5', 1.0, 0.5, 'right', 2, 0.74]);
  t.push(['G5', 1.5, 0.5, 'right', 3, 0.78]);
  t.push(['A5', 2.0, 0.5, 'right', 4, 0.8]);
  t.push(['C6', 2.5, 0.5, 'right', 5, 0.84]);
  t.push(['C6', 3.0, 0.5, 'right', 5, 0.82]);
  t.push(['A5', 3.5, 0.5, 'right', 4, 0.78]);

  // m2: G -> C (beats 4..8) — G5 - G5 A5 G5 -
  addArpeggio2(t, 4, ['G2', 'D3', 'B3'], 0.54);
  addArpeggio2(t, 6, ['C3', 'G3', 'E4'], 0.54);
  t.push(['G5', 4, 1.0, 'right', 3, 0.8]);
  t.push(['G5', 5.0, 0.5, 'right', 3, 0.76]);
  t.push(['A5', 5.5, 0.5, 'right', 4, 0.78]);
  t.push(['G5', 6.0, 2.0, 'right', 3, 0.78]);

  // m3: Am -> F (beats 8..12) — E5 - E5 G5 A5 C6 C6 A5
  addArpeggio2(t, 8, ['A2', 'E3', 'C4'], 0.54);
  addArpeggio2(t, 10, ['F2', 'C3', 'A3'], 0.54);
  t.push(['E5', 8, 1.0, 'right', 2, 0.76]);
  t.push(['E5', 9.0, 0.5, 'right', 2, 0.74]);
  t.push(['G5', 9.5, 0.5, 'right', 3, 0.78]);
  t.push(['A5', 10.0, 0.5, 'right', 4, 0.8]);
  t.push(['C6', 10.5, 0.5, 'right', 5, 0.84]);
  t.push(['C6', 11.0, 0.5, 'right', 5, 0.82]);
  t.push(['A5', 11.5, 0.5, 'right', 4, 0.78]);

  // m4: G (beats 12..16) — G5 - G5 A5 G5 -
  addArpeggio4(t, 12, ['G2', 'D3', 'G3', 'B3'], 0.54);
  t.push(['G5', 12, 1.0, 'right', 3, 0.8]);
  t.push(['G5', 13.0, 0.5, 'right', 3, 0.76]);
  t.push(['A5', 13.5, 0.5, 'right', 4, 0.78]);
  t.push(['G5', 14.0, 2.0, 'right', 3, 0.78]);

  // m5: C -> Em (beats 16..20) — G5 - G5 G5 E5 G5 A5 A5
  addArpeggio2(t, 16, ['C3', 'G3', 'E4'], 0.56);
  addArpeggio2(t, 18, ['E2', 'B2', 'G3'], 0.56);
  t.push(['G5', 16, 1.0, 'right', 3, 0.8, 'mf']);
  t.push(['G5', 17.0, 0.5, 'right', 3, 0.78]);
  t.push(['G5', 17.5, 0.5, 'right', 3, 0.78]);
  t.push(['E5', 18.0, 0.5, 'right', 2, 0.76]);
  t.push(['G5', 18.5, 0.5, 'right', 3, 0.8]);
  t.push(['A5', 19.0, 0.5, 'right', 4, 0.82]);
  t.push(['A5', 19.5, 0.5, 'right', 4, 0.82]);

  // m6: G -> Dm (beats 20..24) — G5 - E5 D5 C5 D5 E5 C5
  addArpeggio2(t, 20, ['G2', 'D3', 'B3'], 0.56);
  addArpeggio2(t, 22, ['D2', 'A2', 'F3'], 0.54);
  t.push(['G5', 20, 1.5, 'right', 4, 0.82]);
  t.push(['E5', 21.5, 0.5, 'right', 3, 0.78]);
  t.push(['D5', 22.0, 0.5, 'right', 2, 0.76]);
  t.push(['C5', 22.5, 0.5, 'right', 1, 0.74]);
  t.push(['D5', 23.0, 0.5, 'right', 2, 0.76]);
  t.push(['E5', 23.5, 0.5, 'right', 3, 0.78]);

  // m7: Am -> G (beats 24..28) — D5 C5 A4 G4 A4 C5 D5 E5
  addArpeggio2(t, 24, ['A2', 'E3', 'C4'], 0.54);
  addArpeggio2(t, 26, ['G2', 'D3', 'B3'], 0.54);
  t.push(['D5', 24, 1.0, 'right', 3, 0.76, 'mp']);
  t.push(['C5', 25, 0.5, 'right', 2, 0.74]);
  t.push(['A4', 25.5, 0.5, 'right', 1, 0.72]);
  t.push(['G4', 26, 1.0, 'right', 1, 0.72]);
  t.push(['A4', 27, 0.5, 'right', 2, 0.74]);
  t.push(['D5', 27.5, 0.5, 'right', 4, 0.76]);

  // m8: C serene Jiangnan cadence (beats 28..32)
  t.push(['C2', 28, 4, 'left', 5, 0.6, 'p', 'down']);
  t.push(['G2', 28, 4, 'left', 2, 0.56]);
  t.push(['D3', 28, 4, 'left', 1, 0.52]);
  t.push(['C5', 28, 4, 'right', 2, 0.78]);
  t.push(['G5', 28, 4, 'right', 5, 0.76]);

  return buildNotes('cn-jasmine', t);
}

// 4. 中国古风名曲 — 《彩云追月》(Colorful Clouds Chasing the Moon) — C Major Pentatonic, 4/4
function buildColorfulClouds(): Score['notes'] {
  const t: NoteTuple[] = [];
  // Iconic gentle tango-sway Guangdong rhythm (dotted quarter + eighth + half)
  const addSwayBass = (beat: number, b1: string, b2: string, b3: string) => {
    t.push([b1, beat, 1.5, 'left', 5, 0.6, undefined, 'down']);
    t.push([b2, beat + 1.5, 0.5, 'left', 2, 0.54]);
    t.push([b3, beat + 2.0, 2.0, 'left', 1, 0.56]);
  };

  // m1: C (beats 0..4) — G4 C5 D5 E5 G5 A5 G5 E5
  addSwayBass(0, 'C3', 'G3', 'E4');
  t.push(['G4', 0, 0.5, 'right', 1, 0.74, 'mp']);
  t.push(['C5', 0.5, 0.5, 'right', 2, 0.76]);
  t.push(['D5', 1.0, 0.5, 'right', 3, 0.78]);
  t.push(['E5', 1.5, 0.5, 'right', 4, 0.8]);
  t.push(['G5', 2.0, 1.0, 'right', 5, 0.82]);
  t.push(['E5', 3.0, 1.0, 'right', 4, 0.78]);

  // m2: G -> Am (beats 4..8) — D5 C5 D5 E5 G4 -
  addSwayBass(4, 'G2', 'D3', 'B3');
  t.push(['D5', 4, 0.5, 'right', 3, 0.76]);
  t.push(['C5', 4.5, 0.5, 'right', 2, 0.74]);
  t.push(['D5', 5.0, 0.5, 'right', 3, 0.76]);
  t.push(['E5', 5.5, 0.5, 'right', 4, 0.78]);
  t.push(['G4', 6.0, 2.0, 'right', 1, 0.74]);

  // m3: F -> C (beats 8..12) — A4 C5 D5 E5 G5 E5 D5
  addSwayBass(8, 'F2', 'C3', 'A3');
  t.push(['A4', 8, 0.5, 'right', 1, 0.76]);
  t.push(['C5', 8.5, 0.5, 'right', 2, 0.78]);
  t.push(['D5', 9.0, 0.5, 'right', 3, 0.8]);
  t.push(['E5', 9.5, 0.5, 'right', 4, 0.82]);
  t.push(['G5', 10.0, 1.0, 'right', 5, 0.84]);
  t.push(['E5', 11.0, 0.5, 'right', 4, 0.78]);
  t.push(['D5', 11.5, 0.5, 'right', 3, 0.76]);

  // m4: C (beats 12..16) — C5 - - G4
  addSwayBass(12, 'C3', 'G3', 'E4');
  t.push(['C5', 12, 3.0, 'right', 2, 0.78]);
  t.push(['G4', 15, 1.0, 'right', 1, 0.74]);

  // m5: Am -> Em (beats 16..20) — A5 G5 E5 G5 A5 C6
  addSwayBass(16, 'A2', 'E3', 'C4');
  t.push(['A5', 16, 1.0, 'right', 4, 0.82, 'mf']);
  t.push(['G5', 17, 0.5, 'right', 3, 0.8]);
  t.push(['E5', 17.5, 0.5, 'right', 2, 0.78]);
  t.push(['G5', 18, 0.5, 'right', 3, 0.8]);
  t.push(['A5', 18.5, 0.5, 'right', 4, 0.82]);
  t.push(['C6', 19, 1.0, 'right', 5, 0.86]);

  // m6: G -> C (beats 20..24) — G5 E5 D5 C5 E5 D5
  addSwayBass(20, 'G2', 'D3', 'B3');
  t.push(['G5', 20, 1.0, 'right', 5, 0.82]);
  t.push(['E5', 21, 0.5, 'right', 4, 0.78]);
  t.push(['D5', 21.5, 0.5, 'right', 3, 0.76]);
  t.push(['C5', 22, 1.0, 'right', 2, 0.76]);
  t.push(['D5', 23, 1.0, 'right', 3, 0.74]);

  // m7: F -> G (beats 24..28) — E5 D5 C5 A4 G4 A4 C5
  addSwayBass(24, 'F2', 'C3', 'A3');
  t.push(['E5', 24, 1.0, 'right', 4, 0.78, 'mp']);
  t.push(['D5', 25, 0.5, 'right', 3, 0.76]);
  t.push(['C5', 25.5, 0.5, 'right', 2, 0.74]);
  t.push(['A4', 26, 1.0, 'right', 1, 0.74]);
  t.push(['G4', 27, 1.0, 'right', 1, 0.72]);

  // m8: C moonlit cloud fade (beats 28..32)
  t.push(['C2', 28, 4, 'left', 5, 0.6, 'p', 'down']);
  t.push(['G2', 28, 4, 'left', 2, 0.56]);
  t.push(['E3', 28, 4, 'left', 1, 0.54]);
  t.push(['C5', 28, 4, 'right', 2, 0.78]);

  return buildNotes('cn-clouds', t);
}

// 5. 流行治愈抒情 — 《雨后琴房 · 晴天物语》(Pop Piano Ballad) — G Major, 4/4
function buildSunnyCourtyard(): Score['notes'] {
  const t: NoteTuple[] = [];
  // Warm iconic Mandopop progression: G -> Em7 -> Cmaj7 -> Dsus4/D
  addArpeggio4(t, 0, ['G2', 'D3', 'B3', 'D4'], 0.58);
  t.push(['B4', 0, 0.5, 'right', 2, 0.76, 'mp']);
  t.push(['D5', 0.5, 0.5, 'right', 3, 0.78]);
  t.push(['G5', 1.0, 1.0, 'right', 5, 0.82]);
  t.push(['F#5', 2.0, 0.5, 'right', 4, 0.78]);
  t.push(['G5', 2.5, 0.5, 'right', 5, 0.8]);
  t.push(['D5', 3.0, 1.0, 'right', 3, 0.76]);

  addArpeggio4(t, 4, ['E2', 'B2', 'G3', 'B3'], 0.58);
  t.push(['B4', 4, 0.5, 'right', 2, 0.76]);
  t.push(['D5', 4.5, 0.5, 'right', 3, 0.78]);
  t.push(['E5', 5.0, 1.0, 'right', 4, 0.82]);
  t.push(['D5', 6.0, 0.5, 'right', 3, 0.78]);
  t.push(['B4', 6.5, 0.5, 'right', 2, 0.76]);
  t.push(['A4', 7.0, 1.0, 'right', 1, 0.74]);

  addArpeggio4(t, 8, ['C3', 'G3', 'B3', 'E4'], 0.58);
  t.push(['G4', 8, 0.5, 'right', 1, 0.74]);
  t.push(['A4', 8.5, 0.5, 'right', 2, 0.76]);
  t.push(['B4', 9.0, 1.0, 'right', 3, 0.8]);
  t.push(['E5', 10.0, 1.0, 'right', 5, 0.84]);
  t.push(['D5', 11.0, 1.0, 'right', 4, 0.8]);

  addArpeggio4(t, 12, ['D2', 'A2', 'F#3', 'A3'], 0.58);
  t.push(['D5', 12, 1.5, 'right', 4, 0.8]);
  t.push(['C5', 13.5, 0.5, 'right', 3, 0.76]);
  t.push(['B4', 14.0, 1.0, 'right', 2, 0.76]);
  t.push(['A4', 15.0, 1.0, 'right', 1, 0.74]);

  // Chorus lift (m5-m8)
  addArpeggio4(t, 16, ['C3', 'G3', 'E4', 'G4'], 0.62);
  t.push(['E5', 16, 1.0, 'right', 3, 0.84, 'mf']);
  t.push(['G5', 17, 0.5, 'right', 5, 0.86]);
  t.push(['F#5', 17.5, 0.5, 'right', 4, 0.82]);
  t.push(['E5', 18, 1.0, 'right', 3, 0.82]);
  t.push(['D5', 19, 1.0, 'right', 2, 0.8]);

  addArpeggio2(t, 20, ['B2', 'F#3', 'D4'], 0.6);
  addArpeggio2(t, 22, ['E2', 'B2', 'G3'], 0.6);
  t.push(['D5', 20, 1.0, 'right', 3, 0.82]);
  t.push(['E5', 21, 0.5, 'right', 4, 0.82]);
  t.push(['G5', 21.5, 0.5, 'right', 5, 0.86]);
  t.push(['B4', 22, 2.0, 'right', 1, 0.78]);

  addArpeggio2(t, 24, ['A2', 'E3', 'C4'], 0.58);
  addArpeggio2(t, 26, ['D2', 'A2', 'F#3'], 0.58);
  t.push(['C5', 24, 1.0, 'right', 3, 0.8, 'mp']);
  t.push(['B4', 25, 0.5, 'right', 2, 0.76]);
  t.push(['A4', 25.5, 0.5, 'right', 1, 0.74]);
  t.push(['D5', 26, 1.0, 'right', 4, 0.8]);
  t.push(['A4', 27, 1.0, 'right', 1, 0.76]);

  t.push(['G2', 28, 4, 'left', 5, 0.62, 'p', 'down']);
  t.push(['D3', 28, 4, 'left', 2, 0.56]);
  t.push(['B3', 28, 4, 'left', 1, 0.54]);
  t.push(['G4', 28, 4, 'right', 1, 0.76]);
  t.push(['B4', 28, 4, 'right', 3, 0.78]);

  return buildNotes('pop-sunny', t);
}

// 6. 深夜爵士小品 — 《Midnight Café · 蓝调咖啡馆》(Jazz ii-V-I Ballad) — C Major, 4/4
function buildMidnightCafe(): Score['notes'] {
  const t: NoteTuple[] = [];
  // Lush Jazz voicings: Dm9 -> G13 -> Cmaj9 -> A7b9
  const addJazzChord = (beat: number, notes: string[], dur = 3.5) => {
    notes.forEach((n, idx) => {
      t.push([n, beat, dur, 'left', ([5, 3, 2, 1][idx] ?? 1) as 1 | 2 | 3 | 5, 0.54, undefined, idx === 0 ? 'down' : undefined]);
    });
  };

  // m1: Dm9 (D3 F3 A3 C4 E4)
  addJazzChord(0, ['D3', 'F3', 'C4']);
  t.push(['E4', 0, 1.5, 'right', 1, 0.72, 'mp']);
  t.push(['A4', 1.5, 0.5, 'right', 3, 0.76]);
  t.push(['C5', 2.0, 1.0, 'right', 4, 0.78]);
  t.push(['E5', 3.0, 1.0, 'right', 5, 0.8]);

  // m2: G13 (G2 F3 B3)
  addJazzChord(4, ['G2', 'F3', 'B3']);
  t.push(['E5', 4, 1.5, 'right', 5, 0.78]);
  t.push(['D5', 5.5, 0.5, 'right', 4, 0.74]);
  t.push(['B4', 6.0, 1.0, 'right', 2, 0.74]);
  t.push(['A4', 7.0, 1.0, 'right', 1, 0.72]);

  // m3: Cmaj9 (C3 E3 B3)
  addJazzChord(8, ['C3', 'E3', 'B3']);
  t.push(['G4', 8, 1.0, 'right', 1, 0.74]);
  t.push(['B4', 9, 0.5, 'right', 2, 0.76]);
  t.push(['D5', 9.5, 1.5, 'right', 4, 0.8]);
  t.push(['E5', 11, 1.0, 'right', 5, 0.78]);

  // m4: A7#5 (A2 G3 C#4)
  addJazzChord(12, ['A2', 'G3', 'C#4']);
  t.push(['F5', 12, 1.5, 'right', 5, 0.8]);
  t.push(['E5', 13.5, 0.5, 'right', 4, 0.76]);
  t.push(['C#5', 14.0, 1.0, 'right', 2, 0.74]);
  t.push(['A4', 15.0, 1.0, 'right', 1, 0.72]);

  // m5: Dm9 -> G7b9 (beats 16..24)
  addJazzChord(16, ['D3', 'F3', 'C4']);
  t.push(['F5', 16, 1.0, 'right', 4, 0.8, 'mf']);
  t.push(['E5', 17, 0.5, 'right', 3, 0.78]);
  t.push(['C5', 17.5, 0.5, 'right', 2, 0.74]);
  t.push(['A4', 18, 1.0, 'right', 1, 0.74]);
  t.push(['G4', 19, 1.0, 'right', 1, 0.72]);

  addJazzChord(20, ['G2', 'F3', 'B3']);
  t.push(['Ab4', 20, 1.0, 'right', 2, 0.76]);
  t.push(['B4', 21, 0.5, 'right', 3, 0.78]);
  t.push(['D5', 21.5, 0.5, 'right', 4, 0.78]);
  t.push(['F5', 22, 1.0, 'right', 5, 0.8]);
  t.push(['E5', 23, 1.0, 'right', 4, 0.76]);

  // m7-m8: Cmaj9 resolution with velvet color
  addJazzChord(24, ['F2', 'A2', 'E3'], 2.0);
  addJazzChord(26, ['G2', 'B2', 'F3'], 2.0);
  t.push(['D5', 24, 1.5, 'right', 4, 0.76, 'p']);
  t.push(['C5', 25.5, 0.5, 'right', 3, 0.74]);
  t.push(['B4', 26, 1.0, 'right', 2, 0.74]);
  t.push(['D5', 27, 1.0, 'right', 4, 0.76]);

  t.push(['C2', 28, 4, 'left', 5, 0.58, 'pp', 'down']);
  t.push(['B2', 28, 4, 'left', 2, 0.52]);
  t.push(['E3', 28, 4, 'left', 1, 0.52]);
  t.push(['D4', 28, 4, 'right', 1, 0.68]);
  t.push(['G4', 28, 4, 'right', 3, 0.72]);
  t.push(['B4', 28, 4, 'right', 5, 0.74]);

  return buildNotes('jazz-cafe', t);
}

// 7. Claude Debussy — Clair de Lune (《月光》开篇梦幻主题) — Db Major, 3/4
function buildClairDeLune(): Score['notes'] {
  const t: NoteTuple[] = [];
  // Iconic ethereal parallel thirds floating in Db major!
  // m1: F4/Ab4 -> F5/Db5
  t.push(['Ab3', 0, 3, 'left', 5, 0.46, 'pp', 'down']);
  t.push(['F4', 0, 3, 'left', 1, 0.44]);
  t.push(['F5', 1, 1, 'right', 5, 0.66]);
  t.push(['Db5', 2, 1, 'right', 3, 0.64]);

  // m2: Fm7 -> Db/F (beats 3..6) — C5 Db5 C5 Bb4
  t.push(['F3', 3, 3, 'left', 5, 0.46, undefined, 'down']);
  t.push(['C4', 3, 3, 'left', 1, 0.44]);
  t.push(['C5', 3, 1.5, 'right', 3, 0.66]);
  t.push(['Db5', 4.5, 0.5, 'right', 4, 0.64]);
  t.push(['C5', 5, 1.0, 'right', 3, 0.62]);

  // m3: Ebm7 (beats 6..9) — Bb4 C5 Bb4 Ab4
  t.push(['Eb3', 6, 3, 'left', 5, 0.46, undefined, 'down']);
  t.push(['Bb3', 6, 3, 'left', 1, 0.44]);
  t.push(['Bb4', 6, 1.5, 'right', 2, 0.66]);
  t.push(['C5', 7.5, 0.5, 'right', 3, 0.64]);
  t.push(['Bb4', 8, 1.0, 'right', 2, 0.62]);

  // m4: Gb -> Ab (beats 9..12) — Ab4 Bb4 Ab4 Gb4
  t.push(['Db3', 9, 3, 'left', 5, 0.46, undefined, 'down']);
  t.push(['Ab3', 9, 3, 'left', 1, 0.44]);
  t.push(['Ab4', 9, 1.5, 'right', 2, 0.64]);
  t.push(['Bb4', 10.5, 0.5, 'right', 3, 0.62]);
  t.push(['Ab4', 11, 1.0, 'right', 2, 0.6]);

  // m5: Ebm -> Ab7 (beats 12..15) — Gb4 Ab4 Gb4 F4
  t.push(['Eb3', 12, 3, 'left', 5, 0.48, 'p', 'down']);
  t.push(['Gb3', 12, 3, 'left', 3, 0.46]);
  t.push(['Bb3', 12, 3, 'left', 1, 0.46]);
  t.push(['Gb4', 12, 1.5, 'right', 2, 0.66]);
  t.push(['Ab4', 13.5, 0.5, 'right', 3, 0.66]);
  t.push(['Gb4', 14, 1.0, 'right', 2, 0.64]);

  // m6: Db/F (beats 15..18) — F4 Gb4 F4 Eb4
  t.push(['F2', 15, 3, 'left', 5, 0.48, undefined, 'down']);
  t.push(['Db3', 15, 3, 'left', 2, 0.46]);
  t.push(['Ab3', 15, 3, 'left', 1, 0.46]);
  t.push(['F4', 15, 1.5, 'right', 2, 0.68]);
  t.push(['Gb4', 16.5, 0.5, 'right', 3, 0.66]);
  t.push(['F4', 17, 1.0, 'right', 2, 0.64]);

  // m7: Ebm7 -> Ab7 (beats 18..21) — Eb4 F4 Ab4 C5
  t.push(['Ab2', 18, 3, 'left', 5, 0.48, undefined, 'down']);
  t.push(['Eb3', 18, 3, 'left', 2, 0.46]);
  t.push(['Gb3', 18, 3, 'left', 1, 0.46]);
  t.push(['Eb4', 18, 1.0, 'right', 1, 0.64]);
  t.push(['F4', 19, 1.0, 'right', 2, 0.66]);
  t.push(['Ab4', 20, 1.0, 'right', 4, 0.68]);

  // m8: Db silver moonlight chord (beats 21..24)
  t.push(['Db2', 21, 3, 'left', 5, 0.52, 'pp', 'down']);
  t.push(['Ab2', 21, 3, 'left', 2, 0.48]);
  t.push(['F3', 21, 3, 'left', 1, 0.46]);
  t.push(['Db4', 21, 3, 'right', 1, 0.66]);
  t.push(['F4', 21, 3, 'right', 2, 0.68]);
  t.push(['Db5', 21, 3, 'right', 5, 0.72]);

  return buildNotes('imp-clair', t);
}

// 8. Frédéric Chopin — Nocturne in Eb Major, Op. 9, No. 2 (降E大调夜曲开篇) — Eb Major, 3/4
function buildChopinNocturneEb(): Score['notes'] {
  const t: NoteTuple[] = [];
  // Pickup Bb4 on beat 2
  t.push(['Bb4', 2, 1, 'right', 1, 0.7, 'p']);

  // m2: Eb (beats 3..6) — G5 - F5 G5 F5
  addWaltzBar(t, 3, 'Eb2', ['G3', 'Bb3', 'Eb4'], 0.5);
  t.push(['G5', 3, 1.5, 'right', 5, 0.78]);
  t.push(['F5', 4.5, 0.5, 'right', 4, 0.74]);
  t.push(['G5', 5, 0.5, 'right', 5, 0.76]);
  t.push(['F5', 5.5, 0.5, 'right', 4, 0.74]);

  // m3: G7/D -> Cm (beats 6..9) — Eb5 - D5 Eb5 C5
  addWaltzBar(t, 6, 'D2', ['G3', 'B3', 'F4'], 0.5);
  t.push(['Eb5', 6, 1.5, 'right', 3, 0.76]);
  t.push(['D5', 7.5, 0.5, 'right', 2, 0.72]);
  t.push(['Eb5', 8, 0.5, 'right', 3, 0.74]);
  t.push(['C5', 8.5, 0.5, 'right', 1, 0.72]);

  // m4: Fm7 -> Bb7 (beats 9..12) — Bb4 - G5
  addWaltzBar(t, 9, 'F2', ['Ab3', 'C4', 'Eb4'], 0.5);
  t.push(['Bb4', 9, 2.0, 'right', 1, 0.74]);
  t.push(['G5', 11, 1.0, 'right', 5, 0.78]);

  // m5: Eb -> Ab (beats 12..15) — C6 - Bb5 Ab5 G5
  addWaltzBar(t, 12, 'Ab2', ['C4', 'Eb4', 'Ab4'], 0.52);
  t.push(['C6', 12, 1.5, 'right', 5, 0.82, 'mp']);
  t.push(['Bb5', 13.5, 0.5, 'right', 4, 0.78]);
  t.push(['Ab5', 14, 0.5, 'right', 3, 0.76]);
  t.push(['G5', 14.5, 0.5, 'right', 2, 0.74]);

  // m6: Eb/Bb -> Bb7 (beats 15..18) — F5 G5 F5 D5
  addWaltzBar(t, 15, 'Bb2', ['D3', 'Ab3', 'Bb3'], 0.52);
  t.push(['F5', 15, 1.0, 'right', 3, 0.78]);
  t.push(['G5', 16, 0.5, 'right', 4, 0.78]);
  t.push(['F5', 16.5, 0.5, 'right', 3, 0.76]);
  t.push(['D5', 17, 1.0, 'right', 2, 0.74]);

  // m7: Eb warm velvet nocturne cadence (beats 18..21)
  t.push(['Eb2', 18, 3, 'left', 5, 0.56, 'p', 'down']);
  t.push(['Bb2', 18, 3, 'left', 2, 0.52]);
  t.push(['G3', 18, 3, 'left', 1, 0.5]);
  t.push(['Eb5', 18, 3, 'right', 3, 0.76]);

  return buildNotes('rom-chopin-eb', t);
}

export const CINEMATIC_AND_EXTRA_SCORES: Score[] = [
  {
    id: 'cine-river-flows',
    title: '你的心河 · River Flows in You',
    subtitle: '现代新古典钢琴必弹名曲',
    composer: 'Yiruma · 李闰珉',
    era: 'Neoclassical · 2001',
    category: 'Cinematic',
    difficulty: 'Intermediate',
    grade: 'Grade 3',
    bpm: 74,
    timeSignature: [4, 4],
    keySignature: 'A',
    description: '如溪水般轻柔回旋的现代钢琴经典。右手经典的回旋波音动机配以深情流畅的 F#m–D–A–E 分解和弦，唯美而富有倾诉感。',
    practiceTips: [
      'A5–G#5–A5 的轻盈交替保持 4 指与 3 指贴键柔滑，切勿僵硬用力。',
      '左手四个和弦循环非常规律，先单手练熟左手分解和弦后，右手会极其轻松！',
    ],
    recommendedPreset: 'parchment',
    coverArt: './art/hero-atelier.jpg',
    tags: ['现代治愈', '新古典', '必弹经典', '浪漫'],
    notes: buildRiverFlows(),
    totalBeats: 32,
  },
  {
    id: 'cine-amelie',
    title: '另一个夏天的童谣',
    subtitle: '《天使爱美丽》Comptine d\'un autre été',
    composer: 'Yann Tiersen · 扬·提尔森',
    era: 'Film Score · 2001',
    category: 'Cinematic',
    difficulty: 'Intermediate',
    grade: 'Grade 3',
    bpm: 102,
    timeSignature: [4, 4],
    keySignature: 'Em',
    description: '法国电影《天使爱美丽》灵魂配乐。左手如钟表般迷人的固定律动承载着精致俏皮的巴黎旋律，训练双手独立与节奏稳定性一流。',
    practiceTips: [
      '把左手 Em–G–Bm–D 四个固定分解音型练到完全自动化（像呼吸一样自然），再叠加右手切分旋律！',
      '可使用「仅左手」模式配合节拍器八分音符细分打牢根基。',
    ],
    recommendedPreset: 'parchment',
    coverArt: './art/theme-botanical.jpg',
    tags: ['电影配乐', '天使爱美丽', '左手律动', '法式'],
    notes: buildAmelie(),
    totalBeats: 32,
  },
  {
    id: 'cn-jasmine-flower',
    title: '茉莉花 · 钢琴诗意版',
    subtitle: 'Jasmine Flower · 中国经典五声名曲',
    composer: '江南民歌 · 钢琴改编',
    era: 'Chinese Folk',
    category: 'Chinese',
    difficulty: 'Beginner',
    grade: 'Grade 1',
    bpm: 84,
    timeSignature: [4, 4],
    keySignature: 'C',
    description: '温润典雅的中国江南五声经典。全白键 C 宫调式编配，清澈如泉水落玉盘，零基础也能轻松弹出浓浓的东方诗意。',
    practiceTips: [
      '感受五声音阶（Do Re Mi Sol La）温婉连绵的线条美，乐句尾音柔和渐弱。',
      '推荐开启「简谱 123」标注与「森屿手札」主题，体验东方水墨手账风！',
    ],
    recommendedPreset: 'botanical',
    coverArt: './art/theme-botanical.jpg',
    tags: ['中国风', '五声音阶', '零基础友好', '江南诗意'],
    notes: buildJasmineFlower(),
    totalBeats: 32,
  },
  {
    id: 'cn-colorful-clouds',
    title: '彩云追月',
    subtitle: 'Colorful Clouds Chasing the Moon',
    composer: '任光 / 王建中 · 中国经典',
    era: 'Chinese Classic · 1935',
    category: 'Chinese',
    difficulty: 'Elementary',
    grade: 'Grade 2',
    bpm: 88,
    timeSignature: [4, 4],
    keySignature: 'C',
    description: '浩瀚夜空中轻云逐月的东方浪漫画卷。左手富有摇曳感的切分低音衬托灵动五声旋律，优雅而不失俏皮。',
    practiceTips: [
      '左手“附点四分 + 八分 + 二分”的摇曳节奏是全曲神韵所在，切勿弹成呆板的机械拍子。',
      '尝试切换「月光夜曲」美学预设，感受云影月色交织的意境！',
    ],
    recommendedPreset: 'nocturne',
    coverArt: './art/theme-nocturne.jpg',
    tags: ['中国风', '月夜名曲', '摇曳节奏', '白键友好'],
    notes: buildColorfulClouds(),
    totalBeats: 32,
  },
  {
    id: 'pop-sunny-courtyard',
    title: '雨后琴房 · 晴天物语',
    subtitle: 'Rainy Courtyard · 流行抒情钢琴进行练习',
    composer: 'Cadenza Studio Original',
    era: 'Modern Pop Ballad',
    category: 'Cinematic',
    difficulty: 'Elementary',
    grade: 'Grade 2',
    bpm: 86,
    timeSignature: [4, 4],
    keySignature: 'G',
    description: '浓缩华语流行钢琴最经典动人的 1–6–4–5 黄金和声进行，旋律清新治愈，帮助你快速掌握流行歌即兴伴奏的核心骨架。',
    practiceTips: [
      '观察左手 G–Em–C–D 与 C–Bm–Em–Am–D 的流行万能和弦走向，练熟后可举一反三弹奏数百首流行金曲！',
    ],
    recommendedPreset: 'sakura',
    coverArt: './art/theme-sakura.jpg',
    tags: ['流行钢琴', '万能和弦', '校园治愈', '伴奏入门'],
    notes: buildSunnyCourtyard(),
    totalBeats: 32,
  },
  {
    id: 'jazz-midnight-cafe',
    title: 'Midnight Café · 蓝调咖啡馆',
    subtitle: 'Jazz ii–V–I Ballad · 爵士和声体验',
    composer: 'Cadenza Jazz Atelier',
    era: 'Modern Jazz',
    category: 'Jazz',
    difficulty: 'Intermediate',
    grade: 'Grade 3',
    bpm: 76,
    timeSignature: [4, 4],
    keySignature: 'C',
    description: '一杯深夜手冲咖啡般的慵懒丝绒爵士小品。带你亲手体验 Dm9 → G13 → Cmaj9 → A7 标志性爵士七/九和弦色彩。',
    practiceTips: [
      '强烈建议将音色切换为「星夜电钢 (Rhodes)」并开启「月光夜曲」预设，瞬间置身东京深夜爵士酒吧！',
      '留意琴键上方实时识别出的和弦代号（Dm7、Cmaj7 等），加深现代和声听觉记忆。',
    ],
    recommendedPreset: 'nocturne',
    coverArt: './art/theme-nocturne.jpg',
    tags: ['爵士钢琴', '深夜氛围', '七九和弦', '电钢绝配'],
    notes: buildMidnightCafe(),
    totalBeats: 32,
  },
  {
    id: 'debussy-clair-de-lune',
    title: '月光 · Clair de Lune',
    subtitle: '《贝加马斯克组曲》第三乐章开篇主题',
    composer: 'Claude Debussy · 德彪西',
    era: 'Impressionist · 1905',
    category: 'Impressionist',
    difficulty: 'Intermediate',
    grade: 'Grade 4',
    bpm: 64,
    timeSignature: [3, 4],
    keySignature: 'Db',
    description: '印象派钢琴巅峰诗篇。降 D 大调五个黑键天然契合手指拱形，如银色月华洒在静谧湖面上的梦幻和声涟漪。',
    practiceTips: [
      '降 D 大调看似降号多，其实五个黑键手感极其顺手！配合「音名 / 唱名」与跟弹模式能快速找到手感。',
      '全程以轻柔触键（pp / p）结合延音踏板，聆听泛音在空气中缓缓融合。',
    ],
    recommendedPreset: 'nocturne',
    coverArt: './art/theme-nocturne.jpg',
    tags: ['印象派', '德彪西', '月光经典', '弱奏美学'],
    notes: buildClairDeLune(),
    totalBeats: 24,
  },
  {
    id: 'chopin-nocturne-eb',
    title: '降E大调夜曲 · Op. 9 No. 2',
    subtitle: 'Nocturne in E-flat Major (开篇主题)',
    composer: 'Frédéric Chopin · 肖邦',
    era: 'Romantic · 1832',
    category: 'Romantic',
    difficulty: 'Intermediate',
    grade: 'Grade 4',
    bpm: 78,
    timeSignature: [3, 4],
    keySignature: 'Eb',
    description: '钢琴诗人肖邦最浪漫华丽的夜曲。右手如歌剧美声女高音般婉转歌唱，左手优雅摇曳的低音和弦温柔托举。',
    practiceTips: [
      '注意降 E 大调的三个降号（Bb、Eb、Ab），以及第 3 小节左手中的还原 B 带来明暗交错的浪漫张力。',
      '右手高音旋律需唱得比左手伴奏更饱满圆润，尝试稍带呼吸感地弹奏。',
    ],
    recommendedPreset: 'parchment',
    coverArt: './art/hero-atelier.jpg',
    tags: ['浪漫派', '肖邦夜曲', '歌唱性', '古典名曲'],
    notes: buildChopinNocturneEb(),
    totalBeats: 21,
  },
];
